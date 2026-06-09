from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_session
from app.models import WorkflowDefinition, WorkflowStep
from app.schemas.common import WorkflowOut, WorkflowStepOut


router = APIRouter(prefix="/workflows", tags=["workflows"])


@router.get("", response_model=list[WorkflowOut])
async def list_workflows(session: AsyncSession = Depends(get_session)) -> list[WorkflowOut]:
    workflow_result = await session.execute(select(WorkflowDefinition).order_by(WorkflowDefinition.created_at.asc()))
    workflows = workflow_result.scalars().all()
    output: list[WorkflowOut] = []
    for workflow in workflows:
        step_result = await session.execute(
            select(WorkflowStep)
            .where(WorkflowStep.workflow_id == workflow.id)
            .order_by(WorkflowStep.position.asc())
        )
        steps = [
            WorkflowStepOut(
                step_key=step.step_key,
                title=step.title,
                position=step.position,
                requires_confirmation=step.requires_confirmation,
                selection_mode=(step.output_schema or {}).get("selection_mode", "single"),
                candidate_count=int((step.output_schema or {}).get("candidate_count", 1)),
            )
            for step in step_result.scalars().all()
        ]
        output.append(
            WorkflowOut(
                id=workflow.id,
                name=workflow.name,
                version=workflow.version,
                description=workflow.description,
                content_type=workflow.content_type,
                is_official=workflow.is_official,
                steps=steps,
            )
        )
    return output
