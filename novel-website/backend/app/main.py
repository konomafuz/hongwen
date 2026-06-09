from contextlib import asynccontextmanager
import asyncio
import logging
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import async_session_factory, engine, init_db
from app.api import (
    auth_router, users_router, projects_router,
    settings_router, tags_router, volumes_router,
    chapters_router, ai_router, export_router,
    trends_router, agent_router, artifacts_router,
    workflows_router, approval_requests_router,
)
from app.services.crawler import run_trends_refresh
from app.services.workflows import seed_official_workflows

logger = logging.getLogger(__name__)


async def schedule_trends_crawler():
    await asyncio.sleep(5)
    while True:
        try:
            logger.info("Starting scheduled trends refresh...")
            await run_trends_refresh()
        except Exception as exc:
            logger.error("Scheduled trends refresh failed: %s", exc)
        await asyncio.sleep(43200)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    async with async_session_factory() as session:
        await seed_official_workflows(session)
    trends_task = None
    if os.getenv("DISABLE_TRENDS_SCHEDULER") != "1":
        trends_task = asyncio.create_task(schedule_trends_crawler())
    yield
    # Shutdown
    if trends_task:
        trends_task.cancel()
        try:
            await trends_task
        except asyncio.CancelledError:
            pass
    await engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    lifespan=lifespan,
)

# CORS
origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(projects_router)
app.include_router(settings_router)
app.include_router(tags_router)
app.include_router(volumes_router)
app.include_router(chapters_router)
app.include_router(ai_router)
app.include_router(export_router)
app.include_router(trends_router, prefix="/api")
app.include_router(agent_router, prefix="/api")
app.include_router(artifacts_router, prefix="/api")
app.include_router(workflows_router, prefix="/api")
app.include_router(approval_requests_router, prefix="/api")


@app.get("/api/health")
async def health_check():
    return {"status": "ok", "version": settings.VERSION}
