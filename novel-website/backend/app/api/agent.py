# -*- coding: utf-8 -*-
from __future__ import annotations

import asyncio
import json

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.database import get_session
from app.models import AgentRun, Artifact, Conversation, Message, Project, User
from app.schemas.common import (
    AgentChatRequest,
    AgentChatResponse,
    AgentRunCreate,
    AgentRunOut,
    ArtifactOut,
    ConversationOut,
    MessageOut,
)
from app.services.agent_runtime import execute_agent_run
from app.services.usage_limits import consume_generation_quota
from app.services.workflows import get_workflow


router = APIRouter(prefix="/agent", tags=["agent"])


@router.post("/chat", response_model=AgentChatResponse)
async def agent_chat(
    payload: AgentChatRequest,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> AgentChatResponse:
    project = await _get_project(session, user, payload.project_id)
    await consume_generation_quota(session, user)
    conversation = await _get_or_create_conversation(session, user, project, payload.conversation_id, payload.message)
    user_message = Message(conversation_id=conversation.id, role="user", content=payload.message)
    session.add(user_message)
    await session.flush()

    run, artifact, assistant_text, _approval = await execute_agent_run(
        session=session,
        project=project,
        conversation=conversation,
        instruction=payload.message,
        requested_step=None,
        input_payload={
            "message": payload.message,
            "workflow_id": payload.workflow_id,
            "book_type": payload.book_type,
            "writing_style": payload.writing_style,
            "rag_notes": payload.rag_notes or [],
        },
        provider=payload.provider,
        model=payload.model,
    )

    assistant_meta = {
        "run_id": run.id,
        "artifact_id": artifact.id if artifact else None,
        "card_type": (artifact.meta or {}).get("card_type") if artifact else None,
        "actions": (artifact.meta or {}).get("actions") if artifact else None,
        "approval_request_id": (artifact.meta or {}).get("approval_request_id") if artifact else None,
    }
    assistant_message = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=assistant_text,
        meta=assistant_meta,
    )
    session.add(assistant_message)
    await session.commit()
    await session.refresh(conversation)
    await session.refresh(user_message)
    await session.refresh(assistant_message)
    await session.refresh(run)
    await session.refresh(artifact)

    return AgentChatResponse(
        conversation=ConversationOut.model_validate(conversation),
        user_message=MessageOut.model_validate(user_message),
        assistant_message=MessageOut.model_validate(assistant_message),
        run=AgentRunOut.model_validate(run),
        artifact=ArtifactOut.model_validate(artifact),
    )


@router.post("/runs", response_model=AgentRunOut)
async def create_agent_run(
    payload: AgentRunCreate,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> AgentRunOut:
    project = await _get_project(session, user, payload.project_id)
    await consume_generation_quota(session, user)
    conversation = None
    if payload.conversation_id:
        conversation = await _get_conversation(session, user, payload.conversation_id)
    instruction = str(payload.input.get("instruction") or payload.input.get("message") or "继续执行小说工作流")
    run, _artifact, _assistant_text, _approval = await execute_agent_run(
        session=session,
        project=project,
        conversation=conversation,
        instruction=instruction,
        requested_step=payload.step_key,
        input_payload={**(payload.input or {}), "workflow_id": payload.workflow_id},
        provider=payload.provider,
        model=payload.model,
    )
    workflow = await get_workflow(session, run.workflow_id)
    for _ in range(8):
        if workflow.intervention_mode != "auto" or run.status == "awaiting_confirmation":
            break
        if (run.output or {}).get("artifact_kind") == "chapter_final":
            break
        run, _artifact, _assistant_text, _approval = await execute_agent_run(
            session=session,
            project=project,
            conversation=conversation,
            instruction="自动继续下一步",
            requested_step=None,
            input_payload={**(payload.input or {}), "workflow_id": run.workflow_id},
            provider=payload.provider,
            model=payload.model,
        )
    await session.commit()
    await session.refresh(run)
    return AgentRunOut.model_validate(run)


@router.get("/runs/{run_id}", response_model=AgentRunOut)
async def get_agent_run(
    run_id: str,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> AgentRunOut:
    run = await _get_owned_run(session, user, run_id)
    return AgentRunOut.model_validate(run)


@router.get("/runs/{run_id}/events")
async def stream_agent_run_events(
    run_id: str,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> StreamingResponse:
    run = await _get_owned_run(session, user, run_id)
    artifact = None
    artifact_id = (run.output or {}).get("artifact_id")
    if artifact_id:
        artifact = await session.get(Artifact, artifact_id)

    async def event_stream():
        step_key = run.current_step or run.step_key
        events = [
            {"type": "run.started", "run_id": run.id, "status": run.status, "step_key": run.step_key},
            {"type": "step.progress", "step_key": step_key, "text": f"正在执行步骤：{step_key}"},
        ]
        if artifact:
            card_type = (artifact.meta or {}).get("card_type")
            if card_type == "choice_card":
                events.append(
                    {
                        "type": "artifact.choice_ready",
                        "artifact_id": artifact.id,
                        "choices": [item.get("key") for item in (artifact.meta or {}).get("candidates", [])],
                    }
                )
            else:
                events.append(
                    {
                        "type": "artifact.approval_ready",
                        "artifact_id": artifact.id,
                        "requires_confirmation": run.status == "awaiting_confirmation",
                    }
                )
        events.append({"type": "run.completed", "run_id": run.id, "status": run.status})

        for event in events:
            yield f"event: {event['type']}\ndata: {json.dumps(event, ensure_ascii=False)}\n\n"
            await asyncio.sleep(0.01)

    return StreamingResponse(event_stream(), media_type="text/event-stream")


async def _get_project(session: AsyncSession, user: User, project_id: str) -> Project:
    result = await session.execute(select(Project).where(Project.id == project_id, Project.user_id == user.id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


async def _get_conversation(session: AsyncSession, user: User, conversation_id: str) -> Conversation:
    result = await session.execute(
        select(Conversation)
        .join(Project, Project.id == Conversation.project_id)
        .where(Conversation.id == conversation_id, Project.user_id == user.id)
    )
    conversation = result.scalar_one_or_none()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation


async def _get_or_create_conversation(
    session: AsyncSession,
    user: User,
    project: Project,
    conversation_id: str | None,
    first_message: str,
) -> Conversation:
    if conversation_id:
        return await _get_conversation(session, user, conversation_id)
    conversation = Conversation(
        project_id=project.id,
        user_id=user.id,
        title=first_message[:40] or project.title,
    )
    session.add(conversation)
    await session.flush()
    return conversation


async def _get_owned_run(session: AsyncSession, user: User, run_id: str) -> AgentRun:
    result = await session.execute(
        select(AgentRun)
        .join(Project, Project.id == AgentRun.project_id)
        .where(AgentRun.id == run_id, Project.user_id == user.id)
    )
    run = result.scalar_one_or_none()
    if not run:
        raise HTTPException(status_code=404, detail="Agent run not found")
    return run
