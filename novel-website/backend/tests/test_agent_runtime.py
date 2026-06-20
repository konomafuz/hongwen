# -*- coding: utf-8 -*-
import os
from pathlib import Path

os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///./test_agent.db")
os.environ.setdefault("SECRET_KEY", "test-secret")
os.environ.setdefault("ENABLE_DEV_LOGIN", "true")

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_agent_chat_choice_card_select_flow():
    db_path = Path("test_agent.db")
    if db_path.exists():
        db_path.unlink()

    with TestClient(app) as client:
        login = client.post("/api/auth/dev-login")
        assert login.status_code == 200
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        project_resp = client.post("/api/projects", json={"title": "Agent Test Novel", "mode": "guide"}, headers=headers)
        assert project_resp.status_code == 201
        project = project_resp.json()

        workflows = client.get("/api/workflows", headers=headers)
        assert workflows.status_code == 200
        assert workflows.json()[0]["id"] == "official_guided_novel"
        assert workflows.json()[0]["steps"][0]["selection_mode"] == "multi_choice"
        assert workflows.json()[0]["steps"][0]["candidate_count"] == 3

        chat_resp = client.post(
            "/api/agent/chat",
            json={
                "project_id": project["id"],
                "message": "写一个女频重生复仇娱乐圈小说的核心设定",
            },
            headers=headers,
        )
        assert chat_resp.status_code == 200
        chat = chat_resp.json()
        assert chat["run"]["status"] == "awaiting_confirmation"
        assert chat["artifact"]["kind"] == "core_settings"
        assert chat["artifact"]["meta"]["card_type"] == "choice_card"
        assert len(chat["artifact"]["meta"]["candidates"]) == 3

        events = client.get(f"/api/agent/runs/{chat['run']['id']}/events", headers=headers)
        assert events.status_code == 200
        assert "artifact.choice_ready" in events.text

        select_resp = client.post(
            f"/api/artifacts/{chat['artifact']['id']}/select",
            json={"candidate_key": "B"},
            headers=headers,
        )
        assert select_resp.status_code == 200
        selected = select_resp.json()
        assert selected["status"] == "confirmed"
        assert selected["meta"]["selected_candidate"] == "B"
        assert selected["meta"]["auto_next_run_id"]

        settings = client.get(f"/api/projects/{project['id']}/settings", headers=headers)
        assert settings.status_code == 200
        assert "核心设定" in settings.json()["raw_content"]

        approvals = client.get(f"/api/approval-requests?project_id={project['id']}", headers=headers)
        assert approvals.status_code == 200
        assert len(approvals.json()) >= 1


def test_ai_generate_falls_back_without_deepseek_key():
    with TestClient(app) as client:
        login = client.post("/api/auth/dev-login")
        assert login.status_code == 200
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        response = client.post(
            "/api/ai/generate",
            json={"prompt": "继续写这一章", "mode": "continue", "context": "第一章大纲"},
            headers=headers,
        )
        assert response.status_code == 200
        payload = response.json()
        assert payload["content"]
        assert payload["fallback"] is True


def test_reject_triggers_rewrite_run():
    db_path = Path("test_agent.db")
    if db_path.exists():
        db_path.unlink()

    with TestClient(app) as client:
        login = client.post("/api/auth/dev-login")
        assert login.status_code == 200
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        project_resp = client.post("/api/projects", json={"title": "Reject Rewrite Test", "mode": "guide"}, headers=headers)
        assert project_resp.status_code == 201
        project = project_resp.json()

        chat_resp = client.post(
            "/api/agent/chat",
            json={
                "project_id": project["id"],
                "message": "写一个女频重生复仇小说核心设定",
            },
            headers=headers,
        )
        assert chat_resp.status_code == 200
        chat = chat_resp.json()
        artifact_id = chat["artifact"]["id"]

        reject_resp = client.post(
            f"/api/artifacts/{artifact_id}/reject",
            json={"feedback": "请把开篇冲突提前，并增强女主目标感"},
            headers=headers,
        )
        assert reject_resp.status_code == 200
        rejected = reject_resp.json()
        assert rejected["status"] == "rejected"
        assert rejected["meta"]["auto_next_run_id"]

        rerun = client.get(f"/api/agent/runs/{rejected['meta']['auto_next_run_id']}", headers=headers)
        assert rerun.status_code == 200


def test_patch_edit_single_artifact_success():
    db_path = Path("test_agent.db")
    if db_path.exists():
        db_path.unlink()

    with TestClient(app) as client:
        login = client.post("/api/auth/dev-login")
        assert login.status_code == 200
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        project_resp = client.post("/api/projects", json={"title": "Patch Edit Test", "mode": "guide"}, headers=headers)
        assert project_resp.status_code == 201
        project = project_resp.json()

        run_resp = client.post(
            "/api/agent/runs",
            json={
                "project_id": project["id"],
                "step_key": "chapter_outline",
                "input": {"instruction": "生成第一章细纲", "chapter_number": 1},
            },
            headers=headers,
        )
        assert run_resp.status_code == 200
        run = run_resp.json()
        artifact_id = run["output"]["artifact_id"]

        artifact_resp = client.get(f"/api/artifacts/{artifact_id}", headers=headers)
        assert artifact_resp.status_code == 200
        artifact = artifact_resp.json()
        assert artifact["meta"]["selection_mode"] == "single"
        assert artifact["status"] == "pending_confirmation"

        selected = artifact["content"][: min(20, len(artifact["content"]))]
        patch_resp = client.post(
            f"/api/artifacts/{artifact_id}/patch",
            json={
                "selected_text": selected,
                "instruction": "更紧凑，冲突更明确",
                "start_offset": 0,
                "end_offset": len(selected),
            },
            headers=headers,
        )
        assert patch_resp.status_code == 200
        patched = patch_resp.json()
        assert patched["status"] == "pending_confirmation"
        assert patched["meta"]["patch_count"] == 1
        assert patched["meta"]["last_patch_instruction"] == "更紧凑，冲突更明确"
        assert patched["content"] != artifact["content"]

        confirm_resp = client.post(f"/api/artifacts/{artifact_id}/confirm", json={}, headers=headers)
        assert confirm_resp.status_code == 200
        confirmed = confirm_resp.json()
        assert confirmed["status"] == "confirmed"


def test_patch_edit_rejects_invalid_range_or_selection_mode():
    db_path = Path("test_agent.db")
    if db_path.exists():
        db_path.unlink()

    with TestClient(app) as client:
        login = client.post("/api/auth/dev-login")
        assert login.status_code == 200
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        project_resp = client.post("/api/projects", json={"title": "Patch Edit Validate", "mode": "guide"}, headers=headers)
        assert project_resp.status_code == 201
        project = project_resp.json()

        # single artifact for range checks
        single_run_resp = client.post(
            "/api/agent/runs",
            json={
                "project_id": project["id"],
                "step_key": "chapter_outline",
                "input": {"instruction": "生成第一章细纲", "chapter_number": 1},
            },
            headers=headers,
        )
        assert single_run_resp.status_code == 200
        single_artifact_id = single_run_resp.json()["output"]["artifact_id"]
        artifact_resp = client.get(f"/api/artifacts/{single_artifact_id}", headers=headers)
        artifact = artifact_resp.json()
        content = artifact["content"]
        selected = content[: min(12, len(content))]

        bad_range = client.post(
            f"/api/artifacts/{single_artifact_id}/patch",
            json={
                "selected_text": selected,
                "instruction": "改写",
                "start_offset": 5,
                "end_offset": 5,
            },
            headers=headers,
        )
        assert bad_range.status_code == 400

        mismatch = client.post(
            f"/api/artifacts/{single_artifact_id}/patch",
            json={
                "selected_text": "not-matching",
                "instruction": "改写",
                "start_offset": 0,
                "end_offset": len(selected),
            },
            headers=headers,
        )
        assert mismatch.status_code in {400, 409}

        # multi-choice artifact should be rejected
        multi_chat = client.post(
            "/api/agent/chat",
            json={"project_id": project["id"], "message": "生成核心设定"},
            headers=headers,
        )
        assert multi_chat.status_code == 200
        multi_artifact_id = multi_chat.json()["artifact"]["id"]
        multi_patch = client.post(
            f"/api/artifacts/{multi_artifact_id}/patch",
            json={
                "selected_text": "abc",
                "instruction": "改写",
                "start_offset": 0,
                "end_offset": 3,
            },
            headers=headers,
        )
        assert multi_patch.status_code == 400
