# -*- coding: utf-8 -*-
from __future__ import annotations

import re
from typing import Any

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
    artifact.content = selected_content
    artifact.meta = {**(artifact.meta or {}), "selected_candidate": selected_key, "selected_content": selected_content}
    await _write_artifact_to_project(session, artifact, selected_content)
    await _add_revision(session, artifact, "confirmed", "user", selected_content)
    await mark_approval_decision(
        session=session,
        artifact=artifact,
        status="confirmed",
        selected_candidate=selected_key,
        decision_note="confirmed by user",
    )

    source_run = await session.get(AgentRun, artifact.run_id) if artifact.run_id else None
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
        raise HTTPException(status_code=400, detail="多候选产物必须提供 candidate_key。")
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

    source_run = await session.get(AgentRun, artifact.run_id) if artifact.run_id else None
    if source_run:
        source_run.status = "needs_revision"
        source_run.error = payload.feedback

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
    if str(meta.get("selection_mode", "single")) != "single":
        raise HTTPException(status_code=400, detail="局部改写仅支持单一产物。")
    if artifact.status != "pending_confirmation":
        raise HTTPException(status_code=400, detail="局部改写仅支持待确认产物。")

    content = _current_effective_content(artifact)
    start = int(payload.start_offset)
    end = int(payload.end_offset)
    if start < 0 or end <= start or end > len(content):
        raise HTTPException(status_code=400, detail="改写范围无效。")
    selected = content[start:end]
    if selected != payload.selected_text:
        raise HTTPException(status_code=409, detail="选中文本与当前产物内容不一致，请刷新后重试。")

    rewritten = await _rewrite_selected_text(
        session=session,
        artifact=artifact,
        instruction=payload.instruction,
        selected_text=payload.selected_text,
    )
    patched = f"{content[:start]}{(rewritten.strip() or selected)}{content[end:]}"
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
    run, next_artifact, assistant_text, _approval = await execute_agent_run(
        session=session,
        project=project,
        conversation=conversation,
        instruction=instruction,
        requested_step=None,
        input_payload=input_payload,
        provider=source_run.provider if source_run else "deepseek",
        model=source_run.model if source_run else "deepseek-chat",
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
    run, next_artifact, assistant_text, _approval = await execute_agent_run(
        session=session,
        project=project,
        conversation=conversation,
        instruction=instruction,
        requested_step=step_key,
        input_payload=input_payload,
        provider=source_run.provider if source_run else "deepseek",
        model=source_run.model if source_run else "deepseek-chat",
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
    prompt = (
        "你是小说文本编辑助手。请仅重写【原片段】，并严格遵守【改写要求】。"
        "只输出改写后的片段，不要解释，不要输出标题。\n\n"
        f"【改写要求】\n{instruction}\n\n"
        f"【原片段】\n{selected_text}\n\n"
        f"【上下文】\nartifact_kind={artifact.kind}, chapter_number={(artifact.meta or {}).get('chapter_number', 1)}"
    )
    rewritten, _fallback = await generate_text(
        prompt,
        mode="continue",
        context=artifact.content[:1200],
        provider=source_run.provider if source_run else "deepseek",
        model=source_run.model if source_run else "deepseek-chat",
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
    if (artifact.meta or {}).get("selection_mode", "single") != "multi_choice":
        return artifact.content
    if not candidate_key:
        raise HTTPException(status_code=400, detail="多候选产物必须提供 candidate_key。")
    for item in (artifact.meta or {}).get("candidates", []):
        if str(item.get("key")).upper() == str(candidate_key).upper():
            return str(item.get("content") or "")
    raise HTTPException(status_code=400, detail="candidate_key 无效。")


def _resolve_selected_key(artifact: Artifact, candidate_key: str | None) -> str | None:
    if (artifact.meta or {}).get("selection_mode") != "multi_choice":
        return None
    if not candidate_key:
        raise HTTPException(status_code=400, detail="多候选产物必须提供 candidate_key。")
    return candidate_key.upper()


def _current_effective_content(artifact: Artifact) -> str:
    return str((artifact.meta or {}).get("selected_content") or artifact.content)


async def _add_revision(
    session: AsyncSession,
    artifact: Artifact,
    note: str | None,
    author_role: str,
    content: str,
) -> None:
    result = await session.execute(select(func.count(ArtifactRevision.id)).where(ArtifactRevision.artifact_id == artifact.id))
    session.add(
        ArtifactRevision(
            artifact_id=artifact.id,
            version_number=int(result.scalar_one()) + 1,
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
        if kind == "core_settings":
            structured = _parse_core_settings_to_structured(selected_content)
            if structured.get("characters"):
                settings.characters = structured["characters"]
            if structured.get("world_view"):
                settings.world_view = structured["world_view"]
            if structured.get("conflict_system"):
                settings.conflict_system = structured["conflict_system"]
            if structured.get("relationship_map"):
                settings.relationship_map = structured["relationship_map"]
        if kind == "volume_outline":
            await _sync_volumes_from_outline(session, artifact.project_id, selected_content)
        return

    if kind in {"chapter_outline", "draft", "chapter_final"}:
        chapter_number = int((artifact.meta or {}).get("chapter_number", 1))
        result = await session.execute(
            select(Chapter).where(Chapter.project_id == artifact.project_id, Chapter.chapter_number == chapter_number)
        )
        chapter = result.scalar_one_or_none()
        if not chapter:
            chapter = Chapter(
                project_id=artifact.project_id,
                chapter_number=chapter_number,
                title=f"第 {chapter_number} 章",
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
    for item in _parse_volume_blocks(content):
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
    pattern = re.compile(r"^\s{0,3}(?:#{1,4}\s*)?(?:第\s*([一二三四五六七八九十\d]+)\s*[卷部]|卷\s*([一二三四五六七八九十\d]+))[:：\s]*(.*)$")
    for index, line in enumerate(lines):
        match = pattern.match(line.strip())
        if not match:
            continue
        raw_num = match.group(1) or match.group(2)
        number = _cn_number_to_int(raw_num) or len(headers) + 1
        title = (match.group(3) or "").strip(" #:-：") or f"第 {number} 卷"
        headers.append((index, title, number))
    if not headers:
        return [{"volume_number": 1, "volume_title": "第一卷", "summary": content.strip(), "chapters_estimated": 0}]
    blocks = []
    for pos, (start, title, number) in enumerate(headers):
        end = headers[pos + 1][0] if pos + 1 < len(headers) else len(lines)
        summary = "\n".join(lines[start + 1:end]).strip()
        blocks.append(
            {
                "volume_number": number,
                "volume_title": title,
                "summary": summary,
                "chapters_estimated": _estimate_chapter_count(summary),
            }
        )
    return blocks


def _estimate_chapter_count(text: str) -> int:
    return len(re.findall(r"第\s*[一二三四五六七八九十\d]+\s*章|章节|章纲", text))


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
    block = f"{marker}\n\n{content.strip()}\n"
    if marker not in raw:
        return f"{raw.rstrip()}\n\n{block}".strip() + "\n" if raw.strip() else block
    prefix, suffix = raw.split(marker, 1)
    next_header_pos = suffix.find("\n## ")
    tail = suffix[next_header_pos + 1 :] if next_header_pos >= 0 else ""
    merged = f"{prefix.rstrip()}\n\n{block}"
    return f"{merged}\n{tail.strip()}\n" if tail.strip() else merged


def _split_markdown_sections(content: str) -> list[tuple[str, str]]:
    sections: list[tuple[str, str]] = []
    current_title = None
    current_body: list[str] = []
    for line in content.splitlines():
        m = re.match(r"^#{1,4}\s+(.+)$", line)
        if m:
            if current_title is not None:
                sections.append((current_title, "\n".join(current_body).strip()))
            current_title = m.group(1).strip()
            current_body = []
        elif current_title is not None:
            current_body.append(line)
    if current_title is not None:
        sections.append((current_title, "\n".join(current_body).strip()))
    return sections


def _parse_list_items(body: str) -> list[dict]:
    items: list[dict] = []
    for line in body.splitlines():
        line = line.strip()
        m = re.match(r"^[-*]\s+(.+)$", line)
        if not m:
            continue
        text = m.group(1).strip()
        parts = re.split(r"[:：]| - | —— ", text, maxsplit=1)
        if len(parts) == 2 and parts[0].strip():
            items.append({"name": parts[0].strip(), "desc": parts[1].strip()})
        else:
            items.append({"name": text, "desc": ""})
    return items


def _parse_core_settings_to_structured(content: str) -> dict:
    """从容错解析 core_settings markdown 到结构化字段。
    格式不可靠时返回空 dict，不阻断确认流程。"""
    try:
        import json

        result: dict[str, Any] = {}
        for title, body in _split_markdown_sections(content):
            title_lower = title.lower()
            items = _parse_list_items(body)
            if any(k in title for k in ("角色", "人物")) or "character" in title_lower:
                result["characters"] = {"list": items or [{"name": title, "desc": body[:200]}]}
            elif any(k in title for k in ("世界",)) or "world" in title_lower:
                rules = [line.strip().lstrip("-*").strip() for line in body.splitlines() if line.strip().startswith(("-", "*"))]
                result["world_view"] = json.dumps({"factions": [], "rules": rules}, ensure_ascii=False)
            elif any(k in title for k in ("冲突",)) or "conflict" in title_lower:
                result["conflict_system"] = {"list": items or [{"title": title, "desc": body[:200]}]}
            elif any(k in title for k in ("情感", "关系")) or any(k in title_lower for k in ("emotion", "relationship")):
                result["relationship_map"] = {"list": items or [{"pair": title, "desc": body[:200]}]}
        return result
    except Exception:
        return {}
