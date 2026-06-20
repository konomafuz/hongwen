from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_active_user
from app.database import get_db
from app.models.project import Project
from app.models.user import User, UserRole
from app.schemas.user import UserResponse, UserUpdate
from app.services.usage_limits import reset_credits_if_new_day

router = APIRouter(prefix="/api/users", tags=["Users"])


class SubscribeRequest(BaseModel):
    role: str


class VerifyRequest(BaseModel):
    role: str
    out_trade_no: str


@router.get("/me", response_model=UserResponse)
async def get_profile(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    if reset_credits_if_new_day(current_user):
        db.add(current_user)
        await db.flush()
        await db.refresh(current_user)
    return UserResponse.model_validate(current_user)


@router.put("/me", response_model=UserResponse)
async def update_profile(
    data: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    if data.nickname is not None:
        current_user.nickname = data.nickname
    db.add(current_user)
    await db.flush()
    await db.refresh(current_user)
    return UserResponse.model_validate(current_user)


@router.get("/me/project-count")
async def get_project_count(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Project).where(Project.user_id == current_user.id))
    projects = result.scalars().all()
    return {
        "count": len(projects),
        "total_word_count": sum(p.word_count for p in projects),
        "daily_used": current_user.daily_chapter_count,
    }


@router.post("/subscribe/alipay")
async def subscribe_alipay(
    data: SubscribeRequest,
    current_user: User = Depends(get_current_active_user),
):
    import uuid

    amount = "89.9" if data.role == "premium" else "29.9"
    out_trade_no = f"mock-alipay-{uuid.uuid4().hex[:12]}"
    return {
        "amount": amount,
        "out_trade_no": out_trade_no,
        "role": data.role,
        "is_mock": True,
        "notice": "当前为内测模拟激活，不会发起真实扣款。",
    }


@router.post("/subscribe/verify", response_model=UserResponse)
async def verify_subscribe(
    data: VerifyRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    try:
        role_enum = UserRole(data.role)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid role")

    if not data.out_trade_no.startswith("mock-alipay-"):
        raise HTTPException(status_code=400, detail="当前仅支持内测模拟激活单号。")

    current_user.role = role_enum
    db.add(current_user)
    await db.flush()
    await db.refresh(current_user)
    return UserResponse.model_validate(current_user)
