# -*- coding: utf-8 -*-
import asyncio
import os
from pathlib import Path
import sys

os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///./verify_flows.db")
os.environ.setdefault("SECRET_KEY", "verify-secret")
os.environ.setdefault("ENABLE_DEV_LOGIN", "true")
os.environ.setdefault("DISABLE_TRENDS_SCHEDULER", "1")
os.environ["DEEPSEEK_API_KEY"] = ""
os.environ["OPENAI_API_KEY"] = ""
os.environ["VOLCENGINE_API_KEY"] = ""

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from fastapi.testclient import TestClient  # noqa: E402

from app.database import init_db  # noqa: E402
from app.main import app  # noqa: E402
from app.services import crawler  # noqa: E402


def make_live_books(gender: str, count: int = 13) -> list[dict]:
    return [
        {
            "book_id": f"{gender}-verify-{index}",
            "title": f"Verify Book {index}",
            "author": "Verify Author",
            "abstract": "Stable local trend fixture.",
            "word_count": 100000 + index,
            "tags": ["verify", f"tag-{index % 3}"],
            "category": "Verify Category",
            "gender": gender,
            "read_count": 50000 + index,
        }
        for index in range(count)
    ]


async def fake_fetch_books_for_gender(gender: str, categories: dict[str, str]) -> list[dict]:
    return make_live_books(gender)


async def fake_generate_inspirations_for_gender(session, books: list[dict], gender: str) -> None:
    return None


def main() -> None:
    db_path = Path("verify_flows.db")
    if db_path.exists():
        db_path.unlink()

    crawler.fetch_books_for_gender = fake_fetch_books_for_gender
    crawler.generate_inspirations_for_gender = fake_generate_inspirations_for_gender

    asyncio.run(init_db())

    with TestClient(app) as client:
        print("1) 冷启动趋势接口")
        trends = client.get("/api/trends?gender=female")
        trends.raise_for_status()
        trend_payload = trends.json()
        assert trend_payload["hot_books"]
        assert trend_payload["hot_tags"]
        assert trend_payload["meta"]["counts"]["books"] >= 12
        assert trend_payload["meta"]["data_source"] == "live"
        print("   - books:", trend_payload["meta"]["counts"]["books"])
        print("   - source:", trend_payload["meta"]["data_source"])

        print("2) 登录并创建项目")
        login = client.post("/api/auth/dev-login")
        login.raise_for_status()
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        created = client.post("/api/projects", json={"title": "Verify Project", "mode": "guide"}, headers=headers)
        created.raise_for_status()
        project_id = created.json()["id"]
        print("   - project_id:", project_id)

        print("3) Agent 生成并确认产物")
        chat = client.post(
            "/api/agent/chat",
            json={
                "project_id": project_id,
                "message": "生成一个女频重生复仇小说的核心设定",
            },
            headers=headers,
        )
        chat.raise_for_status()
        chat_payload = chat.json()
        assert chat_payload["run"]["status"] == "awaiting_confirmation"
        assert chat_payload["artifact"]["kind"] == "core_settings"
        artifact_id = chat_payload["artifact"]["id"]

        selected = client.post(
            f"/api/artifacts/{artifact_id}/select",
            json={"candidate_key": "A"},
            headers=headers,
        )
        selected.raise_for_status()
        assert selected.json()["status"] == "confirmed"
        print("   - artifact_id:", artifact_id)

        print("4) 创建章节并写入正文")
        chapter = client.post(
            f"/api/projects/{project_id}/chapters",
            json={
                "chapter_number": 1,
                "title": "第一章 重生归来",
                "outline": "女主重生回到命运转折点，决定先保住自己的底牌。",
            },
            headers=headers,
        )
        chapter.raise_for_status()
        chapter_id = chapter.json()["id"]

        updated = client.put(
            f"/api/projects/{project_id}/chapters/{chapter_id}",
            json={
                "content": "她醒来时，窗外的雨还没有停。这一次，她不会再把自己交给别人的剧本。",
                "status": "completed",
            },
            headers=headers,
        )
        updated.raise_for_status()
        assert updated.json()["word_count"] > 0
        print("   - chapter_id:", chapter_id)

        print("5) 导出 Word")
        export = client.post(
            f"/api/projects/{project_id}/export/word",
            params={"include_outline": True},
            headers=headers,
        )
        export.raise_for_status()
        assert export.content[:2] == b"PK"
        print("   - bytes:", len(export.content))

        print("6) 项目软删 / 还原 / 硬删")
        client.delete(f"/api/projects/{project_id}", headers=headers).raise_for_status()
        after_delete = client.get("/api/projects", headers=headers).json()
        assert any(project["id"] == project_id and project["status"] == "archived" for project in after_delete)

        client.post(f"/api/projects/{project_id}/restore", headers=headers).raise_for_status()
        after_restore = client.get("/api/projects", headers=headers).json()
        assert any(project["id"] == project_id and project["status"] == "drafting" for project in after_restore)

        client.delete(f"/api/projects/{project_id}/hard", headers=headers).raise_for_status()
        after_hard_delete = client.get("/api/projects", headers=headers).json()
        assert all(project["id"] != project_id for project in after_hard_delete)
        print("   - project lifecycle ok")

        print("7) 订阅升级")
        order = client.post("/api/users/subscribe/alipay", json={"role": "premium"}, headers=headers)
        order.raise_for_status()
        order_payload = order.json()
        verify = client.post(
            "/api/users/subscribe/verify",
            json={"role": "premium", "out_trade_no": order_payload["out_trade_no"]},
            headers=headers,
        )
        verify.raise_for_status()
        me = client.get("/api/users/me", headers=headers)
        me.raise_for_status()
        assert me.json()["role"] == "premium"
        print("   - role:", me.json()["role"])

        print("8) 手动刷新趋势")
        refresh = client.post("/api/trends/refresh")
        refresh.raise_for_status()
        refreshed = client.get("/api/trends?gender=male")
        refreshed.raise_for_status()
        refreshed_payload = refreshed.json()
        assert refreshed_payload["hot_books"]
        assert refreshed_payload["meta"]["data_source"] == "live"
        print("   - books:", refreshed_payload["meta"]["counts"]["books"])
        print("   - source:", refreshed_payload["meta"]["data_source"])

    print("\n所有核心流程验证通过。")


if __name__ == "__main__":
    main()
