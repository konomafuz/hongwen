# -*- coding: utf-8 -*-
from __future__ import annotations

from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.models.user import User


def _daily_limit_for(user: User) -> int:
    settings = get_settings()
    role = getattr(user.role, "value", str(user.role))
    if role == "premium":
        return settings.PREMIUM_DAILY_CHAPTER_LIMIT
    if role == "vip":
        return settings.VIP_DAILY_CHAPTER_LIMIT
    return settings.FREE_DAILY_CHAPTER_LIMIT


def credits_daily_limit_for(user: User) -> int:
    settings = get_settings()
    role = getattr(user.role, "value", str(user.role))
    if role == "premium":
        return settings.PREMIUM_CREDITS_DAILY
    if role == "vip":
        return settings.VIP_CREDITS_DAILY
    return settings.FREE_CREDITS_DAILY


def reset_credits_if_new_day(user: User) -> bool:
    today = datetime.utcnow().date()
    if user.last_credits_reset_date != today:
        user.credits = credits_daily_limit_for(user)
        user.last_credits_reset_date = today
        return True
    return False


def _reset_if_new_day(user: User) -> None:
    today = datetime.utcnow().date()
    last = user.last_chapter_date.date() if user.last_chapter_date else None
    if last != today:
        user.daily_chapter_count = 0
        user.last_chapter_date = datetime.utcnow()


async def consume_generation_quota(session: AsyncSession, user: User, *, amount: int = 1) -> None:
    _reset_if_new_day(user)
    limit = _daily_limit_for(user)
    if user.daily_chapter_count + amount > limit:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"今日免费试用额度已用完（{user.daily_chapter_count}/{limit}）。请明天再试，或升级后继续使用。",
        )
    user.daily_chapter_count += amount
    user.last_chapter_date = datetime.utcnow()
    session.add(user)
