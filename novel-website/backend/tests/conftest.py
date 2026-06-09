# -*- coding: utf-8 -*-
import pytest
import asyncio
from app.database import init_db


@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    # 采用同步包裹异步的方式，绕过 pytest 9 无法原生加载 async fixture 的限制
    loop = asyncio.get_event_loop_policy().new_event_loop()
    asyncio.set_event_loop(loop)
    try:
        loop.run_until_complete(init_db())
    finally:
        loop.close()
    yield
