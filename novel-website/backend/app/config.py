# -*- coding: utf-8 -*-
from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "萤火写作 API"
    VERSION: str = "1.0.0"
    DEBUG: bool = False

    HOST: str = "0.0.0.0"
    PORT: int = 8000

    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    DATABASE_URL: str = "sqlite+aiosqlite:///./novel.db"
    REDIS_URL: str = "redis://localhost:6379/0"

    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    AI_PROVIDER: str = "deepseek"
    DEEPSEEK_API_KEY: Optional[str] = None
    DEEPSEEK_API_BASE: str = "https://api.deepseek.com"
    DEEPSEEK_MODEL: str = "deepseek-chat"

    OPENAI_API_KEY: Optional[str] = None
    OPENAI_API_BASE: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4"

    VOLCENGINE_API_KEY: Optional[str] = None
    VOLCENGINE_API_BASE: str = "https://ark.cn-beijing.volces.com/api/v3"
    VOLCENGINE_MODEL: str = ""

    FREE_PROJECT_LIMIT: int = 1
    FREE_WORD_LIMIT: int = 20000
    FREE_DAILY_CHAPTER_LIMIT: int = 2
    VIP_DAILY_CHAPTER_LIMIT: int = 50
    PREMIUM_DAILY_CHAPTER_LIMIT: int = 200

    FREE_CREDITS_DAILY: int = 5
    VIP_CREDITS_DAILY: int = 50
    PREMIUM_CREDITS_DAILY: int = 200

    LOG_LEVEL: str = "INFO"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()


def get_settings() -> Settings:
    return settings
