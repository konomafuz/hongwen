# -*- coding: utf-8 -*-
from __future__ import annotations

import httpx

from app.config import get_settings


def _fallback_content(prompt: str, mode: str = "continue", context: str | None = None) -> str:
    idea = (prompt or "").strip()[:120] or "用户的小说想法"
    context_hint = "我已参考项目上下文。" if (context or "").strip() else "当前无可用上下文。"
    if mode == "review":
        return (
            "## 自审报告\n\n"
            "- 人物动机：主角目标明确，但转折前可以补一段内在挣扎。\n"
            "- 节奏推进：前半段铺垫偏多，建议提前给出一次显性冲突。\n"
            "- 表达方式：减少抽象总结，多使用动作和对话来推动。\n\n"
            "建议下一轮在关键冲突节点增加可视化细节。"
        )
    return (
        f"{context_hint}\n\n"
        f"基于“{idea}”，建议先明确主线冲突、人物关系与阶段性目标，"
        "再进入章节写作，以保证长篇连载的一致性。"
    )


async def generate_text(
    prompt: str,
    *,
    mode: str = "continue",
    context: str | None = None,
    provider: str = "deepseek",
    model: str = "deepseek-chat",
 ) -> tuple[str, bool]:
    settings = get_settings()
    if provider != "deepseek" or not settings.DEEPSEEK_API_KEY:
        return _fallback_content(prompt, mode, context), True

    # 优先采用后端配置的 DEEPSEEK_MODEL，防止前端写死的 model 参数覆盖
    actual_model = settings.DEEPSEEK_MODEL or model

    messages = [
        {
            "role": "system",
            "content": "你是小说协作 Agent，请输出结构化且可直接保存的中文 Markdown 内容。",
        }
    ]
    if context:
        messages.append({"role": "user", "content": f"上下文：\n{context}"})
    messages.append({"role": "user", "content": prompt})

    try:
        async with httpx.AsyncClient(timeout=120) as client:
            response = await client.post(
                f"{settings.DEEPSEEK_API_BASE.rstrip('/')}/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.DEEPSEEK_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={"model": actual_model, "messages": messages, "temperature": 0.8, "max_tokens": 4000},
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"], False
    except Exception:
        return _fallback_content(prompt, mode, context), True
