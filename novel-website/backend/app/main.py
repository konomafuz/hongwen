from contextlib import asynccontextmanager
import asyncio
import logging
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import async_session_factory, engine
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


from fastapi import Request
@app.post("/api/debug-log")
async def debug_log(request: Request):
    data = await request.json()
    logger.error("BROWSER ERROR: %s", data)
    print("====== BROWSER ERROR ======")
    import pprint
    pprint.pprint(data)
    print("==========================")
    return {"status": "received"}


# 挂载前端静态文件 (Vite 编译出的 dist 目录)
frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../dist"))
if os.path.exists(frontend_dir):
    from fastapi.staticfiles import StaticFiles
    from fastapi.responses import FileResponse

    # 挂载打包后的 assets 资源文件夹
    assets_dir = os.path.join(frontend_dir, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    # 静态路由
    @app.get("/", response_class=FileResponse)
    async def read_index():
        return FileResponse(os.path.join(frontend_dir, "index.html"))

    @app.get("/mock-alipay.html", response_class=FileResponse)
    async def read_mock_alipay():
        return FileResponse(os.path.join(frontend_dir, "mock-alipay.html"))

    @app.get("/kongzhitai", response_class=FileResponse)
    async def read_kongzhitai_redirect():
        return FileResponse(os.path.join(frontend_dir, "kongzhitai/index.html"))

    @app.get("/kongzhitai/index.html", response_class=FileResponse)
    async def read_kongzhitai():
        return FileResponse(os.path.join(frontend_dir, "kongzhitai/index.html"))
