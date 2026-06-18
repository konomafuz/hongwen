# -*- coding: utf-8 -*-
import httpx
from typing import Optional
from app.config import settings

SYSTEM_PROMPTS = {
    "setting": "你是一位资深网文编辑，帮助作者构建完整的故事核心设定。请生成世界观、人物设定、关系、冲突体系与可持续写作钩子。",
    "tag": "你是一位网文市场分析师，擅长为小说提炼热门标签、简介、卖点和推荐语。",
    "volume": "你是一位网文结构师，擅长规划小说分卷结构和剧情走向。请生成 3-5 卷分卷大纲。",
    "chapter": "你是一位网文细纲专家，擅长为章节生成明确目标、冲突、转折、钩子和结尾悬念。",
    "draft": "你是一位成熟网文作者，擅长根据设定和细纲创作自然、有节奏、具备情绪推进的章节正文。",
    "review": "你是一位网文审稿编辑，请检查设定一致性、节奏、AI 味、人物动机、爽点/情绪点和可执行修改建议。",
    "polish": "你是一位网文文字编辑，请在不破坏原意的前提下润色表达，增强画面感、节奏和人物声口。",
    "continue": "你是一位小说协作 Agent，请根据上下文继续推进当前写作任务，保持设定、文风和读者受众一致。",
}


def _get_provider_config():
    provider = settings.AI_PROVIDER
    if provider == "deepseek":
        return {
            "api_key": settings.DEEPSEEK_API_KEY,
            "api_base": settings.DEEPSEEK_API_BASE,
            "model": settings.DEEPSEEK_MODEL,
        }
    if provider == "volcengine":
        return {
            "api_key": settings.VOLCENGINE_API_KEY,
            "api_base": settings.VOLCENGINE_API_BASE,
            "model": settings.VOLCENGINE_MODEL,
        }
    if provider == "openai":
        return {
            "api_key": settings.OPENAI_API_KEY,
            "api_base": settings.OPENAI_API_BASE or "https://api.openai.com",
            "model": settings.OPENAI_MODEL,
        }
    return {
        "api_key": settings.OPENAI_API_KEY,
        "api_base": settings.OPENAI_API_BASE,
        "model": settings.OPENAI_MODEL,
    }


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
    messages = build_messages(prompt, context, mode, style)

    api_key = cfg["api_key"]
    if not api_key:
        raise ValueError(f"AI_PROVIDER={settings.AI_PROVIDER} 但未配置对应 API Key。请检查 .env。")

    api_base = cfg["api_base"]
    model = cfg["model"]

    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(
            f"{api_base}/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={
                "model": model,
                "messages": messages,
                "temperature": temperature,
                "max_tokens": max_tokens,
            },
        )
        response.raise_for_status()
        data = response.json()

    content = data["choices"][0]["message"]["content"]
    usage = data.get("usage")
    return content, usage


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
