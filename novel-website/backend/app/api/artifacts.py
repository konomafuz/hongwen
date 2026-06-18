# -*- coding: utf-8 -*-
from __future__ import annotations

import re

from fastapi import APIRouter, Body, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.database import get_session
from app.models import (
    AgentRun,
    Artifact,
    ArtifactRevision,
    Chapter,
    Conversation,
    Message,
    Project,
    ProjectSettings,
    User,
    Volume,
)
from app.schemas.common import ArtifactConfirmRequest, ArtifactOut, ArtifactPatchRequest, ArtifactRejectRequest
from app.services.agent_runtime import execute_agent_run, mark_approval_decision
from app.services.model_provider import generate_text


router = APIRouter(prefix="/artifacts", tags=["artifacts"])


@router.get("/{artifact_id}", response_model=ArtifactOut)
async def get_artifact(
    artifact_id: str,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ArtifactOut:
    artifact = await _get_owned_artifact(session, user, artifact_id)
    return ArtifactOut.model_validate(artifact)


@router.post("/{artifact_id}/confirm", response_model=ArtifactOut)
async def confirm_artifact(
    artifact_id: str,
    payload: ArtifactConfirmRequest | None = Body(default=None),
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ArtifactOut:
    artifact = await _get_owned_artifact(session, user, artifact_id)
    selected_content = _resolve_selected_content(artifact, payload.candidate_key if payload else None)
    selected_key = _resolve_selected_key(artifact, payload.candidate_key if payload else None)

    artifact.status = "confirmed"
    artifact.meta = {
        **(artifact.meta or {}),
        "selected_candidate": selected_key,
        "selected_content": selected_content,
    }

    await _write_artifact_to_project(session, artifact, selected_content)
    await _add_revision(session, artifact, "confirmed", "user", selected_content)
    await mark_approval_decision(
        session=session,
        artifact=artifact,
        status="confirmed",
        selected_candidate=selected_key,
        decision_note="confirmed by user",
    )

    source_run = None
    if artifact.run_id:
        source_run = await session.get(AgentRun, artifact.run_id)
        if source_run:
            source_run.status = "completed"
            source_run.output = {
                **(source_run.output or {}),
                "confirmed_artifact_id": artifact.id,
                "selected_candidate": selected_key,
            }

    auto_next_run = await _auto_continue_after_confirmation(
        session=session,
        user=user,
        artifact=artifact,
        source_run=source_run,
    )
    if auto_next_run:
        artifact.meta = {**(artifact.meta or {}), "auto_next_run_id": auto_next_run.id}

    await session.commit()
    await session.refresh(artifact)
    return ArtifactOut.model_validate(artifact)


@router.post("/{artifact_id}/select", response_model=ArtifactOut)
async def select_artifact_candidate(
    artifact_id: str,
    payload: ArtifactConfirmRequest,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ArtifactOut:
    if not payload.candidate_key:
        raise HTTPException(status_code=400, detail="candidate_key is required for select")
    return await confirm_artifact(artifact_id, payload, session, user)


@router.post("/{artifact_id}/reject", response_model=ArtifactOut)
async def reject_artifact(
    artifact_id: str,
    payload: ArtifactRejectRequest,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ArtifactOut:
    artifact = await _get_owned_artifact(session, user, artifact_id)
    artifact.status = "rejected"
    artifact.meta = {**(artifact.meta or {}), "rejection_feedback": payload.feedback}
    await _add_revision(session, artifact, payload.feedback, "user", _current_effective_content(artifact))
    await mark_approval_decision(
        session=session,
        artifact=artifact,
        status="rejected",
        selected_candidate=None,
        decision_note=payload.feedback,
    )
    if artifact.run_id:
        run = await session.get(AgentRun, artifact.run_id)
        if run:
            run.status = "needs_revision"
            run.error = payload.feedback

    source_run = await session.get(AgentRun, artifact.run_id) if artifact.run_id else None
    rerun = await _auto_rewrite_after_rejection(
        session=session,
        user=user,
        artifact=artifact,
        feedback=payload.feedback,
        source_run=source_run,
    )
    if rerun:
        artifact.meta = {**(artifact.meta or {}), "auto_next_run_id": rerun.id}

    await session.commit()
    await session.refresh(artifact)
    return ArtifactOut.model_validate(artifact)


@router.post("/{artifact_id}/patch", response_model=ArtifactOut)
async def patch_artifact(
    artifact_id: str,
    payload: ArtifactPatchRequest,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ArtifactOut:
    artifact = await _get_owned_artifact(session, user, artifact_id)
    meta = artifact.meta or {}
    selection_mode = str(meta.get("selection_mode", "single"))
    if selection_mode != "single":
        raise HTTPException(status_code=400, detail="Patch edit only supports single-selection artifacts")
    if artifact.status != "pending_confirmation":
        raise HTTPException(status_code=400, detail="Patch edit only supports pending_confirmation artifacts")

    content = _current_effective_content(artifact)
    start = int(payload.start_offset)
    end = int(payload.end_offset)
    if start < 0 or end <= start or end > len(content):
        raise HTTPException(status_code=400, detail="Invalid patch range")

    selected = content[start:end]
    if selected != payload.selected_text:
        raise HTTPException(status_code=409, detail="Selected text does not match artifact content at range")

    rewritten = await _rewrite_selected_text(
        session=session,
        artifact=artifact,
        instruction=payload.instruction,
        selected_text=payload.selected_text,
    )
    rewritten = rewritten.strip() or payload.selected_text
    patched = f"{content[:start]}{rewritten}{content[end:]}"

    patch_count = int(meta.get("patch_count", 0) or 0)
    artifact.content = patched
    artifact.meta = {
        **meta,
        "last_patch_instruction": payload.instruction,
        "last_patch_range": {"start_offset": start, "end_offset": end},
        "patch_count": patch_count + 1,
    }
    await _add_revision(session, artifact, f"patch_edit: {payload.instruction}", "user", patched)
    await mark_approval_decision(
        session=session,
        artifact=artifact,
        status="pending",
        selected_candidate=None,
        decision_note=f"patch_edit: {payload.instruction}",
    )

    await session.commit()
    await session.refresh(artifact)
    return ArtifactOut.model_validate(artifact)


async def _auto_continue_after_confirmation(
    *,
    session: AsyncSession,
    user: User,
    artifact: Artifact,
    source_run: AgentRun | None,
) -> AgentRun | None:
    if artifact.status != "confirmed":
        return None
    project = await _get_owned_project(session, user, artifact.project_id)
    conversation = await _resolve_conversation(session, source_run)
    step_key = str((artifact.meta or {}).get("step_key") or artifact.kind)
    instruction = f"上一节点 {step_key} 已确认，请自动推进下一步。"
    input_payload = {
        **(source_run.input if source_run and source_run.input else {}),
        "message": instruction,
        "trigger": "auto_after_confirmation",
        "from_artifact_id": artifact.id,
        "chapter_number": (artifact.meta or {}).get("chapter_number", 1),
        "book_type": (artifact.meta or {}).get("book_type") or getattr(project, "book_type", "female_novel"),
        "writing_style": (artifact.meta or {}).get("writing_style") or getattr(project, "writing_style", "modern_romance"),
    }
    provider = source_run.provider if source_run else "deepseek"
    model = source_run.model if source_run else "deepseek-chat"
    run, next_artifact, assistant_text, _approval = await execute_agent_run(
        session=session,
        project=project,
        conversation=conversation,
        instruction=instruction,
        requested_step=None,
        input_payload=input_payload,
        provider=provider,
        model=model,
    )
    if conversation:
        session.add(
            Message(
                conversation_id=conversation.id,
                role="assistant",
                content=assistant_text,
                meta={
                    "run_id": run.id,
                    "artifact_id": next_artifact.id,
                    "card_type": (next_artifact.meta or {}).get("card_type"),
                    "auto_triggered": True,
                },
            )
        )
    return run


async def _auto_rewrite_after_rejection(
    *,
    session: AsyncSession,
    user: User,
    artifact: Artifact,
    feedback: str,
    source_run: AgentRun | None,
) -> AgentRun | None:
    project = await _get_owned_project(session, user, artifact.project_id)
    conversation = await _resolve_conversation(session, source_run)
    step_key = str((artifact.meta or {}).get("step_key") or artifact.kind)
    instruction = f"上一版 {step_key} 被拒绝，请根据反馈重写。"
    input_payload = {
        **(source_run.input if source_run and source_run.input else {}),
        "message": instruction,
        "feedback": feedback,
        "trigger": "auto_after_rejection",
        "from_artifact_id": artifact.id,
        "chapter_number": (artifact.meta or {}).get("chapter_number", 1),
        "book_type": (artifact.meta or {}).get("book_type") or getattr(project, "book_type", "female_novel"),
        "writing_style": (artifact.meta or {}).get("writing_style") or getattr(project, "writing_style", "modern_romance"),
    }
    provider = source_run.provider if source_run else "deepseek"
    model = source_run.model if source_run else "deepseek-chat"
    run, next_artifact, assistant_text, _approval = await execute_agent_run(
        session=session,
        project=project,
        conversation=conversation,
        instruction=instruction,
        requested_step=step_key,
        input_payload=input_payload,
        provider=provider,
        model=model,
    )
    if conversation:
        session.add(
            Message(
                conversation_id=conversation.id,
                role="assistant",
                content=assistant_text,
                meta={
                    "run_id": run.id,
                    "artifact_id": next_artifact.id,
                    "card_type": (next_artifact.meta or {}).get("card_type"),
                    "auto_triggered": True,
                    "rewrite_after_reject": True,
                },
            )
        )
    return run


async def _rewrite_selected_text(
    *,
    session: AsyncSession,
    artifact: Artifact,
    instruction: str,
    selected_text: str,
) -> str:
    source_run = await session.get(AgentRun, artifact.run_id) if artifact.run_id else None
    provider = source_run.provider if source_run else "deepseek"
    model = source_run.model if source_run else "deepseek-chat"
    chapter_number = (artifact.meta or {}).get("chapter_number", 1)
    prompt = (
        "你是小说文本编辑助手。请仅重写【原片段】，并严格遵守【改写要求】。"
        "只输出改写后的片段，不要解释，不要输出标题。\n\n"
        f"【改写要求】\n{instruction}\n\n"
        f"【原片段】\n{selected_text}\n\n"
        f"【上下文】\nartifact_kind={artifact.kind}, chapter_number={chapter_number}"
    )
    rewritten, _fallback = await generate_text(
        prompt,
        mode="continue",
        context=artifact.content[:1200],
        provider=provider,
        model=model,
    )
    return rewritten


async def _resolve_conversation(session: AsyncSession, source_run: AgentRun | None) -> Conversation | None:
    if not source_run or not source_run.conversation_id:
        return None
    result = await session.execute(select(Conversation).where(Conversation.id == source_run.conversation_id))
    return result.scalar_one_or_none()


async def _get_owned_project(session: AsyncSession, user: User, project_id: str) -> Project:
    result = await session.execute(select(Project).where(Project.id == project_id, Project.user_id == user.id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


async def _get_owned_artifact(session: AsyncSession, user: User, artifact_id: str) -> Artifact:
    result = await session.execute(
        select(Artifact)
        .join(Project, Project.id == Artifact.project_id)
        .where(Artifact.id == artifact_id, Project.user_id == user.id)
    )
    artifact = result.scalar_one_or_none()
    if not artifact:
        raise HTTPException(status_code=404, detail="Artifact not found")
    return artifact


def _resolve_selected_content(artifact: Artifact, candidate_key: str | None) -> str:
    selection_mode = (artifact.meta or {}).get("selection_mode", "single")
    if selection_mode != "multi_choice":
        return artifact.content
    candidates = (artifact.meta or {}).get("candidates", [])
    if not candidate_key:
        raise HTTPException(status_code=400, detail="candidate_key is required for multi-choice artifact")
    for item in candidates:
        if str(item.get("key")).upper() == str(candidate_key).upper():
            return str(item.get("content") or "")
    raise HTTPException(status_code=400, detail="Invalid candidate_key")


def _resolve_selected_key(artifact: Artifact, candidate_key: str | None) -> str | None:
    if (artifact.meta or {}).get("selection_mode") != "multi_choice":
        return None
    if not candidate_key:
        raise HTTPException(status_code=400, detail="candidate_key is required for multi-choice artifact")
    return candidate_key.upper()


def _current_effective_content(artifact: Artifact) -> str:
    selected = (artifact.meta or {}).get("selected_content")
    return str(selected or artifact.content)


async def _add_revision(
    session: AsyncSession,
    artifact: Artifact,
    note: str | None,
    author_role: str,
    content: str,
) -> None:
    result = await session.execute(
        select(func.count(ArtifactRevision.id)).where(ArtifactRevision.artifact_id == artifact.id)
    )
    next_version = int(result.scalar_one()) + 1
    session.add(
        ArtifactRevision(
            artifact_id=artifact.id,
            version_number=next_version,
            content=content,
            change_note=note,
            author_role=author_role,
        )
    )


async def _write_artifact_to_project(session: AsyncSession, artifact: Artifact, selected_content: str) -> None:
    kind = artifact.kind
    if kind in {"core_settings", "tags_synopsis", "volume_outline"}:
        result = await session.execute(select(ProjectSettings).where(ProjectSettings.project_id == artifact.project_id))
        settings = result.scalar_one_or_none()
        if not settings:
            settings = ProjectSettings(project_id=artifact.project_id)
            session.add(settings)
        section_title = {
            "core_settings": "核心设定",
            "tags_synopsis": "标签与简介",
            "volume_outline": "分卷大纲",
        }[kind]
        settings.raw_content = _upsert_markdown_section(settings.raw_content or "", section_title, selected_content)
        if kind == "volume_outline":
            await _sync_volumes_from_outline(session, artifact.project_id, selected_content)
    elif kind in {"chapter_outline", "chapter_final", "draft"}:
        chapter_number = int((artifact.meta or {}).get("chapter_number", 1))
        result = await session.execute(
            select(Chapter).where(Chapter.project_id == artifact.project_id, Chapter.chapter_number == chapter_number)
        )
        chapter = result.scalar_one_or_none()
        title = f"第{chapter_number}章"
        if not chapter:
            chapter = Chapter(
                project_id=artifact.project_id,
                chapter_number=chapter_number,
                title=title,
                content="",
                status="outline",
            )
            session.add(chapter)
        if kind == "chapter_outline":
            chapter.outline = selected_content
            chapter.status = "outline"
        elif kind == "draft":
            chapter.content = selected_content
            chapter.word_count = len(selected_content)
            chapter.status = "drafting"
        else:
            chapter.content = selected_content
            chapter.word_count = len(selected_content)
            chapter.status = "completed"


async def _sync_volumes_from_outline(session: AsyncSession, project_id: int | str, content: str) -> None:
    volume_blocks = _parse_volume_blocks(content)
    for item in volume_blocks:
        result = await session.execute(
            select(Volume).where(Volume.project_id == project_id, Volume.volume_number == item["volume_number"])
        )
        volume = result.scalar_one_or_none()
        if not volume:
            volume = Volume(
                project_id=project_id,
                volume_number=item["volume_number"],
                volume_title=item["volume_title"],
            )
            session.add(volume)
        volume.volume_title = item["volume_title"]
        volume.summary = item["summary"]
        volume.chapters_estimated = item["chapters_estimated"]
        volume.plot_arc = {"source": "artifact", "raw": item["summary"][:2000]}


def _parse_volume_blocks(content: str) -> list[dict]:
    lines = content.splitlines()
    headers: list[tuple[int, str, int]] = []
    pattern = re.compile(r"^\s{0,3}(?:#{1,4}\s*)?(?:第?\s*([一二三四五六七八九十\d]+)\s*[卷部]|卷\s*([一二三四五六七八九十\d]+))[:：\s]*(.*)$")
    for index, line in enumerate(lines):
        match = pattern.match(line.strip())
        if match:
            raw_num = match.group(1) or match.group(2)
            num = _cn_number_to_int(raw_num) or len(headers) + 1
            title_tail = (match.group(3) or "").strip(" #:-：")
            title = title_tail or f"第{num}卷"
            headers.append((index, title, num))
    if not headers:
        return [{
            "volume_number": 1,
            "volume_title": "第一卷",
            "summary": content.strip(),
            "chapters_estimated": _estimate_chapter_count(content),
        }]
    blocks = []
    for pos, (start, title, num) in enumerate(headers):
        end = headers[pos + 1][0] if pos + 1 < len(headers) else len(lines)
        summary = "\n".join(lines[start + 1:end]).strip()
        blocks.append({
            "volume_number": num,
            "volume_title": title,
            "summary": summary,
            "chapters_estimated": _estimate_chapter_count(summary),
        })
    return blocks


def _estimate_chapter_count(text: str) -> int:
    matches = re.findall(r"第\s*[一二三四五六七八九十\d]+\s*章|章节|章纲", text)
    return max(0, len(matches))


def _cn_number_to_int(value: str | None) -> int | None:
    if not value:
        return None
    if value.isdigit():
        return int(value)
    digits = {"一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}
    if value == "十":
        return 10
    if "十" in value:
        left, _, right = value.partition("十")
        return (digits.get(left, 1) * 10) + digits.get(right, 0)
    return digits.get(value)


def _upsert_markdown_section(raw: str, section_title: str, content: str) -> str:
    marker = f"## {section_title}"
    section_block = f"{marker}\n\n{content.strip()}\n"
    if marker not in raw:
        if raw.strip():
            return f"{raw.rstrip()}\n\n{section_block}".strip() + "\n"
        return section_block

    parts = raw.split(marker, 1)
    prefix = parts[0].rstrip()
    suffix = parts[1]
    next_header_pos = suffix.find("\n## ")
    tail = suffix[next_header_pos + 1 :] if next_header_pos >= 0 else ""
    merged = f"{prefix}\n\n{section_block}"
    if tail.strip():
        merged = f"{merged}\n{tail.strip()}\n"
    return merged
