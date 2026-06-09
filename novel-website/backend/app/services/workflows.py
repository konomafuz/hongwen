# -*- coding: utf-8 -*-
from __future__ import annotations

from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import WorkflowDefinition, WorkflowStep


OFFICIAL_STEPS: list[dict[str, Any]] = [
    {
        "step_key": "core_settings",
        "title": "核心设定",
        "requires_confirmation": True,
        "selection_mode": "multi_choice",
        "candidate_count": 3,
        "artifact_kind": "core_settings",
    },
    {
        "step_key": "tags_synopsis",
        "title": "标签与简介",
        "requires_confirmation": True,
        "selection_mode": "multi_choice",
        "candidate_count": 3,
        "artifact_kind": "tags_synopsis",
    },
    {
        "step_key": "volume_outline",
        "title": "分卷大纲",
        "requires_confirmation": True,
        "selection_mode": "multi_choice",
        "candidate_count": 3,
        "artifact_kind": "volume_outline",
    },
    {
        "step_key": "chapter_outline",
        "title": "章节细纲",
        "requires_confirmation": True,
        "selection_mode": "single",
        "candidate_count": 1,
        "artifact_kind": "chapter_outline",
    },
    {
        "step_key": "draft",
        "title": "正文初稿",
        "requires_confirmation": False,
        "selection_mode": "single",
        "candidate_count": 1,
        "artifact_kind": "draft",
    },
    {
        "step_key": "review",
        "title": "自审报告",
        "requires_confirmation": False,
        "selection_mode": "single",
        "candidate_count": 1,
        "artifact_kind": "review_report",
    },
    {
        "step_key": "final",
        "title": "精修定稿",
        "requires_confirmation": True,
        "selection_mode": "single",
        "candidate_count": 1,
        "artifact_kind": "chapter_final",
    },
]

OFFICIAL_NOVEL_WORKFLOW = {
    "id": "official_novel_v1",
    "name": "官方小说协作流程",
    "version": "1.1.0",
    "description": "默认自由对话，在关键方向节点提供三选一候选卡。",
    "content_type": "novel",
    "is_official": True,
    "steps": OFFICIAL_STEPS,
}

STEP_CONFIG = {step["step_key"]: step for step in OFFICIAL_STEPS}
STEP_ARTIFACT_KIND = {step["step_key"]: step["artifact_kind"] for step in OFFICIAL_STEPS}
CONFIRMATION_STEPS = {step["step_key"] for step in OFFICIAL_STEPS if step["requires_confirmation"]}
DIRECTION_STEPS = {step["step_key"] for step in OFFICIAL_STEPS if step["selection_mode"] == "multi_choice"}


async def seed_official_workflows(session: AsyncSession) -> None:
    workflow_id = OFFICIAL_NOVEL_WORKFLOW["id"]
    existing = await session.get(WorkflowDefinition, workflow_id)
    definition = {"steps": OFFICIAL_STEPS}
    if not existing:
        session.add(
            WorkflowDefinition(
                id=workflow_id,
                name=OFFICIAL_NOVEL_WORKFLOW["name"],
                version=OFFICIAL_NOVEL_WORKFLOW["version"],
                description=OFFICIAL_NOVEL_WORKFLOW["description"],
                content_type=OFFICIAL_NOVEL_WORKFLOW["content_type"],
                is_official=True,
                definition=definition,
            )
        )
    else:
        existing.definition = definition
        existing.name = OFFICIAL_NOVEL_WORKFLOW["name"]
        existing.version = OFFICIAL_NOVEL_WORKFLOW["version"]
        existing.description = OFFICIAL_NOVEL_WORKFLOW["description"]
        existing.content_type = OFFICIAL_NOVEL_WORKFLOW["content_type"]

    await session.flush()

    for idx, step_cfg in enumerate(OFFICIAL_STEPS):
        key = step_cfg["step_key"]
        result = await session.execute(
            select(WorkflowStep).where(WorkflowStep.workflow_id == workflow_id, WorkflowStep.step_key == key)
        )
        step = result.scalar_one_or_none()
        output_schema = {
            "type": "markdown",
            "selection_mode": step_cfg["selection_mode"],
            "candidate_count": step_cfg["candidate_count"],
        }
        if not step:
            session.add(
                WorkflowStep(
                    workflow_id=workflow_id,
                    step_key=key,
                    title=step_cfg["title"],
                    position=idx + 1,
                    requires_confirmation=step_cfg["requires_confirmation"],
                    output_schema=output_schema,
                    prompt_template=f"完成小说工作流步骤：{step_cfg['title']}",
                )
            )
        else:
            step.title = step_cfg["title"]
            step.position = idx + 1
            step.requires_confirmation = step_cfg["requires_confirmation"]
            step.output_schema = output_schema
    await session.commit()


def get_step_config(step_key: str) -> dict[str, Any]:
    return STEP_CONFIG.get(step_key, STEP_CONFIG["chapter_outline"])


def choose_next_step(
    existing_confirmed_kinds: set[str],
    existing_generated_kinds: set[str] | None = None,
    requested: str | None = None,
) -> str:
    if requested:
        return requested
    existing_generated_kinds = existing_generated_kinds or set()
    for step in OFFICIAL_STEPS:
        kind = step["artifact_kind"]
        if step["requires_confirmation"]:
            if kind not in existing_confirmed_kinds:
                return step["step_key"]
            continue
        if kind not in existing_generated_kinds:
            return step["step_key"]
    return "chapter_outline"


def build_step_prompt(
    step_key: str,
    instruction: str,
    context: str = "",
    *,
    candidate_label: str | None = None,
    feedback: str | None = None,
) -> str:
    step_cfg = get_step_config(step_key)
    title = step_cfg["title"]
    prompt = [
        f"你是小说协作 Agent，现在执行步骤：{title}。",
        f"用户需求：{instruction}",
    ]
    if context:
        prompt.append(f"项目上下文：\n{context}")
    if feedback:
        prompt.append(f"用户反馈：{feedback}")
    if candidate_label:
        style_hint = {
            "A": "方案 A：偏商业爽感、冲突推进快。",
            "B": "方案 B：偏悬疑张力、结构更完整。",
            "C": "方案 C：偏情感拉扯、人物弧线更强。",
        }.get(candidate_label, "")
        prompt.append(f"请产出候选 {candidate_label}。{style_hint}")
    prompt.append("输出为可直接保存的 Markdown，结构清晰，避免空话。")
    return "\n\n".join(prompt)
