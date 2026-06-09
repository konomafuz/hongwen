# -*- coding: utf-8 -*-
from __future__ import annotations


from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import AgentRun, ApprovalRequest, Artifact, ArtifactRevision, Chapter, Conversation, Project
from app.services.model_provider import generate_text
from app.services.workflows import (
    CONFIRMATION_STEPS,
    DIRECTION_STEPS,
    STEP_ARTIFACT_KIND,
    build_step_prompt,
    choose_next_step,
    get_step_config,
)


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
    confirmed_artifacts = await session.execute(
        select(Artifact.kind).where(Artifact.project_id == project.id, Artifact.status == "confirmed")
    )
    confirmed_kinds = {row[0] for row in confirmed_artifacts.all()}
    generated_artifacts = await session.execute(select(Artifact.kind).where(Artifact.project_id == project.id))
    generated_kinds = {row[0] for row in generated_artifacts.all()}
    step_key = choose_next_step(confirmed_kinds, generated_kinds, requested_step)
    step_cfg = get_step_config(step_key)
    artifact_kind = STEP_ARTIFACT_KIND.get(step_key, "agent_note")

    run = AgentRun(
        project_id=project.id,
        conversation_id=conversation.id if conversation else None,
        workflow_id=getattr(project, "workflow_id", "official_novel_v1"),
        step_key=step_key,
        status="running",
        current_step=step_key,
        input=input_payload,
        provider=provider,
        model=model,
    )
    session.add(run)
    await session.flush()

    context = await _project_context(session, project)
    feedback = str(input_payload.get("feedback") or "").strip() or None
    chapter_number = int(input_payload.get("chapter_number") or 1)
    fallback_used = False

    if step_key in DIRECTION_STEPS:
        candidates: list[dict[str, str]] = []
        labels = ["A", "B", "C"][: step_cfg["candidate_count"]]
        for label in labels:
            prompt = build_step_prompt(
                step_key,
                instruction,
                context,
                candidate_label=label,
                feedback=feedback,
            )
            candidate_content, fallback = await generate_text(
                prompt, mode="continue", context=context, provider=provider, model=model
            )
            fallback_used = fallback_used or fallback
            candidates.append(
                {
                    "key": label,
                    "title": f"方案 {label}",
                    "summary": _short_preview(candidate_content, limit=90),
                    "content": candidate_content,
                }
            )
        artifact_content = _format_candidates_markdown(step_cfg["title"], candidates)
        requires_confirmation = True
        artifact_meta = {
            "step_key": step_key,
            "selection_mode": "multi_choice",
            "candidate_count": len(candidates),
            "candidates": candidates,
            "card_type": "choice_card",
            "actions": ["select_A", "select_B", "select_C", "regenerate"],
            "fallback": fallback_used,
            "chapter_number": chapter_number,
        }
        assistant_text = _assistant_choice_summary(step_cfg["title"], candidates)
    else:
        prompt = build_step_prompt(step_key, instruction, context, feedback=feedback)
        artifact_content, fallback_used = await generate_text(
            prompt,
            mode="review" if step_key == "review" else "continue",
            context=context,
            provider=provider,
            model=model,
        )
        requires_confirmation = step_key in CONFIRMATION_STEPS
        artifact_meta = {
            "step_key": step_key,
            "selection_mode": "single",
            "candidate_count": 1,
            "card_type": "approval_card" if requires_confirmation else "result_card",
            "actions": ["confirm", "revise", "regenerate"] if requires_confirmation else ["continue"],
            "fallback": fallback_used,
            "chapter_number": chapter_number,
        }
        assistant_text = _assistant_single_summary(step_cfg["title"], artifact_content, requires_confirmation)

    artifact = Artifact(
        project_id=project.id,
        run_id=run.id,
        kind=artifact_kind,
        title=_artifact_title(step_key, project, chapter_number),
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
            change_note="initial generation",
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
            request_type="multi_choice" if step_key in DIRECTION_STEPS else "single_approval",
            status="pending",
            meta={"actions": artifact_meta["actions"], "step_key": step_key},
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


async def _project_context(session: AsyncSession, project: Project) -> str:
    chapters_result = await session.execute(
        select(Chapter).where(Chapter.project_id == project.id).order_by(Chapter.chapter_number.desc()).limit(3)
    )
    chapters = list(reversed(chapters_result.scalars().all()))
    chapter_lines = [
        f"第{chapter.chapter_number}章《{chapter.title}》\n"
        f"细纲：{chapter.outline or '暂无'}\n"
        f"正文片段：{(chapter.content or '')[:400]}"
        for chapter in chapters
    ]
    genre = getattr(project, "genre", "female_novel")
    novel_format = getattr(project, "format", "novel")
    base = f"项目标题：{project.title}\n类型：{genre}/{novel_format}"
    if chapter_lines:
        return f"{base}\n\n" + "\n\n".join(chapter_lines)
    return base


def _artifact_title(step_key: str, project: Project, chapter_number: int) -> str:
    title_map = {
        "core_settings": "核心设定",
        "tags_synopsis": "标签与简介",
        "volume_outline": "分卷大纲",
        "chapter_outline": f"第{chapter_number}章细纲",
        "draft": f"第{chapter_number}章初稿",
        "review": f"第{chapter_number}章自审",
        "final": f"第{chapter_number}章定稿",
    }
    return f"{project.title} - {title_map.get(step_key, 'Agent 产物')}"


def _short_preview(content: str, *, limit: int = 120) -> str:
    return content.replace("\n", " ").strip()[:limit]


def _format_candidates_markdown(step_title: str, candidates: list[dict[str, str]]) -> str:
    lines = [f"## {step_title}候选方案", ""]
    for candidate in candidates:
        lines.append(f"### 方案 {candidate['key']}")
        lines.append(candidate["content"])
        lines.append("")
    return "\n".join(lines).strip()


def _assistant_choice_summary(step_title: str, candidates: list[dict[str, str]]) -> str:
    lines = [f"{step_title}已生成 3 个候选方案，请选择 A / B / C。", ""]
    for candidate in candidates:
        lines.append(f"- 方案 {candidate['key']}：{candidate['summary']}")
    lines.append("")
    lines.append("你可以直接点击选择，或输入“基于 B 调整后重写”。")
    return "\n".join(lines)


def _assistant_single_summary(step_title: str, content: str, requires_confirmation: bool) -> str:
    action = "请确认后写入正式资产。" if requires_confirmation else "已自动完成，可继续下一步。"
    return f"{step_title}已完成，{action}\n\n{_short_preview(content, limit=260)}"
