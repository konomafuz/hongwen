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
        return []

    lowered = (query or "").lower().strip()
    if not lowered:
        return []

    for fname in os.listdir(kb_dir):
        if not fname.endswith((".md", ".txt", ".json")):
            continue
        fpath = os.path.join(kb_dir, fname)
        try:
            with open(fpath, "r", encoding="utf-8") as f:
                content = f.read()
        except Exception:
            continue
        if lowered in content.lower() or lowered in fname.lower():
            results.append({
                "filename": fname,
                "content": content[:1000] + ("..." if len(content) > 1000 else ""),
                "match_type": "keyword",
            })
        if len(results) >= limit:
            break
    return results
