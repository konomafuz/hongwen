# -*- coding: utf-8 -*-
from typing import Any
import os


KNOWLEDGE_BASE_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))),
    "knowledge_base",
)


async def search_rag(query: str, limit: int = 5) -> list[dict[str, Any]]:
    """Search the local RAG knowledge base for voice, trope, and style notes."""
    results: list[dict[str, Any]] = []
    kb_dir = KNOWLEDGE_BASE_DIR

    if not os.path.exists(kb_dir):
        return [{"message": "知识库目录不存在，请在项目根目录创建 knowledge_base/ 并放入素材文件。"}]

    lowered = query.lower()
    for fname in os.listdir(kb_dir):
        if not fname.endswith((".md", ".txt", ".json")):
            continue
        fpath = os.path.join(kb_dir, fname)
        try:
            with open(fpath, "r", encoding="utf-8") as f:
                content = f.read()
        except Exception:
            continue
        if lowered in content.lower():
            results.append({
                "filename": fname,
                "content": content[:1000] + ("..." if len(content) > 1000 else ""),
                "match_type": "keyword",
            })
        if len(results) >= limit:
            break

    if not results:
        for fname in list(os.listdir(kb_dir))[:limit]:
            if not fname.endswith((".md", ".txt", ".json")):
                continue
            fpath = os.path.join(kb_dir, fname)
            try:
                with open(fpath, "r", encoding="utf-8") as f:
                    content = f.read()
            except Exception:
                continue
            results.append({
                "filename": fname,
                "content": content[:500] + ("..." if len(content) > 500 else ""),
                "match_type": "sample",
            })

    return results
