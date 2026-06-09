# -*- coding: utf-8 -*-
import asyncio
import json
import logging
import random

import httpx
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import AsyncSessionLocal
from app.models.trends import (
    TrendRefreshState,
    TrendingBook,
    TrendingInspiration,
    TrendingTag,
)

logger = logging.getLogger(__name__)

BASE_URL = "https://fanqienovel.com/api/rank/category/list"
APP_ID = "1967"
DEFAULT_LIMIT = 30
MIN_EXPECTED_BOOKS = 12

CATEGORIES_FEMALE = {
    "现代言情": "7",
    "古代言情": "8",
    "幻想言情": "9",
    "青春日常": "11",
}

CATEGORIES_MALE = {
    "都市": "1",
    "玄幻": "2",
    "科幻": "3",
    "历史": "4",
    "仙侠": "5",
    "悬疑": "6",
    "奇幻": "10",
    "游戏": "12",
}

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/125.0.0.0 Safari/537.36"
    ),
    "Accept": "application/json, text/plain, */*",
    "Referer": "https://fanqienovel.com/rank",
}

FALLBACK_BOOK_SEEDS = {
    "female": [
        {
            "title": "闪婚后，偏执大佬每天都在吃醋",
            "author": "一寸舟",
            "abstract": "闪婚后的豪门契约逐渐变成极致偏爱，先婚后爱与追妻修罗场同步升级。",
            "tags": ["甜宠", "闪婚", "豪门"],
            "category": "现代言情",
        },
        {
            "title": "凤回巢：侯门毒妃不好惹",
            "author": "木子岚",
            "abstract": "重生归来先保家族再清旧账，宅斗与情感拉扯并进。",
            "tags": ["重生", "宅斗", "复仇"],
            "category": "古代言情",
        },
        {
            "title": "玫瑰禁区：顾总，别来无恙",
            "author": "晚晚",
            "abstract": "都市虐恋里，带球跑与追妻火葬场轮番上演。",
            "tags": ["虐恋", "追妻火葬场", "豪门"],
            "category": "现代言情",
        },
        {
            "title": "月下观心录",
            "author": "青枝",
            "abstract": "她能听见所有人的秘密心声，却唯独听不清自己的心。",
            "tags": ["读心术", "双强", "治愈"],
            "category": "幻想言情",
        },
        {
            "title": "青梅今天也在反杀剧本",
            "author": "禾久",
            "abstract": "当配角意识觉醒后，她决定手撕天降与原剧情。",
            "tags": ["青梅竹马", "逆袭", "爽文"],
            "category": "青春日常",
        },
    ],
    "male": [
        {
            "title": "废土拾荒：我的属性无限爆",
            "author": "北斗二奎",
            "abstract": "废土底层拾荒者觉醒属性提取系统，低调发育一路封神。",
            "tags": ["废土", "升级流", "系统"],
            "category": "科幻",
        },
        {
            "title": "修仙：我能提取万物属性",
            "author": "凡人流",
            "abstract": "凡人开局，提取万物属性，慢慢走到宗门之巅。",
            "tags": ["修仙", "系统", "升级流"],
            "category": "仙侠",
        },
        {
            "title": "星际佣兵：我的战机无限进化",
            "author": "宇宙风",
            "abstract": "星际战场上，机甲与战机同步进化，热血与谋略并行。",
            "tags": ["机甲", "星战", "系统"],
            "category": "科幻",
        },
        {
            "title": "全宗门读我心声后，人设集体崩塌",
            "author": "鹿鸣",
            "abstract": "咸鱼外门弟子的吐槽被全宗门听见后，修仙世界开始失控。",
            "tags": ["搞笑修仙", "心声", "群像"],
            "category": "玄幻",
        },
        {
            "title": "黑夜缉凶：我在案发现场看未来",
            "author": "无尘",
            "abstract": "悬疑探案加能力推演，主角总能比凶手先看到一步。",
            "tags": ["悬疑", "推理", "异能"],
            "category": "悬疑",
        },
    ],
}

FALLBACK_TAGS = {
    "female": ["病娇", "追妻火葬场", "双强", "重生逆袭", "团宠", "甜宠", "豪门", "先婚后爱", "救赎", "读心术"],
    "male": ["废柴逆袭", "幕后黑手", "赛博朋克", "升级流", "无敌流", "游戏入侵", "长生不老", "系统绑定", "兵王", "机甲"],
}


def _normalize_gender(gender: str) -> str:
    return "male" if gender == "male" else "female"


def _build_fallback_book(seed: dict, gender: str, rank: int) -> dict:
    extra_tag = FALLBACK_TAGS[gender][(rank - 1) % len(FALLBACK_TAGS[gender])]
    title_suffix = f"第{rank}期热度样本"
    base_tags = list(dict.fromkeys([*seed["tags"], extra_tag]))
    return {
        "book_id": f"{gender}-fallback-{rank:02d}",
        "title": f"{seed['title']}·{title_suffix}",
        "author": seed["author"],
        "abstract": seed["abstract"],
        "word_count": 500000 + rank * 12000,
        "tags": base_tags,
        "category": seed["category"],
        "gender": gender,
        "read_count": max(50000, 320000 - rank * 4500),
    }


def build_fallback_books(gender: str, limit: int = DEFAULT_LIMIT) -> list[dict]:
    seeds = FALLBACK_BOOK_SEEDS[gender]
    books: list[dict] = []
    for index in range(limit):
        seed = seeds[index % len(seeds)]
        books.append(_build_fallback_book(seed, gender, index + 1))
    return books


def parse_raw_book(raw: dict, category_name: str, gender: str) -> dict:
    tags: list[str] = []
    tag_field = raw.get("tag") or raw.get("tags") or raw.get("tag_list") or ""
    if isinstance(tag_field, str) and tag_field:
        tags = [tag.strip() for tag in tag_field.split(",") if tag.strip()]
    elif isinstance(tag_field, list):
        for tag in tag_field:
            if isinstance(tag, str):
                stripped = tag.strip()
                if stripped:
                    tags.append(stripped)
            elif isinstance(tag, dict):
                value = (tag.get("tag_name") or tag.get("name") or "").strip()
                if value:
                    tags.append(value)

    word_count = raw.get("word_count") or raw.get("word_number") or 0
    if isinstance(word_count, str) and word_count.isdigit():
        word_count = int(word_count)
    elif not isinstance(word_count, int):
        word_count = 0

    read_count = raw.get("read_count") or raw.get("hot_value") or raw.get("total_read") or 0
    if isinstance(read_count, str) and read_count.isdigit():
        read_count = int(read_count)
    elif not isinstance(read_count, int):
        read_count = 0

    return {
        "book_id": str(raw.get("book_id") or raw.get("item_id") or raw.get("id", "")),
        "title": raw.get("book_name") or raw.get("title") or raw.get("name", ""),
        "author": raw.get("author") or raw.get("author_name") or "佚名",
        "abstract": raw.get("abstract") or raw.get("desc") or raw.get("description") or "暂无简介",
        "word_count": word_count,
        "tags": list(dict.fromkeys(tags)),
        "category": category_name,
        "gender": _normalize_gender(gender),
        "read_count": read_count,
    }


async def fetch_rank_page(
    client: httpx.AsyncClient, category_id: str, gender: str, offset: int = 0
) -> list[dict]:
    params = {
        "app_id": APP_ID,
        "rank_list_type": "3",
        "category_id": category_id,
        "gender": gender,
        "rankMold": "daily",
        "offset": str(offset),
        "limit": str(DEFAULT_LIMIT),
    }

    for attempt in range(3):
        try:
            response = await client.get(BASE_URL, params=params, headers=HEADERS, timeout=15)
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 0 or "data" in data:
                    payload = data.get("data", [])
                    if isinstance(payload, list):
                        return payload
                    if isinstance(payload, dict):
                        return (
                            payload.get("book_list")
                            or payload.get("rank_list")
                            or payload.get("list")
                            or payload.get("data")
                            or []
                        )
            logger.warning("Fetch rank failed for category %s with status %s", category_id, response.status_code)
        except Exception as exc:
            logger.warning("Fetch rank attempt %s failed for %s: %s", attempt + 1, category_id, exc)
        await asyncio.sleep(1.0 + random.uniform(0.1, 0.5))
    return []


async def fetch_books_for_gender(gender: str, categories: dict[str, str]) -> list[dict]:
    books: list[dict] = []
    async with httpx.AsyncClient(timeout=30) as client:
        for category_name, category_id in categories.items():
            raw_books = await fetch_rank_page(client, category_id, gender)
            for raw in raw_books:
                parsed = parse_raw_book(raw, category_name, gender)
                if parsed["book_id"] and parsed["title"]:
                    books.append(parsed)
            await asyncio.sleep(0.2 + random.uniform(0.05, 0.2))
    deduped = list({book["book_id"]: book for book in books}.values())
    deduped.sort(key=lambda item: item.get("read_count", 0), reverse=True)
    return deduped


def merge_books_with_fallback(scraped_books: list[dict], gender: str, limit: int = DEFAULT_LIMIT) -> tuple[list[dict], str]:
    if len(scraped_books) >= limit:
        return scraped_books[:limit], "live"

    fallback_books = build_fallback_books(gender, limit)
    existing_ids = {book["book_id"] for book in scraped_books}
    merged = list(scraped_books)
    for fallback in fallback_books:
        if fallback["book_id"] in existing_ids:
            continue
        merged.append(fallback)
        existing_ids.add(fallback["book_id"])
        if len(merged) >= limit:
            break

    if not scraped_books:
        return merged[:limit], "fallback"
    return merged[:limit], "mixed"


def collect_top_tags(books: list[dict], gender: str, limit: int = 20) -> list[tuple[str, int]]:
    tag_counts: dict[str, int] = {}
    for book in books:
        for tag in book.get("tags", []):
            tag_counts[tag] = tag_counts.get(tag, 0) + 1

    ranked_tags = sorted(tag_counts.items(), key=lambda item: item[1], reverse=True)
    return ranked_tags[:limit]


async def generate_inspirations_for_gender(session: AsyncSession, books: list[dict], gender: str):
    settings = get_settings()
    if not books:
        logger.info("No live books available. Skipping inspirations for %s.", gender)
        return

    if not settings.DEEPSEEK_API_KEY:
        logger.info("DeepSeek key missing. Skipping inspirations for %s.", gender)
        return

    books_summary = [
        (
            f"{index + 1}. 《{book['title']}》 分类: {book['category']} | 标签: {', '.join(book['tags'])}\n"
            f"简介: {book['abstract']}"
        )
        for index, book in enumerate(books[:DEFAULT_LIMIT])
    ]
    books_text = "\n\n".join(books_summary)
    prompt = f"""
你是一位顶级网文策划专家，擅长从近期爆款中抽取题材趋势，并组合成新的高概念脑洞。
以下是当前{("女频" if gender == "female" else "男频")}热门榜单的样本：

{books_text}

请输出 5 个全新的灵感卡片，要求：
1. 不直接照抄榜单书名，要做创意融合。
2. 每个卡片都要有明确卖点和爽点。
3. 只输出 JSON Array，不要 markdown。
字段格式：
[
  {{
    "title": "创意书名",
    "meta": "题材关键词",
    "popularity": "12.5k 人气",
    "color_class": "{'card-pink' if gender == 'female' else 'card-blue'}",
    "desc": "50-100 字简介",
    "prompt": "给大模型的展开提示词"
  }}
]
"""

    try:
        async with httpx.AsyncClient(timeout=120) as client:
            response = await client.post(
                f"{settings.DEEPSEEK_API_BASE.rstrip('/')}/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.DEEPSEEK_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": "deepseek-chat",
                    "messages": [
                        {
                            "role": "system",
                            "content": "You are a professional assistant that only outputs clean JSON arrays.",
                        },
                        {"role": "user", "content": prompt},
                    ],
                    "temperature": 0.8,
                },
            )
            response.raise_for_status()
            payload = response.json()["choices"][0]["message"]["content"].strip()
            if payload.startswith("```"):
                payload = payload.split("\n", 1)[1]
            if payload.endswith("```"):
                payload = payload.rsplit("\n", 1)[0]
            items = json.loads(payload.strip())

            for item in items[:5]:
                session.add(
                    TrendingInspiration(
                        title=item.get("title", "未命名灵感"),
                        meta=item.get("meta", "官方推荐"),
                        popularity=item.get("popularity", "10.0k 人气"),
                        color_class=item.get(
                            "color_class", "card-pink" if gender == "female" else "card-blue"
                        ),
                        desc=item.get("desc", ""),
                        prompt=item.get("prompt", ""),
                        gender=gender,
                    )
                )
            await session.commit()
    except Exception as exc:
        logger.error("Failed to generate inspirations for %s: %s", gender, exc)


async def seed_fallback_inspirations(session: AsyncSession, gender: str):
    if gender == "female":
        items = [
            {
                "title": "如果反派知道自己只是小说角色",
                "meta": "Meta叙事 · 高反转",
                "popularity": "8.2k 人气",
                "color_class": "card-pink",
                "desc": "反派魔尊觉醒后决定篡改自己的悲剧结局，反向推动世界线崩坏重组。",
                "prompt": "围绕反派觉醒、自救与改写命运，写一个高反转女频脑洞。",
            },
            {
                "title": "她重生后，决定毁灭最爱她的人",
                "meta": "豪门虐恋 · 致命复仇",
                "popularity": "12.4k 人气",
                "color_class": "card-purple",
                "desc": "前世最爱她的人最终成了毁掉她的人，重生后她只想用温柔伪装完成复仇。",
                "prompt": "写一个重生复仇与情感拉扯并存的豪门女频设定。",
            },
            {
                "title": "大小姐的贴身保镖是敌国卧底",
                "meta": "禁忌之恋 · 双向伪装",
                "popularity": "9.5k 人气",
                "color_class": "card-peach",
                "desc": "白天主仆有别，夜里互相试探，在谎言与真心之间一路失守。",
                "prompt": "写一个敌对身份、贴身守护、相爱相杀的女频脑洞。",
            },
            {
                "title": "退婚后，我被偏执大佬宠翻了",
                "meta": "豪门甜宠 · 逆袭打脸",
                "popularity": "11.2k 人气",
                "color_class": "card-peach",
                "desc": "退婚被笑话的落魄千金，转身成了顶级权贵最偏爱的唯一例外。",
                "prompt": "写一个退婚后强势逆袭、甜宠打脸的女频设定。",
            },
            {
                "title": "惊悚降临：我的 NPC 全是病娇",
                "meta": "无限流 · 惊悚恋爱",
                "popularity": "7.8k 人气",
                "color_class": "card-pink",
                "desc": "别人逃命，她却被副本里的病娇 NPC 集体盯上，走到哪都像修罗场。",
                "prompt": "写一个惊悚无限流里被病娇 NPC 追逐的女频脑洞。",
            },
        ]
    else:
        items = [
            {
                "title": "废土拾荒：我的属性无限爆",
                "meta": "辐射废土 · 系统拾荒",
                "popularity": "15.8k 人气",
                "color_class": "card-blue",
                "desc": "底层拾荒者能从怪物和遗迹里提取属性，一路从废土走到王座。",
                "prompt": "写一个废土升级流、系统强化、低开高走的男频设定。",
            },
            {
                "title": "全宗门读我心声后，人设集体崩塌",
                "meta": "修真搞笑 · 心声外泄",
                "popularity": "18.2k 人气",
                "color_class": "card-green",
                "desc": "只想混日子的弟子吐槽不停，结果全宗门都能听见，逼着所有人一起发疯成长。",
                "prompt": "写一个全宗门读心、搞笑修仙、群像翻车的男频脑洞。",
            },
            {
                "title": "深渊领主：从提取细胞开始",
                "meta": "基因进化 · 领主争霸",
                "popularity": "11.4k 人气",
                "color_class": "card-cyan",
                "desc": "从最底层深渊生物开始，靠吞噬与提取一路进化成最终领主。",
                "prompt": "写一个深渊进化、吞噬变强、领主争霸的男频设定。",
            },
            {
                "title": "苟在长生路：我熬死了所有大帝",
                "meta": "长生修仙 · 苟道",
                "popularity": "14.2k 人气",
                "color_class": "card-green",
                "desc": "天赋平平却寿命无限，只要苟得足够久，所有对手终将变成过客。",
                "prompt": "写一个长生苟道、时间碾压、后期无敌的男频故事。",
            },
            {
                "title": "网游降临：我有亿万巨龙大军",
                "meta": "虚拟网游 · 召唤神格",
                "popularity": "16.5k 人气",
                "color_class": "card-blue",
                "desc": "网游规则入侵现实，他开局绑定最强龙骑天赋，从此横推诸界。",
                "prompt": "写一个网游降临现实、召唤巨龙、超大规模碾压的男频设定。",
            },
        ]

    for item in items:
        session.add(
            TrendingInspiration(
                title=item["title"],
                meta=item["meta"],
                popularity=item["popularity"],
                color_class=item["color_class"],
                desc=item["desc"],
                prompt=item["prompt"],
                gender=gender,
            )
        )
    await session.commit()


async def _upsert_refresh_state(session: AsyncSession, report: dict) -> None:
    state = await session.get(TrendRefreshState, "global")
    if not state:
        state = TrendRefreshState(id="global")
        session.add(state)

    state.data_source = report["data_source"]
    state.female_data_source = report["female"]["data_source"]
    state.male_data_source = report["male"]["data_source"]
    state.female_book_count = report["female"]["stored_books"]
    state.male_book_count = report["male"]["stored_books"]
    state.female_tag_count = report["female"]["stored_tags"]
    state.male_tag_count = report["male"]["stored_tags"]
    state.female_inspiration_count = report["female"]["stored_inspirations"]
    state.male_inspiration_count = report["male"]["stored_inspirations"]
    state.notes = report["message"]
    await session.commit()


async def scrape_and_update_trends(session: AsyncSession) -> dict:
    logger.info("Starting trends scraping task")

    scraped_female = await fetch_books_for_gender("female", CATEGORIES_FEMALE)
    scraped_male = await fetch_books_for_gender("male", CATEGORIES_MALE)

    female_books = scraped_female[:DEFAULT_LIMIT]
    male_books = scraped_male[:DEFAULT_LIMIT]
    female_source = "live" if len(female_books) >= MIN_EXPECTED_BOOKS else "insufficient"
    male_source = "live" if len(male_books) >= MIN_EXPECTED_BOOKS else "insufficient"

    female_tags = collect_top_tags(female_books, "female")
    male_tags = collect_top_tags(male_books, "male")

    await session.execute(delete(TrendingBook))
    await session.execute(delete(TrendingTag))
    await session.execute(delete(TrendingInspiration))
    await session.commit()

    female_books.sort(key=lambda item: item.get("read_count", 0), reverse=True)
    male_books.sort(key=lambda item: item.get("read_count", 0), reverse=True)

    for index, book in enumerate(female_books[:DEFAULT_LIMIT], start=1):
        session.add(
            TrendingBook(
                book_id=book["book_id"],
                title=book["title"],
                author=book["author"],
                abstract=book["abstract"],
                word_count=book["word_count"],
                tags=book["tags"],
                category=book["category"],
                gender="female",
                read_count=book["read_count"],
                rank=index,
                trend=random.choice(["up", "up", "neutral", "down"]) if index > 1 else "up",
                prompt=(
                    f"以《{book['title']}》为灵感启发，仿写一篇女频网文。"
                    f"核心元素：{', '.join(book['tags'])}，题材类型：{book['category']}。"
                ),
            )
        )

    for index, book in enumerate(male_books[:DEFAULT_LIMIT], start=1):
        session.add(
            TrendingBook(
                book_id=book["book_id"],
                title=book["title"],
                author=book["author"],
                abstract=book["abstract"],
                word_count=book["word_count"],
                tags=book["tags"],
                category=book["category"],
                gender="male",
                read_count=book["read_count"],
                rank=index,
                trend=random.choice(["up", "up", "neutral", "down"]) if index > 1 else "up",
                prompt=(
                    f"以《{book['title']}》为灵感启发，仿写一篇男频网文。"
                    f"核心元素：{', '.join(book['tags'])}，题材类型：{book['category']}。"
                ),
            )
        )

    for tag, frequency in female_tags:
        session.add(TrendingTag(name=tag, gender="female", frequency=frequency))
    for tag, frequency in male_tags:
        session.add(TrendingTag(name=tag, gender="male", frequency=frequency))
    await session.commit()

    await generate_inspirations_for_gender(session, female_books[:DEFAULT_LIMIT], "female")
    await generate_inspirations_for_gender(session, male_books[:DEFAULT_LIMIT], "male")

    female_inspirations = await session.execute(
        select(TrendingInspiration).where(TrendingInspiration.gender == "female")
    )
    male_inspirations = await session.execute(
        select(TrendingInspiration).where(TrendingInspiration.gender == "male")
    )

    report = {
        "data_source": "live" if female_source == "live" and male_source == "live" else "insufficient",
        "female": {
            "scraped_books": len(scraped_female),
            "stored_books": len(female_books[:DEFAULT_LIMIT]),
            "stored_tags": len(female_tags),
            "stored_inspirations": len(female_inspirations.scalars().all()),
            "data_source": female_source,
        },
        "male": {
            "scraped_books": len(scraped_male),
            "stored_books": len(male_books[:DEFAULT_LIMIT]),
            "stored_tags": len(male_tags),
            "stored_inspirations": len(male_inspirations.scalars().all()),
            "data_source": male_source,
        },
    }
    report["healthy"] = (
        report["female"]["stored_books"] >= MIN_EXPECTED_BOOKS
        and report["male"]["stored_books"] >= MIN_EXPECTED_BOOKS
    )
    report["message"] = (
        "trends refreshed successfully"
        if report["data_source"] == "live"
        else "trends refreshed with insufficient live data; no fallback data was stored"
    )

    await _upsert_refresh_state(session, report)
    logger.info("Trends scraping completed: %s", report)
    return report


async def run_trends_refresh() -> dict:
    async with AsyncSessionLocal() as session:
        return await scrape_and_update_trends(session)
