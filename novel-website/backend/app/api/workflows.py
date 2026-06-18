from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.database import get_session
from app.models import User, WorkflowDefinition, WorkflowStep
from app.schemas.common import (
    WorkflowCopyIn,
    WorkflowOut,
    WorkflowStepOut,
    WorkflowStepUpdateIn,
    WorkflowUpdateIn,
)
from app.services.workflows import copy_workflow_for_user, import_local_skill_templates, step_to_dict


router = APIRouter(prefix="/workflows", tags=["workflows"])


@router.get("", response_model=list[WorkflowOut])
async def list_workflows(session: AsyncSession = Depends(get_session)) -> list[WorkflowOut]:
    workflow_result = await session.execute(select(WorkflowDefinition).order_by(WorkflowDefinition.created_at.asc()))
    return [await _workflow_out(session, workflow) for workflow in workflow_result.scalars().all()]


@router.get("/{workflow_id}", response_model=WorkflowOut)
async def get_workflow(workflow_id: str, session: AsyncSession = Depends(get_session)) -> WorkflowOut:
    workflow = await session.get(WorkflowDefinition, workflow_id)
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return await _workflow_out(session, workflow)


@router.post("/{workflow_id}/copy", response_model=WorkflowOut)
async def copy_workflow(
    workflow_id: str,
    payload: WorkflowCopyIn | None = None,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> WorkflowOut:
    workflow = await copy_workflow_for_user(session, workflow_id, user.id, name=(payload.name if payload else None))
    return await _workflow_out(session, workflow)


@router.put("/{workflow_id}", response_model=WorkflowOut)
async def update_workflow(
    workflow_id: str,
    payload: WorkflowUpdateIn,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> WorkflowOut:
    workflow = await _get_owned_custom_workflow(session, workflow_id, user)
    if payload.name is not None:
        workflow.name = payload.name
    if payload.description is not None:
        workflow.description = payload.description
    if payload.intervention_mode is not None:
        if payload.intervention_mode not in {"auto", "milestone", "manual"}:
            raise HTTPException(status_code=422, detail="intervention_mode must be auto, milestone, or manual")
        workflow.intervention_mode = payload.intervention_mode
        await _sync_confirmation_mode(session, workflow.id, payload.intervention_mode)
    if payload.book_types is not None:
        workflow.book_types = payload.book_types
    await session.commit()
    await session.refresh(workflow)
    return await _workflow_out(session, workflow)


@router.put("/{workflow_id}/steps/{step_key}", response_model=WorkflowStepOut)
async def update_workflow_step(
    workflow_id: str,
    step_key: str,
    payload: WorkflowStepUpdateIn,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> WorkflowStepOut:
    await _get_owned_custom_workflow(session, workflow_id, user)
    result = await session.execute(
        select(WorkflowStep).where(WorkflowStep.workflow_id == workflow_id, WorkflowStep.step_key == step_key)
    )
    step = result.scalar_one_or_none()
    if not step:
        raise HTTPException(status_code=404, detail="Workflow step not found")
    if payload.title is not None:
        step.title = payload.title
    if payload.prompt_template is not None:
        step.prompt_template = payload.prompt_template
    if payload.requires_confirmation is not None:
        step.requires_confirmation = payload.requires_confirmation
    if payload.artifact_kind is not None:
        step.artifact_kind = payload.artifact_kind
    if payload.auto_next is not None:
        step.auto_next = payload.auto_next
    output_schema = dict(step.output_schema or {})
    if payload.selection_mode is not None:
        output_schema["selection_mode"] = payload.selection_mode
    if payload.candidate_count is not None:
        output_schema["candidate_count"] = payload.candidate_count
    if step.artifact_kind:
        output_schema["artifact_kind"] = step.artifact_kind
    step.output_schema = output_schema
    await session.commit()
    await session.refresh(step)
    return WorkflowStepOut(**step_to_dict(step))


@router.post("/import-local-skills", response_model=WorkflowOut)
async def import_local_skills(
    session: AsyncSession = Depends(get_session),
    _user: User = Depends(get_current_user),
) -> WorkflowOut:
    workflow = await import_local_skill_templates(session)
    return await _workflow_out(session, workflow)


async def _get_owned_custom_workflow(session: AsyncSession, workflow_id: str, user: User) -> WorkflowDefinition:
    workflow = await session.get(WorkflowDefinition, workflow_id)
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    if workflow.is_official or workflow.owner_user_id != user.id:
        raise HTTPException(status_code=403, detail="Only copied custom workflows can be edited")
    return workflow


async def _workflow_out(session: AsyncSession, workflow: WorkflowDefinition) -> WorkflowOut:
    step_result = await session.execute(
        select(WorkflowStep).where(WorkflowStep.workflow_id == workflow.id).order_by(WorkflowStep.position.asc())
    )
    steps = [WorkflowStepOut(**step_to_dict(step)) for step in step_result.scalars().all()]
    return WorkflowOut(
        id=workflow.id,
        name=workflow.name,
        version=workflow.version,
        description=workflow.description,
        content_type=workflow.content_type,
        is_official=workflow.is_official,
        book_types=workflow.book_types,
        intervention_mode=workflow.intervention_mode,
        source=workflow.source,
        owner_user_id=workflow.owner_user_id,
        steps=steps,
    )


async def _sync_confirmation_mode(session: AsyncSession, workflow_id: str, mode: str) -> None:
    milestone_kinds = {"core_settings", "tags_synopsis", "volume_outline", "chapter_outline", "chapter_final"}
    result = await session.execute(select(WorkflowStep).where(WorkflowStep.workflow_id == workflow_id))
    for step in result.scalars().all():
        kind = step.artifact_kind or (step.output_schema or {}).get("artifact_kind") or step.step_key
        if mode == "auto":
            step.requires_confirmation = kind == "chapter_final"
        elif mode == "manual":
            step.requires_confirmation = True
        else:
            step.requires_confirmation = kind in milestone_kinds
