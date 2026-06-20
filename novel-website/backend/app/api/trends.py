# -*- coding: utf-8 -*-
from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_session
from app.models.trends import TrendRefreshState, TrendingBook, TrendingHotKeyword, TrendingInspiration, TrendingTag
from app.services.crawler import run_trends_refresh, scrape_and_update_trends

router = APIRouter(prefix="/trends", tags=["trends"])


def _format_meta(
    state: TrendRefreshState | None, gender: str, hot_books: list, hot_tags: list, inspirations: list
) -> dict:
    if not state:
        return {
            "data_source": "unknown",
            "healthy": False,
            "counts": {
                "books": len(hot_books),
                "tags": len(hot_tags),
                "inspirations": len(inspirations),
            },
        }

    if gender == "male":
        source = state.male_data_source
        books_count = state.male_book_count
        tags_count = state.male_tag_count
        inspiration_count = state.male_inspiration_count
    else:
        source = state.female_data_source
        books_count = state.female_book_count
        tags_count = state.female_tag_count
        inspiration_count = state.female_inspiration_count

    return {
        "data_source": source,
        "overall_data_source": state.data_source,
        "healthy": books_count >= 12,
        "counts": {
            "books": books_count,
            "tags": tags_count,
            "inspirations": inspiration_count,
        },
        "notes": state.notes,
    }


@router.get("")
async def get_trends(gender: str = "female", session: AsyncSession = Depends(get_session)) -> dict:
    if gender not in ["female", "male"]:
        gender = "female"

    books_query = await session.execute(
        select(TrendingBook).where(TrendingBook.gender == gender).order_by(TrendingBook.rank.asc())
    )
    books = books_query.scalars().all()

    if not books:
        await scrape_and_update_trends(session)
        books_query = await session.execute(
            select(TrendingBook).where(TrendingBook.gender == gender).order_by(TrendingBook.rank.asc())
        )
        books = books_query.scalars().all()

    tags_query = await session.execute(
        select(TrendingTag).where(TrendingTag.gender == gender).order_by(TrendingTag.frequency.desc())
    )
    tags = tags_query.scalars().all()

    inspirations_query = await session.execute(
        select(TrendingInspiration).where(TrendingInspiration.gender == gender).order_by(TrendingInspiration.id.asc())
    )
    inspirations = inspirations_query.scalars().all()

    keywords_query = await session.execute(
        select(TrendingHotKeyword).where(TrendingHotKeyword.gender == gender).order_by(TrendingHotKeyword.rank.asc())
    )
    keywords = keywords_query.scalars().all()

    hot_books = [
        {
            "rank": book.rank,
            "title": book.title,
            "pop": f"{book.read_count // 10000}w 人气" if book.read_count >= 10000 else f"{book.read_count} 人气",
            "trend": book.trend,
            "prompt": book.prompt,
        }
        for book in books
    ]
    hot_keywords = [
        {
            "rank": kw.rank,
            "word": kw.word,
            "frequency": kw.frequency,
            "popularity": kw.popularity,
        }
        for kw in keywords
    ]
    hot_tags = [f"# {tag.name}" for tag in tags]
    inspiration_cards = [
        {
            "title": item.title,
            "meta": item.meta,
            "popularity": item.popularity,
            "colorClass": item.color_class,
            "desc": item.desc,
            "prompt": item.prompt,
            "tags": item.tags or [],
        }
        for item in inspirations
    ]

    refresh_state = await session.get(TrendRefreshState, "global")

    return {
        "hot_books": hot_books,
        "hot_keywords": hot_keywords,
        "hot_tags": hot_tags,
        "inspirations": inspiration_cards,
        "meta": _format_meta(refresh_state, gender, hot_books, hot_tags, inspiration_cards),
    }


@router.post("/refresh")
async def refresh_trends(background_tasks: BackgroundTasks) -> dict:
    background_tasks.add_task(run_trends_refresh)
    return {"ok": True, "message": "趋势刷新任务已提交", "mode": "background"}
