# -*- coding: utf-8 -*-
import os
from pathlib import Path
from uuid import uuid4

os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///./test_export.db")
os.environ.setdefault("SECRET_KEY", "test-secret")

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_export_requires_auth():
    db_path = Path("test_export.db")
    if db_path.exists():
        db_path.unlink()

    with TestClient(app) as client:
        resp = client.post("/api/projects/not-exists/export/word", json={"include_outline": False})
        assert resp.status_code == 401


def test_export_word_success_with_optional_outline():
    db_path = Path("test_export.db")
    if db_path.exists():
        db_path.unlink()

    with TestClient(app) as client:
        register = client.post(
            "/api/auth/register",
            json={"email": f"writer-{uuid4().hex}@example.com", "password": "secret123", "nickname": "Writer"},
        )
        assert register.status_code == 201
        token = register.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        project = client.post("/api/projects", json={"title": "导出测试项目", "mode": "guide"}, headers=headers)
        assert project.status_code == 201
        project_id = project.json()["id"]

        chapter = client.post(
            f"/api/projects/{project_id}/chapters",
            json={
                "chapter_number": 1,
                "title": "第一章 开始",
                "outline": "这是大纲内容",
                "content": "这是正文内容",
            },
            headers=headers,
        )
        assert chapter.status_code == 201

        export_plain = client.post(
            f"/api/projects/{project_id}/export/word",
            json={"include_outline": False},
            headers=headers,
        )
        assert export_plain.status_code == 200
        assert (
            export_plain.headers["content-type"]
            == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )
        assert export_plain.content[:2] == b"PK"

        export_outline = client.post(
            f"/api/projects/{project_id}/export/word",
            json={"include_outline": True},
            headers=headers,
        )
        assert export_outline.status_code == 200
        assert export_outline.content[:2] == b"PK"
