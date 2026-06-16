# -*- coding: utf-8 -*-
import asyncio
import os
from pathlib import Path

import pytest

os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///./test_suite.db")
os.environ.setdefault("SECRET_KEY", "test-secret")
os.environ.setdefault("DISABLE_TRENDS_SCHEDULER", "1")
os.environ.setdefault("ENABLE_DEV_LOGIN", "true")

from app.database import init_db  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    db_path = Path("test_suite.db")
    if db_path.exists():
        db_path.unlink()

    loop = asyncio.get_event_loop_policy().new_event_loop()
    asyncio.set_event_loop(loop)
    try:
        loop.run_until_complete(init_db())
    finally:
        loop.close()
    yield
