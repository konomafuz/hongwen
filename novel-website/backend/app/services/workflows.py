# -*- coding: utf-8 -*-
from __future__ import annotations

from pathlib import Path
from typing import Any
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import WorkflowDefinition, WorkflowStep


DEFAULT_WORKFLOW_ID = "official_guided_novel"
LEGACY_WORKFLOW_ID = "official_novel_v1"
SUPPORTED_BOOK_TYPES = ["female_novel", "male_novel", "short_story", "short_drama"]


BASE_STEPS: list[dict[str, Any]] = [
    {
        "step_key": "core_settings",
        "title": "核心设定",
        "artifact_kind": "core_settings",
        "selection_mode": "multi_choice",
        "candidate_count": 3,
        "milestone": True,
        "prompt_template": (
            "请为当前项目生成可落地的核心设定方案。\n"
            "必须包含：一句话卖点、主角/关键关系、核心冲突、爽点或情绪钩子、避坑提醒。\n"
            "如果是候选方案，请让 {candidate_label} 有清晰差异。"
        ),
    },
    {
        "step_key": "tags_synopsis",
        "title": "标签与简介",
        "artifact_kind": "tags_synopsis",
        "selection_mode": "multi_choice",
        "candidate_count": 3,
        "milestone": True,
        "prompt_template": (
            "基于已确认设定生成平台标签、书名备选、短简介、长简介和推荐语。\n"
            "简介要符合目标受众，不要堆砌空泛形容词。"
        ),
    },
    {
        "step_key": "volume_outline",
        "title": "分卷大纲",
        "artifact_kind": "volume_outline",
        "selection_mode": "multi_choice",
        "candidate_count": 3,
        "milestone": True,
        "prompt_template": (
            "生成结构化分卷大纲。每卷包含：卷名、主线目标、关键反转、情绪推进、预计章节数。\n"
            "分卷之间要有明确升级关系，后续能拆成章节大纲。"
        ),
    },
    {
        "step_key": "chapter_outline",
        "title": "章节细纲",
        "artifact_kind": "chapter_outline",
        "selection_mode": "single",
        "candidate_count": 1,
        "milestone": True,
        "prompt_template": (
            "为下一章生成章节细纲。包含：章节目标、开场钩子、关键事件、情绪转折、章尾悬念。"
        ),
    },
    {
        "step_key": "draft",
        "title": "正文初稿",
        "artifact_kind": "draft",
        "selection_mode": "single",
        "candidate_count": 1,
        "milestone": False,
        "prompt_template": (
            "根据章节细纲写正文初稿。保持目标文风和受众偏好，注意节奏、对白、情绪推进。"
        ),
    },
    {
        "step_key": "review",
        "title": "质量审查",
        "artifact_kind": "review_report",
        "selection_mode": "single",
        "candidate_count": 1,
        "milestone": False,
        "prompt_template": (
            "审查当前产物的问题。重点检查：设定一致性、人物动机、节奏拖沓、AI味、文风偏离、平台禁忌。"
            "输出问题清单和可执行修改建议。"
        ),
    },
    {
        "step_key": "final",
        "title": "精修定稿",
        "artifact_kind": "chapter_final",
        "selection_mode": "single",
        "candidate_count": 1,
        "milestone": True,
        "prompt_template": (
            "根据审查意见完成定稿。保留有效情节，修正不连贯处，提升表达质感。"
        ),
    },
]


DEFAULT_SKILLS: list[dict[str, Any]] = [
    {
        "id": DEFAULT_WORKFLOW_ID,
        "name": "官方引导型小说 Skill",
        "version": "1.0.0",
        "description": "关键节点确认，适合大多数作者从设定到正文稳步推进。",
        "intervention_mode": "milestone",
        "source": "official",
    },
    {
        "id": "official_auto_novel",
        "name": "官方全自动小说 Skill",
        "version": "1.0.0",
        "description": "自动推进设定、大纲、正文与审查，最后统一确认定稿。",
        "intervention_mode": "auto",
        "source": "official",
    },
    {
        "id": "official_editorial_novel",
        "name": "官方编辑型小说 Skill",
        "version": "1.0.0",
        "description": "每一步都需要人工确认，适合专业作者精修和强干预。",
        "intervention_mode": "manual",
        "source": "official",
    },
    {
        "id": LEGACY_WORKFLOW_ID,
        "name": "官方引导型小说 Skill（兼容旧项目）",
        "version": "1.0.0",
        "description": "兼容历史项目的默认流程，行为等同官方引导型。",
        "intervention_mode": "milestone",
        "source": "official_legacy",
    },
]


async def seed_official_workflows(session: AsyncSession) -> None:
    for skill in DEFAULT_SKILLS:
        await upsert_workflow(session, skill, BASE_STEPS)
    await session.commit()


async def upsert_workflow(
    session: AsyncSession,
    workflow_data: dict[str, Any],
    steps_data: list[dict[str, Any]],
    *,
    owner_user_id: int | None = None,
) -> WorkflowDefinition:
    workflow_id = workflow_data["id"]
    workflow = await session.get(WorkflowDefinition, workflow_id)
    definition = {"steps": steps_data, "intervention_mode": workflow_data["intervention_mode"]}
    if not workflow:
        workflow = WorkflowDefinition(
            id=workflow_id,
            name=workflow_data["name"],
            version=workflow_data.get("version", "1.0.0"),
            description=workflow_data.get("description"),
            content_type=workflow_data.get("content_type", "novel"),
            is_official=workflow_data.get("is_official", True),
            book_types=workflow_data.get("book_types", SUPPORTED_BOOK_TYPES),
            intervention_mode=workflow_data.get("intervention_mode", "milestone"),
            source=workflow_data.get("source", "official"),
            owner_user_id=owner_user_id,
            definition=definition,
        )
        session.add(workflow)
    else:
        workflow.name = workflow_data["name"]
        workflow.version = workflow_data.get("version", workflow.version)
        workflow.description = workflow_data.get("description")
        workflow.content_type = workflow_data.get("content_type", "novel")
        workflow.is_official = workflow_data.get("is_official", workflow.is_official)
        workflow.book_types = workflow_data.get("book_types", workflow.book_types or SUPPORTED_BOOK_TYPES)
        workflow.intervention_mode = workflow_data.get("intervention_mode", workflow.intervention_mode)
        workflow.source = workflow_data.get("source", workflow.source or "official")
        workflow.definition = definition

    await session.flush()
    for index, step_data in enumerate(steps_data):
        await upsert_step(session, workflow.id, step_data, index + 1, workflow.intervention_mode)
    return workflow


async def upsert_step(
    session: AsyncSession,
    workflow_id: str,
    step_data: dict[str, Any],
    position: int,
    intervention_mode: str,
) -> WorkflowStep:
    result = await session.execute(
        select(WorkflowStep).where(WorkflowStep.workflow_id == workflow_id, WorkflowStep.step_key == step_data["step_key"])
    )
    step = result.scalar_one_or_none()
    requires_confirmation = _confirmation_for_mode(step_data, intervention_mode)
    output_schema = {
        "type": "markdown",
        "selection_mode": step_data.get("selection_mode", "single"),
        "candidate_count": int(step_data.get("candidate_count", 1)),
        "artifact_kind": step_data.get("artifact_kind"),
    }
    if not step:
        step = WorkflowStep(
            workflow_id=workflow_id,
            step_key=step_data["step_key"],
            title=step_data["title"],
            position=position,
            requires_confirmation=requires_confirmation,
            input_schema=step_data.get("required_inputs"),
            output_schema=output_schema,
            prompt_template=step_data.get("prompt_template"),
            artifact_kind=step_data.get("artifact_kind"),
            auto_next=step_data.get("auto_next", True),
        )
        session.add(step)
    else:
        step.title = step_data["title"]
        step.position = position
        step.requires_confirmation = requires_confirmation
        step.input_schema = step_data.get("required_inputs")
        step.output_schema = output_schema
        step.prompt_template = step_data.get("prompt_template")
        step.artifact_kind = step_data.get("artifact_kind")
        step.auto_next = step_data.get("auto_next", True)
    await session.flush()
    return step


async def get_workflow(session: AsyncSession, workflow_id: str | None) -> WorkflowDefinition:
    workflow = await session.get(WorkflowDefinition, workflow_id or DEFAULT_WORKFLOW_ID)
    if not workflow:
        workflow = await session.get(WorkflowDefinition, DEFAULT_WORKFLOW_ID)
    if not workflow:
        await seed_official_workflows(session)
        workflow = await session.get(WorkflowDefinition, DEFAULT_WORKFLOW_ID)
    if not workflow:
        raise RuntimeError("默认写作 Skill 初始化失败")
    return workflow


async def get_step_config(session: AsyncSession, workflow_id: str | None, step_key: str) -> WorkflowStep:
    workflow = await get_workflow(session, workflow_id)
    result = await session.execute(
        select(WorkflowStep).where(WorkflowStep.workflow_id == workflow.id, WorkflowStep.step_key == step_key)
    )
    step = result.scalar_one_or_none()
    if step:
        return step
    result = await session.execute(
        select(WorkflowStep).where(WorkflowStep.workflow_id == workflow.id).order_by(WorkflowStep.position.asc())
    )
    step = result.scalars().first()
    if not step:
        raise RuntimeError("写作 Skill 没有可执行步骤")
    return step


async def choose_next_step(
    session: AsyncSession,
    workflow_id: str | None,
    confirmed_kinds: set[str],
    generated_kinds: set[str] | None = None,
    requested: str | None = None,
) -> WorkflowStep:
    workflow = await get_workflow(session, workflow_id)
    if requested:
        return await get_step_config(session, workflow.id, requested)
    generated_kinds = generated_kinds or set()
    result = await session.execute(
        select(WorkflowStep).where(WorkflowStep.workflow_id == workflow.id).order_by(WorkflowStep.position.asc())
    )
    steps = result.scalars().all()
    for step in steps:
        kind = step.artifact_kind or (step.output_schema or {}).get("artifact_kind") or step.step_key
        if step.requires_confirmation and kind not in confirmed_kinds:
            return step
        if not step.requires_confirmation and kind not in generated_kinds:
            return step
    return steps[-1] if steps else await get_step_config(session, workflow.id, "chapter_outline")


def compose_step_prompt(
    *,
    step: WorkflowStep,
    instruction: str,
    context: str,
    candidate_label: str | None = None,
    feedback: str | None = None,
) -> str:
    template = step.prompt_template or "请完成当前写作步骤：{step_title}"
    values = {
        "step_title": step.title,
        "instruction": instruction,
        "context": context,
        "candidate_label": candidate_label or "",
        "feedback": feedback or "",
    }
    try:
        task_prompt = template.format(**values)
    except KeyError:
        task_prompt = template
    parts = [
        "你是萤火写作的专业写作 Agent。请严格服务于当前项目，不要输出无关解释。",
        f"当前步骤：{step.title}",
        f"用户指令：{instruction}",
        f"步骤模板：\n{task_prompt}",
    ]
    if context:
        parts.append(f"项目上下文：\n{context}")
    if feedback:
        parts.append(f"用户反馈：{feedback}")
    if candidate_label:
        parts.append(f"这是候选方案 {candidate_label}，请让它与其他方案有明确差异。")
    parts.append("请输出可直接保存的 Markdown，结构清楚，避免空话。")
    return "\n\n".join(parts)


async def copy_workflow_for_user(
    session: AsyncSession,
    source_workflow_id: str,
    user_id: int,
    *,
    name: str | None = None,
) -> WorkflowDefinition:
    source = await get_workflow(session, source_workflow_id)
    steps_result = await session.execute(
        select(WorkflowStep).where(WorkflowStep.workflow_id == source.id).order_by(WorkflowStep.position.asc())
    )
    source_steps = steps_result.scalars().all()
    new_id = f"user_{user_id}_{source.id}_{uuid4().hex[:8]}"
    workflow = WorkflowDefinition(
        id=new_id,
        name=name or f"{source.name} 副本",
        version="1.0.0",
        description=source.description,
        content_type=source.content_type,
        is_official=False,
        book_types=source.book_types,
        intervention_mode=source.intervention_mode,
        source="user_copy",
        owner_user_id=user_id,
        definition=source.definition or {},
    )
    session.add(workflow)
    await session.flush()
    for step in source_steps:
        session.add(
            WorkflowStep(
                workflow_id=workflow.id,
                step_key=step.step_key,
                title=step.title,
                position=step.position,
                requires_confirmation=step.requires_confirmation,
                input_schema=step.input_schema,
                output_schema=step.output_schema,
                prompt_template=step.prompt_template,
                artifact_kind=step.artifact_kind,
                auto_next=step.auto_next,
            )
        )
    await session.commit()
    return workflow


async def import_local_skill_templates(session: AsyncSession) -> WorkflowDefinition:
    root = Path(__file__).resolve().parents[4] / ".agents" / "skills"
    mapped_steps = [dict(step) for step in BASE_STEPS]
    template_files = {
        "core_settings": root / "novel-story-foundation" / "references" / "female_novel" / "step02-core-settings.md",
        "tags_synopsis": root / "novel-story-foundation" / "references" / "female_novel" / "step03-tags-synopsis.md",
        "volume_outline": root / "novel-outline-builder" / "references" / "female_novel" / "step04-volume-outline.md",
        "chapter_outline": root / "novel-outline-builder" / "references" / "female_novel" / "step06-chapter-outline.md",
        "draft": root / "novel-draft-writer" / "references" / "step08-write-content.md",
        "review": root / "novel-quality-review" / "references" / "female_novel" / "step09-check-content.md",
    }
    for step in mapped_steps:
        path = template_files.get(step["step_key"])
        if path and path.exists():
            step["prompt_template"] = path.read_text(encoding="utf-8", errors="ignore")[:12000]
    workflow = await upsert_workflow(
        session,
        {
            "id": "local_skill_novel_pipeline",
            "name": "本地 Skill 模板小说流程",
            "version": "1.0.0",
            "description": "从 .agents/skills/novel-* 只读导入的网页端可执行模板。",
            "intervention_mode": "milestone",
            "source": "local_skill",
            "is_official": True,
        },
        mapped_steps,
    )
    await session.commit()
    return workflow


def _confirmation_for_mode(step_data: dict[str, Any], mode: str) -> bool:
    if mode == "auto":
        return step_data["step_key"] == "final"
    if mode == "manual":
        return True
    return bool(step_data.get("milestone"))


def step_to_dict(step: WorkflowStep) -> dict[str, Any]:
    output = step.output_schema or {}
    return {
        "step_key": step.step_key,
        "title": step.title,
        "position": step.position,
        "requires_confirmation": step.requires_confirmation,
        "selection_mode": output.get("selection_mode", "single"),
        "candidate_count": int(output.get("candidate_count", 1)),
        "artifact_kind": step.artifact_kind or output.get("artifact_kind"),
        "prompt_template": step.prompt_template or "",
        "auto_next": step.auto_next,
    }
