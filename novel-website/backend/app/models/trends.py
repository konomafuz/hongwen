import uuid
from datetime import datetime

from sqlalchemy import DateTime, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


def new_id() -> str:
    return str(uuid.uuid4())


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )


class TrendingBook(Base, TimestampMixin):
    __tablename__ = "trending_books"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    book_id: Mapped[str] = mapped_column(String(60), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    author: Mapped[str | None] = mapped_column(String(120), nullable=True)
    abstract: Mapped[str | None] = mapped_column(Text, nullable=True)
    word_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    tags: Mapped[list | None] = mapped_column(JSON, nullable=True)
    category: Mapped[str | None] = mapped_column(String(120), nullable=True)
    gender: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    read_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    rank: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    trend: Mapped[str] = mapped_column(String(20), default="neutral", nullable=False)
    prompt: Mapped[str | None] = mapped_column(Text, nullable=True)


class TrendingTag(Base, TimestampMixin):
    __tablename__ = "trending_tags"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    name: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    gender: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    frequency: Mapped[int] = mapped_column(Integer, default=1, nullable=False)


class TrendingInspiration(Base, TimestampMixin):
    __tablename__ = "trending_inspirations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    meta: Mapped[str | None] = mapped_column(String(255), nullable=True)
    popularity: Mapped[str | None] = mapped_column(String(60), nullable=True)
    color_class: Mapped[str | None] = mapped_column(String(40), nullable=True)
    desc: Mapped[str | None] = mapped_column(Text, nullable=True)
    prompt: Mapped[str | None] = mapped_column(Text, nullable=True)
    gender: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    tags: Mapped[list | None] = mapped_column(JSON, nullable=True)


class TrendingHotKeyword(Base, TimestampMixin):
    __tablename__ = "trending_hot_keywords"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    word: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    gender: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    frequency: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    popularity: Mapped[str | None] = mapped_column(String(60), nullable=True)
    rank: Mapped[int] = mapped_column(Integer, default=0, nullable=False)


class TrendRefreshState(Base, TimestampMixin):
    __tablename__ = "trend_refresh_state"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default="global")
    data_source: Mapped[str] = mapped_column(String(20), default="unknown", nullable=False)
    female_data_source: Mapped[str] = mapped_column(String(20), default="unknown", nullable=False)
    male_data_source: Mapped[str] = mapped_column(String(20), default="unknown", nullable=False)
    female_book_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    male_book_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    female_tag_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    male_tag_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    female_inspiration_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    male_inspiration_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
