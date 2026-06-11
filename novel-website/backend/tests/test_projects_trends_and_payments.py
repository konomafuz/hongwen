import os
from pathlib import Path
from uuid import uuid4

os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///./test_flows.db")
os.environ.setdefault("SECRET_KEY", "test-secret")
os.environ.setdefault("DISABLE_TRENDS_SCHEDULER", "1")
os.environ.setdefault("ENABLE_DEV_LOGIN", "true")

from fastapi.testclient import TestClient  # noqa: E402

from app.services import crawler  # noqa: E402
from app.main import app  # noqa: E402


def make_live_books(gender: str, count: int = 13) -> list[dict]:
    return [
        {
            "book_id": f"{gender}-live-{index}",
            "title": f"Live Book {index}",
            "author": "Live Author",
            "abstract": "Live abstract from rank source.",
            "word_count": 100000 + index,
            "tags": ["live", f"tag-{index % 3}"],
            "category": "Live Category",
            "gender": gender,
            "read_count": 50000 + index,
        }
        for index in range(count)
    ]


def test_trends_cold_start_returns_live_payload(monkeypatch):
    db_path = Path("test_flows.db")
    if db_path.exists():
        db_path.unlink()

    async def fake_fetch_books_for_gender(gender, categories):
        return make_live_books(gender)

    async def fake_generate_inspirations_for_gender(session, books, gender):
        return None

    monkeypatch.setattr(crawler, "fetch_books_for_gender", fake_fetch_books_for_gender)
    monkeypatch.setattr(crawler, "generate_inspirations_for_gender", fake_generate_inspirations_for_gender)

    with TestClient(app) as client:
        response = client.get("/api/trends?gender=female")
        assert response.status_code == 200
        payload = response.json()

        assert payload["hot_books"]
        assert payload["hot_tags"]
        assert payload["meta"]["counts"]["books"] >= 12
        assert payload["meta"]["data_source"] == "live"


def test_projects_delete_restore_and_hard_delete_flow():
    db_path = Path("test_flows.db")
    if db_path.exists():
        db_path.unlink()

    with TestClient(app) as client:
        login = client.post("/api/auth/dev-login")
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        created = client.post("/api/projects", json={"title": "Flow Project", "mode": "guide"}, headers=headers)
        assert created.status_code == 201
        project_id = created.json()["id"]

        soft_delete = client.delete(f"/api/projects/{project_id}", headers=headers)
        assert soft_delete.status_code == 200

        projects = client.get("/api/projects", headers=headers)
        listed = projects.json()
        assert any(project["id"] == project_id and project["status"] == "archived" for project in listed)

        restored = client.post(f"/api/projects/{project_id}/restore", headers=headers)
        assert restored.status_code == 200
        assert restored.json()["status"] == "drafting"

        hard_delete = client.delete(f"/api/projects/{project_id}/hard", headers=headers)
        assert hard_delete.status_code == 200

        final_projects = client.get("/api/projects", headers=headers).json()
        assert all(project["id"] != project_id for project in final_projects)


def test_subscribe_verify_updates_user_role():
    db_path = Path("test_flows.db")
    if db_path.exists():
        db_path.unlink()

    with TestClient(app) as client:
        register = client.post(
            "/api/auth/register",
            json={"email": f"pay-{uuid4().hex}@example.com", "password": "secret123", "nickname": "PayUser"},
        )
        assert register.status_code == 201
        token = register.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        order = client.post("/api/users/subscribe/alipay", json={"role": "premium"}, headers=headers)
        assert order.status_code == 200
        payload = order.json()
        assert payload["amount"] == "89.9"
        assert payload["out_trade_no"]

        verified = client.post(
            "/api/users/subscribe/verify",
            json={"role": "premium", "out_trade_no": payload["out_trade_no"]},
            headers=headers,
        )
        assert verified.status_code == 200
        assert verified.json()["role"] == "premium"

        me = client.get("/api/users/me", headers=headers)
        assert me.status_code == 200
        assert me.json()["role"] == "premium"


def test_trends_report_insufficient_without_fallback_books(monkeypatch):
    db_path = Path("test_flows.db")
    if db_path.exists():
        db_path.unlink()

    async def fake_fetch_books_for_gender(gender, categories):
        return []

    async def fake_generate_inspirations_for_gender(session, books, gender):
        return None

    monkeypatch.setattr(crawler, "fetch_books_for_gender", fake_fetch_books_for_gender)
    monkeypatch.setattr(crawler, "generate_inspirations_for_gender", fake_generate_inspirations_for_gender)

    # Clean existing trending books in case previous tests locked the sqlite connection
    import asyncio
    from app.database import AsyncSessionLocal
    from app.models.trends import TrendingBook
    from sqlalchemy import delete
    async def _clear_trends():
        async with AsyncSessionLocal() as session:
            await session.execute(delete(TrendingBook))
            await session.commit()
    try:
        asyncio.run(_clear_trends())
    except Exception:
        pass

    with TestClient(app) as client:
        response = client.get("/api/trends?gender=male")
        assert response.status_code == 200
        payload = response.json()

        assert payload["hot_books"] == []
        assert payload["hot_tags"] == []
        assert payload["inspirations"] == []
        assert payload["meta"]["counts"]["books"] == 0
        assert payload["meta"]["data_source"] == "insufficient"
        assert "no fallback data was stored" in payload["meta"]["notes"]
