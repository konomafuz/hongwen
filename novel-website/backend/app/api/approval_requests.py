from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.database import get_session
from app.models import ApprovalRequest, Project, User
from app.schemas.common import ApprovalRequestOut


router = APIRouter(prefix="/approval-requests", tags=["approval-requests"])


@router.get("", response_model=list[ApprovalRequestOut])
async def list_approval_requests(
    project_id: str | None = None,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
) -> list[ApprovalRequestOut]:
    stmt = (
        select(ApprovalRequest)
        .join(Project, Project.id == ApprovalRequest.project_id)
        .where(Project.user_id == user.id)
        .order_by(ApprovalRequest.created_at.desc())
    )
    if project_id:
        stmt = stmt.where(ApprovalRequest.project_id == project_id)
    result = await session.execute(stmt)
    return [ApprovalRequestOut.model_validate(item) for item in result.scalars().all()]
