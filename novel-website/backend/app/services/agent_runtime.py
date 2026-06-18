# -*- coding: utf-8 -*-
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import AgentRun, ApprovalRequest, Artifact, ArtifactRevision, Chapter, Conversation, Message, Project
from app.services.model_provider import generate_text
from app.services.workflows import DEFAULT_WORKFLOW_ID, choose_next_step, compose_step_prompt, get_workflow


async def execute_agent_run(
    *,
    session: AsyncSession,
    project: Project,
    conversation: Conversation | None,
    instruction: str,
    requested_step: str | None,
    input_payload: dict,
    provider: str,
    model: str,
) -> tuple[AgentRun, Artifact, str, ApprovalRequest | None]:
    workflow_id = (input_payload or {}).get("workflow_id") or getattr(project, "workflow_id", None) or DEFAULT_WORKFLOW_ID
    workflow = await get_workflow(session, workflow_id)

    confirmed_result = await session.execute(
        select(Artifact.kind).where(Artifact.project_id == project.id, Artifact.status == "confirmed")
    )
    confirmed_kinds = {row[0] for row in confirmed_result.all()}
    generated_result = await session.execute(select(Artifact.kind).where(Artifact.project_id == project.id))
    generated_kinds = {row[0] for row in generated_result.all()}
    step = await choose_next_step(session, workflow.id, confirmed_kinds, generated_kinds, requested_step)
    output_schema = step.output_schema or {}
    artifact_kind = step.artifact_kind or output_schema.get("artifact_kind") or step.step_key

    normalized_input = {
        **(input_payload or {}),
        "workflow_id": workflow.id,
        "book_type": (input_payload or {}).get("book_type") or getattr(project, "book_type", "female_novel"),
        "writing_style": (input_payload or {}).get("writing_style") or getattr(project, "writing_style", "modern_romance"),
    }

    run = AgentRun(
        project_id=project.id,
        conversation_id=conversation.id if conversation else None,
        workflow_id=workflow.id,
        step_key=step.step_key,
        status="running",
        current_step=step.step_key,
        input=normalized_input,
        provider=provider,
        model=model,
    )
    session.add(run)
    await session.flush()

    context = await _project_context(session, project, normalized_input, workflow.name)
    feedback = str(normalized_input.get("feedback") or "").strip() or None
    chapter_number = int(normalized_input.get("chapter_number") or 1)
    selection_mode = output_schema.get("selection_mode", "single")
    candidate_count = int(output_schema.get("candidate_count", 1))
    fallback_used = False

    if selection_mode == "multi_choice" and candidate_count > 1:
        candidates: list[dict[str, str]] = []
        labels = ["A", "B", "C", "D", "E"][:candidate_count]
        for label in labels:
            prompt = compose_step_prompt(
                step=step,
                instruction=instruction,
                context=context,
                candidate_label=label,
                feedback=feedback,
            )
            content, fallback = await generate_text(prompt, mode="continue", context=context, provider=provider, model=model)
            fallback_used = fallback_used or fallback
            candidates.append(
                {
                    "key": label,
                    "title": f"方案 {label}",
                    "summary": _short_preview(content, limit=90),
                    "content": content,
                }
            )
        artifact_content = _format_candidates_markdown(step.title, candidates)
        requires_confirmation = step.requires_confirmation
        request_type = "multi_choice"
        artifact_meta = {
            "step_key": step.step_key,
            "workflow_id": workflow.id,
            "workflow_name": workflow.name,
            "selection_mode": "multi_choice",
            "candidate_count": len(candidates),
            "candidates": candidates,
            "card_type": "choice_card" if requires_confirmation else "result_card",
            "actions": ["select_A", "select_B", "select_C", "regenerate"] if requires_confirmation else ["continue"],
            "fallback": fallback_used,
            "chapter_number": chapter_number,
            "book_type": normalized_input.get("book_type"),
            "writing_style": normalized_input.get("writing_style"),
        }
        assistant_text = _assistant_choice_summary(step.title, candidates, requires_confirmation)
    else:
        prompt = compose_step_prompt(step=step, instruction=instruction, context=context, feedback=feedback)
        artifact_content, fallback_used = await generate_text(
            prompt,
            mode="review" if step.step_key == "review" else "continue",
            context=context,
            provider=provider,
            model=model,
        )
        requires_confirmation = step.requires_confirmation
        request_type = "single_approval"
        artifact_meta = {
            "step_key": step.step_key,
            "workflow_id": workflow.id,
            "workflow_name": workflow.name,
            "selection_mode": "single",
            "candidate_count": 1,
            "card_type": "approval_card" if requires_confirmation else "result_card",
            "actions": ["confirm", "revise", "regenerate"] if requires_confirmation else ["continue"],
            "fallback": fallback_used,
            "chapter_number": chapter_number,
            "book_type": normalized_input.get("book_type"),
            "writing_style": normalized_input.get("writing_style"),
        }
        assistant_text = _assistant_single_summary(step.title, artifact_content, requires_confirmation)

    artifact = Artifact(
        project_id=project.id,
        run_id=run.id,
        kind=artifact_kind,
        title=_artifact_title(step.step_key, step.title, project, chapter_number),
        content=artifact_content,
        status="pending_confirmation" if requires_confirmation else "auto_generated",
        meta=artifact_meta,
    )
    session.add(artifact)
    await session.flush()

    session.add(
        ArtifactRevision(
            artifact_id=artifact.id,
            version_number=1,
            content=artifact_content,
            change_note="initial_generation",
            author_role="agent",
        )
    )

    approval_request = None
    if requires_confirmation:
        approval_request = ApprovalRequest(
            project_id=project.id,
            conversation_id=conversation.id if conversation else None,
            run_id=run.id,
            artifact_id=artifact.id,
            request_type=request_type,
            status="pending",
            meta={"actions": artifact_meta["actions"], "step_key": step.step_key, "workflow_id": workflow.id},
        )
        session.add(approval_request)
        await session.flush()
        artifact.meta = {**(artifact.meta or {}), "approval_request_id": approval_request.id}

    run.status = "awaiting_confirmation" if requires_confirmation else "completed"
    run.output = {
        "artifact_id": artifact.id,
        "artifact_kind": artifact_kind,
        "card_type": artifact_meta["card_type"],
        "requires_confirmation": requires_confirmation,
        "fallback": fallback_used,
        "workflow_id": workflow.id,
    }
    return run, artifact, assistant_text, approval_request


async def mark_approval_decision(
    *,
    session: AsyncSession,
    artifact: Artifact,
    status: str,
    selected_candidate: str | None = None,
    decision_note: str | None = None,
) -> ApprovalRequest | None:
    result = await session.execute(
        select(ApprovalRequest)
        .where(ApprovalRequest.artifact_id == artifact.id)
        .order_by(ApprovalRequest.created_at.desc())
    )
    approval = result.scalars().first()
    if not approval:
        return None
    approval.status = status
    approval.selected_candidate = selected_candidate
    approval.decision_note = decision_note
    return approval


async def _project_context(session: AsyncSession, project: Project, input_payload: dict, workflow_name: str) -> str:
    chapters_result = await session.execute(
        select(Chapter).where(Chapter.project_id == project.id).order_by(Chapter.chapter_number.desc()).limit(3)
    )
    chapters = list(reversed(chapters_result.scalars().all()))
    chapter_lines = [
        f"第 {chapter.chapter_number} 章《{chapter.title}》\n"
        f"细纲：{chapter.outline or '暂无'}\n"
        f"正文片段：{(chapter.content or '')[:400]}"
        for chapter in chapters
    ]
    rag_notes = input_payload.get("rag_notes") or []
    rag_text = ""
    if rag_notes:
        rag_lines = []
        for item in rag_notes[:5]:
            title = item.get("filename") or item.get("title") or item.get("message") or "RAG 小抄"
            content = item.get("content") or item.get("message") or ""
            rag_lines.append(f"- {title}：{str(content)[:500]}")
        rag_text = "\n\nRAG 小抄：\n" + "\n".join(rag_lines)
    base = (
        f"项目标题：{project.title}\n"
        f"写作 Skill：{workflow_name}\n"
        f"创作类型：{input_payload.get('book_type')}/{getattr(project, 'format', 'novel')}\n"
        f"目标文风：{input_payload.get('writing_style')}"
        f"{rag_text}"
    )
    if chapter_lines:
        return f"{base}\n\n最近章节：\n" + "\n\n".join(chapter_lines)
    return base


def _artifact_title(step_key: str, step_title: str, project: Project, chapter_number: int) -> str:
    chapter_steps = {"chapter_outline", "draft", "review", "final"}
    if step_key in chapter_steps:
        return f"{project.title} - 第 {chapter_number} 章{step_title}"
    return f"{project.title} - {step_title}"


def _short_preview(content: str, *, limit: int = 120) -> str:
    return content.replace("\n", " ").strip()[:limit]


def _format_candidates_markdown(step_title: str, candidates: list[dict[str, str]]) -> str:
    lines = [f"## {step_title}候选方案", ""]
    for candidate in candidates:
        lines.append(f"### 方案 {candidate['key']}")
        lines.append(candidate["content"])
        lines.append("")
    return "\n".join(lines).strip()


def _assistant_choice_summary(step_title: str, candidates: list[dict[str, str]], requires_confirmation: bool) -> str:
    action = "请选择一个方案确认写入项目。" if requires_confirmation else "已生成候选内容，可继续下一步。"
    lines = [f"{step_title}已生成 {len(candidates)} 个候选方案，{action}", ""]
    for candidate in candidates:
        lines.append(f"- 方案 {candidate['key']}：{candidate['summary']}")
    return "\n".join(lines)


def _assistant_single_summary(step_title: str, content: str, requires_confirmation: bool) -> str:
    action = "请确认后写入正式资产。" if requires_confirmation else "已自动完成，可以继续下一步。"
    return f"{step_title}已完成，{action}\n\n{_short_preview(content, limit=260)}"
