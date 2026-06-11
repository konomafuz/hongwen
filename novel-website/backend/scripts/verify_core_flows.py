# -*- coding: utf-8 -*-
import asyncio
import os
from pathlib import Path
import sys

os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///./verify_flows.db")
os.environ.setdefault("SECRET_KEY", "verify-secret")
os.environ.setdefault("ENABLE_DEV_LOGIN", "true")
os.environ.setdefault("DISABLE_TRENDS_SCHEDULER", "1")

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from fastapi.testclient import TestClient  # noqa: E402

from app.database import init_db  # noqa: E402
from app.main import app  # noqa: E402


def main() -> None:
    db_path = Path("verify_flows.db")
    if db_path.exists():
        db_path.unlink()

    asyncio.run(init_db())

    with TestClient(app) as client:
        print("1) 冷启动趋势接口")
        trends = client.get("/api/trends?gender=female")
        trends.raise_for_status()
        trend_payload = trends.json()
        assert "hot_books" in trend_payload
        assert trend_payload["meta"]["data_source"] in {"live", "insufficient", "unknown"}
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

        print("3) 项目软删 / 还原 / 硬删")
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

        print("4) 订阅升级")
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

        print("5) 手动刷新趋势")
        refresh = client.post("/api/trends/refresh")
        refresh.raise_for_status()
        refreshed = client.get("/api/trends?gender=male")
        refreshed.raise_for_status()
        refreshed_payload = refreshed.json()
        assert "hot_books" in refreshed_payload
        assert refreshed_payload["meta"]["data_source"] in {"live", "insufficient", "unknown"}
        print("   - books:", refreshed_payload["meta"]["counts"]["books"])
        print("   - source:", refreshed_payload["meta"]["data_source"])

    print("\n所有核心流程验证通过。")


if __name__ == "__main__":
    main()
