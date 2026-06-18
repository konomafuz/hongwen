# -*- coding: utf-8 -*-
from typing import Optional

import httpx

from app.config import settings

SYSTEM_PROMPTS = {
    "setting": "你是资深网文编辑，帮助作者构建完整的故事核心设定。",
    "tag": "你是网文市场分析师，擅长提炼热门标签、简介、卖点和推荐语。",
    "volume": "你是网文结构师，擅长规划小说分卷结构和剧情走向。",
    "chapter": "你是章节细纲专家，擅长生成清晰的章节目标、冲突、转折和钩子。",
    "draft": "你是成熟网文作者，擅长根据设定和细纲创作自然、有节奏的章节正文。",
    "review": "你是网文审稿编辑，请检查一致性、节奏、AI味、人物动机、爽点和修改建议。",
    "polish": "你是文本编辑，请在不破坏原意的前提下润色表达、节奏和人物声口。",
    "continue": "你是小说协作 Agent，请根据上下文继续推进当前写作任务，保持设定、文风和读者受众一致。",
}


def _get_provider_config():
    provider = settings.AI_PROVIDER
    if provider == "deepseek":
        return {"api_key": settings.DEEPSEEK_API_KEY, "api_base": settings.DEEPSEEK_API_BASE, "model": settings.DEEPSEEK_MODEL}
    if provider == "volcengine":
        return {"api_key": settings.VOLCENGINE_API_KEY, "api_base": settings.VOLCENGINE_API_BASE, "model": settings.VOLCENGINE_MODEL}
    if provider == "openai":
        return {"api_key": settings.OPENAI_API_KEY, "api_base": settings.OPENAI_API_BASE or "https://api.openai.com", "model": settings.OPENAI_MODEL}
    return {"api_key": settings.OPENAI_API_KEY, "api_base": settings.OPENAI_API_BASE, "model": settings.OPENAI_MODEL}


async def generate_with_deepseek(
    prompt: str,
    context: Optional[str] = None,
    temperature: float = 0.8,
    max_tokens: int = 4096,
    style: Optional[str] = None,
    mode: str = "draft",
):
    """AI generation entry. The name is kept for backward compatibility."""
    cfg = _get_provider_config()
    if not cfg["api_key"]:
        raise ValueError(f"AI_PROVIDER={settings.AI_PROVIDER} 但未配置对应 API Key。请检查 .env。")
    messages = build_messages(prompt, context, mode, style)
    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(
            f"{cfg['api_base'].rstrip('/')}/chat/completions",
            headers={"Authorization": f"Bearer {cfg['api_key']}", "Content-Type": "application/json"},
            json={"model": cfg["model"], "messages": messages, "temperature": temperature, "max_tokens": max_tokens},
        )
        response.raise_for_status()
        data = response.json()
    return data["choices"][0]["message"]["content"], data.get("usage")


def build_messages(prompt: str, context: Optional[str], mode: str = "draft", style: Optional[str] = None) -> list:
    system_prompt = SYSTEM_PROMPTS.get(mode, SYSTEM_PROMPTS["draft"])
    if style:
        system_prompt = f"{system_prompt}\n\n本次目标文风：{style}。"
    messages = [{"role": "system", "content": system_prompt}]
    if context:
        messages.append({"role": "user", "content": f"参考上下文：\n{context}\n\n---\n\n{prompt}"})
    else:
        messages.append({"role": "user", "content": prompt})
    return messages
