from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_active_user
from app.database import get_db
from app.models.user import User
from app.schemas.ai import AIGenerateRequest, AIGenerateResponse
from app.services.ai_service import generate_with_deepseek
from app.services.usage_limits import consume_generation_quota

router = APIRouter(prefix="/api/ai", tags=["AI"])


def _merge_ai_context(data: AIGenerateRequest) -> str | None:
    parts = []
    if data.book_type:
        parts.append(f"创作类型：{data.book_type}")
    if data.context:
        parts.append(data.context)
    if data.rag_notes:
        rag_lines = []
        for item in data.rag_notes[:5]:
            title = item.get("filename") or item.get("title") or item.get("message") or "RAG 小抄"
            content = item.get("content") or item.get("message") or ""
            rag_lines.append(f"- {title}：{str(content)[:500]}")
        parts.append("RAG 小抄：\n" + "\n".join(rag_lines))
    return "\n\n".join(parts) if parts else None


@router.post("/generate", response_model=AIGenerateResponse)
async def generate_content(
    data: AIGenerateRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    await consume_generation_quota(db, current_user)
    try:
        content, usage = await generate_with_deepseek(
            prompt=data.prompt,
            context=_merge_ai_context(data),
            temperature=data.temperature,
            max_tokens=data.max_tokens,
            style=data.style,
            mode=data.mode,
        )
        return AIGenerateResponse(content=content, usage=usage, fallback=False)
    except Exception:
        return AIGenerateResponse(
            content=f"[内测模拟生成] 当前未配置真实 AI Key，以下仅为流程占位结果。\n\n输入提示词：{data.prompt}",
            finish_reason="stop",
            usage={"prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0},
            fallback=True,
        )


@router.post("/draft", response_model=AIGenerateResponse)
async def draft_chapter(
    data: AIGenerateRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    await consume_generation_quota(db, current_user)
    try:
        content, usage = await generate_with_deepseek(
            prompt=data.prompt,
            context=_merge_ai_context(data),
            temperature=data.temperature or 0.8,
            max_tokens=data.max_tokens or 4096,
            style=data.style or "default",
            mode="draft",
        )
        return AIGenerateResponse(content=content, usage=usage)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"正文生成失败：{str(e)}")


@router.get("/rag")
async def search_rag(
    q: str,
    current_user: User = Depends(get_current_active_user),
):
    from app.services.rag_service import search_rag

    try:
        results = await search_rag(q)
        return {"results": results, "source": "knowledge_base" if results else "empty"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"RAG 小抄检索失败：{str(e)}")
