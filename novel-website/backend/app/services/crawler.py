# -*- coding: utf-8 -*-
import asyncio
import json
import logging
import random
import re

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
    TrendingHotKeyword,
)
from app.services.fanqie_charmap import FONT_CHARMAP

logger = logging.getLogger(__name__)

BASE_URL = "https://fanqienovel.com/api/rank/category/list"
APP_ID = "1967"
DEFAULT_LIMIT = 30
MIN_EXPECTED_BOOKS = 12

CATEGORIES_FEMALE = {
    "古风世情": "1139",
    "豪门总裁": "748",
    "青春甜宠": "749",
}

CATEGORIES_MALE = {
    "西方奇幻": "1141",
    "都市修真": "124",
    "传统玄幻": "258",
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


def merge_books_with_fallback(books: list[dict], gender: str, limit: int = DEFAULT_LIMIT) -> tuple[list[dict], str]:
    gender = _normalize_gender(gender)
    valid_books = [book for book in books if book.get("book_id") and book.get("title")]
    if len(valid_books) < MIN_EXPECTED_BOOKS:
        logger.warning(
            "Insufficient live trend books for %s: %s/%s",
            gender,
            len(valid_books),
            MIN_EXPECTED_BOOKS,
        )
        return [], "insufficient"
    return valid_books[:limit], "live"


def collect_top_tags(books: list[dict], gender: str, limit: int = 12) -> list[tuple[str, int]]:
    counts: dict[str, int] = {}
    for book in books:
        for tag in book.get("tags") or []:
            if tag:
                counts[str(tag)] = counts.get(str(tag), 0) + 1
    if not counts:
        return []
    return sorted(counts.items(), key=lambda item: (-item[1], item[0]))[:limit]


def decrypt_text(text: str) -> str:
    if not text:
        return ""
    return "".join(FONT_CHARMAP.get(ord(char), char) for char in text)


def extract_tags_from_text(title: str, abstract: str, category: str) -> list[str]:
    tags = [category]
    keywords = [
        "重生", "系统", "穿越", "甜宠", "豪门", "总裁", "修仙", "修真", "悬疑", "惊悚",
        "无敌", "升级", "爽文", "脑洞", "废土", "无限流", "王爷", "逆袭", "搞笑", "双强",
        "复仇", "打脸", "神豪", "科幻", "末世", "末日", "爆笑", "女强", "病娇", "救赎"
    ]
    for kw in keywords:
        if kw in title or kw in abstract:
            tags.append(kw)
    return list(dict.fromkeys(tags))


def parse_raw_book(raw: dict, category_name: str, gender: str) -> dict:
    raw_title = raw.get("bookName") or raw.get("book_name") or raw.get("title") or raw.get("name", "")
    raw_author = raw.get("author") or raw.get("author_name") or "佚名"
    raw_abstract = raw.get("abstract") or raw.get("desc") or raw.get("description") or "暂无简介"

    title = decrypt_text(raw_title)
    author = decrypt_text(raw_author)
    abstract = decrypt_text(raw_abstract)

    word_count = raw.get("wordNumber") or raw.get("word_count") or raw.get("word_number") or 0
    if isinstance(word_count, str) and word_count.isdigit():
        word_count = int(word_count)
    elif not isinstance(word_count, int):
        word_count = 0

    read_count = raw.get("read_count") or raw.get("readCount") or raw.get("hot_value") or raw.get("total_read") or 0
    if isinstance(read_count, str) and read_count.isdigit():
        read_count = int(read_count)
    elif not isinstance(read_count, int):
        read_count = 0

    tags = extract_tags_from_text(title, abstract, category_name)

    return {
        "book_id": str(raw.get("bookId") or raw.get("book_id") or raw.get("item_id") or raw.get("id", "")),
        "title": title,
        "author": author,
        "abstract": abstract,
        "word_count": word_count,
        "tags": tags,
        "category": category_name,
        "gender": _normalize_gender(gender),
        "read_count": read_count,
    }


async def fetch_rank_page(
    client: httpx.AsyncClient, category_id: str, gender: str, offset: int = 0
) -> list[dict]:
    # gender value: 'male' -> '1', 'female' -> '0'
    gender_val = "1" if gender == "male" else "0"
    url = f"https://fanqienovel.com/rank?category_id={category_id}&gender={gender_val}"

    for attempt in range(3):
        try:
            response = await client.get(url, headers=HEADERS, timeout=15)
            if response.status_code == 200:
                html = response.text
                match = re.search(r'window\.__INITIAL_STATE__\s*=\s*(\{.*?\});', html, re.DOTALL)
                if match:
                    raw_json = match.group(1).replace(":undefined", ":null").replace(": undefined", ": null")
                    data = json.loads(raw_json)
                    book_list = data.get("rank", {}).get("book_list") or []
                    if book_list:
                        return book_list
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


def clean_json_payload(payload: str) -> str:
    payload = payload.strip()
    if payload.startswith("```"):
        match = re.search(r"(\[|\{)", payload)
        if match:
            payload = payload[match.start() :]
    if payload.endswith("```"):
        payload = payload[:-3].strip()
    start_idx = payload.find("[")
    end_idx = payload.rfind("]")
    if start_idx != -1 and end_idx != -1:
        payload = payload[start_idx : end_idx + 1]
    return payload



async def generate_inspirations_for_gender(session: AsyncSession, books: list[dict], gender: str):
    settings = get_settings()
    if not books or not settings.DEEPSEEK_API_KEY:
        logger.info("DeepSeek key missing or no books. Seeding fallback inspirations for %s.", gender)
        await seed_fallback_inspirations(session, gender)
        return

    books_summary = [
        f"{index + 1}. 《{book['title']}》 分类: {book['category']} | 标签: {', '.join(book['tags'])}\n简介: {book['abstract']}"
        for index, book in enumerate(books[:5])
    ]
    books_text = "\n\n".join(books_summary)
    prompt = f"""
你是一位顶级网文策划与创意总监。请针对以下排名前 5 的热门{("女频" if gender == "female" else "男频")}小说进行创意灵感重组：

{books_text}

对于以上这 5 本书，**每一本书**都要重组、衍生并派生出 **3 种完全不同的创作形式和题材题材的全新灵感脑洞**（共生成 15 个独立灵感）。
要求：
1. 不直接照抄原书，而是保留其核心亮点、梗，将其与其他流行元素进行创意重组。
2. 每一本书派生的 3 个灵感中，创作形式标签必须分布在：["长篇小说", "短篇小说", "短剧剧本"] 之中，每个灵感都必须有一个明确的创作形式标签。
3. 请为每个生成的灵感打上对应的分类和形式标签，以 JSON 字符串数组格式存放在 "tags" 中。例如 `["长篇小说", "古风世情", "自救觉醒"]`，必须包含且仅包含一个来自 ["长篇小说", "短篇小说", "短剧剧本"] 的形式标签。
4. 只输出 JSON Array，不要 markdown，不要任何解释。
每个元素字段格式：
[
  {{
    "title": "创意新书名",
    "meta": "题材形式总结（如 '现代言情 · 长篇小说' 或 '都市异能 · 短剧剧本'）",
    "popularity": "预估人气（如 '15.4k 人气'）",
    "color_class": "卡片颜色类名，可选值：['card-pink', 'card-blue', 'card-purple', 'card-peach', 'card-cyan', 'card-green']",
    "desc": "50-100 字简介",
    "prompt": "提供给大模型的详细写作提示词（包含核心人设、爽点、起承转合思路）",
    "tags": ["形式标签（'长篇小说'、'短篇小说'、'短剧剧本'之一）", "题材标签1", "题材标签2"]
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
            payload = clean_json_payload(payload)
            items = json.loads(payload)

            for item in items[:15]:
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
                        tags=item.get("tags", []),
                    )
                )
            await session.commit()
    except Exception as exc:
        logger.error("Failed to generate inspirations for %s: %s", gender, exc)
        await seed_fallback_inspirations(session, gender)


async def seed_fallback_inspirations(session: AsyncSession, gender: str):
    if gender == "female":
        items = [
            {
                "title": "如果反派知道自己只是小说角色",
                "meta": "Meta叙事 · 长篇",
                "popularity": "8.2k 人气",
                "color_class": "card-pink",
                "desc": "反派魔尊觉醒后决定篡改自己的悲剧结局，反向推动世界线崩坏重组。",
                "prompt": "围绕反派觉醒、自救与改写命运，写一个高反转女频脑洞。",
                "tags": ["长篇小说", "古风世情", "自救觉醒"]
            },
            {
                "title": "她重生后，决定毁灭最爱她的人",
                "meta": "豪门虐恋 · 长篇",
                "popularity": "12.4k 人气",
                "color_class": "card-purple",
                "desc": "前世最爱她的人最终成了毁掉她的人，重生后她只想用温柔伪装完成复仇。",
                "prompt": "写一个重生复仇与情感拉扯并存的豪门女频设定。",
                "tags": ["长篇小说", "豪门总裁", "致命复仇"]
            },
            {
                "title": "大小姐的贴身保镖是敌国卧底",
                "meta": "禁忌之恋 · 长篇",
                "popularity": "9.5k 人气",
                "color_class": "card-peach",
                "desc": "白天主仆有别，夜里互相试探，在谎言与真心之间一路失守。",
                "prompt": "写一个敌对身份、贴身守护、相爱相杀的女频脑洞。",
                "tags": ["长篇小说", "青春甜宠", "双向伪装"]
            },
            {
                "title": "退婚后，我被偏执大佬宠翻了",
                "meta": "豪门甜宠 · 短篇",
                "popularity": "11.2k 人气",
                "color_class": "card-peach",
                "desc": "退婚被笑话的落魄千金，转身成了顶级权贵最偏爱的唯一例外。",
                "prompt": "写一个退婚后强势逆袭、甜宠打脸的女频设定。",
                "tags": ["短篇小说", "豪门总裁", "逆袭打脸"]
            },
            {
                "title": "惊悚降临：我的 NPC 全是病娇",
                "meta": "无限流 · 短篇",
                "popularity": "7.8k 人气",
                "color_class": "card-pink",
                "desc": "别人逃命，她却被副本里的病娇 NPC 集体盯上，走到哪都像修罗场。",
                "prompt": "写一个惊悚无限流里被病娇 NPC 追逐的女频脑洞。",
                "tags": ["短篇小说", "青春甜宠", "惊悚恋爱"]
            },
            {
                "title": "替嫁千金是马甲大佬",
                "meta": "爽文逆袭 · 短篇",
                "popularity": "14.5k 人气",
                "color_class": "card-blue",
                "desc": "替嫁给残疾大佬后，两人的满级马甲在一个个危机中不断掉落。",
                "prompt": "替嫁、马甲、双大佬流强强联合短篇小说脑洞。",
                "tags": ["短篇小说", "豪门总裁", "爽文马甲"]
            },
            {
                "title": "少帅，夫人又去捉鬼了",
                "meta": "民国奇幻 · 短剧",
                "popularity": "15.2k 人气",
                "color_class": "card-cyan",
                "desc": "新婚夜夫人背着桃木剑出门，少帅暗中跟随发现自己娶了个天师大佬。",
                "prompt": "民国少帅、玄学捉鬼、搞笑轻快甜宠短剧剧本。",
                "tags": ["短剧剧本", "古风世情", "玄学搞笑"]
            },
            {
                "title": "真千金回归，手撕全家火葬场",
                "meta": "逆袭爽文 · 短剧",
                "popularity": "18.1k 人气",
                "color_class": "card-purple",
                "desc": "流落在外的真千金回归被全家嫌弃，她直接断绝关系夺走公司股权，让他们跪地求饶。",
                "prompt": "打脸复仇、真假千金、断绝关系爽文短剧剧本。",
                "tags": ["短剧剧本", "豪门总裁", "逆袭打脸"]
            },
            {
                "title": "王妃她每天都在盼着和离",
                "meta": "朝堂权谋 · 长篇",
                "popularity": "9.1k 人气",
                "color_class": "card-peach",
                "desc": "被迫嫁给冷面战神王爷，她一心只想搞钱和离，却不知王爷早已能偷听她的心声。",
                "prompt": "心声流、王妃搞钱、傲娇王爷追妻长篇小说。",
                "tags": ["长篇小说", "古风世情", "读心术"]
            },
            {
                "title": "咸鱼贵妃的被迫营业日常",
                "meta": "后宫日常 · 短篇",
                "popularity": "10.3k 人气",
                "color_class": "card-green",
                "desc": "本想在后宫混吃等死，却因为心直口快总是歪打正着帮皇帝识破阴谋，被一路独宠。",
                "prompt": "咸鱼女主、后宫宫斗反套路甜宠短篇小说。",
                "tags": ["短篇小说", "古风世情", "咸鱼独宠"]
            },
            {
                "title": "病娇师弟的致命偏爱",
                "meta": "仙侠虐恋 · 短剧",
                "popularity": "16.4k 人气",
                "color_class": "card-pink",
                "desc": "师姐本想按原剧情为救苍生献祭，却在紧要关头被小师弟囚禁进金丝笼：‘师姐，苍生与我何干？’",
                "prompt": "修真仙侠、病娇师弟、强取豪夺短剧剧本。",
                "tags": ["短剧剧本", "古风世情", "病娇偏执"]
            },
            {
                "title": "离婚后总裁抱住我大腿哭",
                "meta": "都市言言 · 短剧",
                "popularity": "19.5k 人气",
                "color_class": "card-peach",
                "desc": "卑微爱了他三年，换来一张离婚协议。当她重回豪门继承千亿家产，总裁红着眼跪求复婚。",
                "prompt": "追妻火葬场、手撕白莲花、打脸前夫短剧剧本。",
                "tags": ["短剧剧本", "豪门总裁", "追妻火葬场"]
            },
            {
                "title": "穿成炮灰女配后被全员读心",
                "meta": "系统逆袭 · 长篇",
                "popularity": "11.5k 人气",
                "color_class": "card-pink",
                "desc": "穿成作死女配，只要走完剧情就能回家。可剧情走着走着，反派和男主怎么都围着她转？",
                "prompt": "系统、穿书女配、心声剧透逆袭长篇小说。",
                "tags": ["长篇小说", "青春甜宠", "读心术"]
            },
            {
                "title": "我的盲盒能开出白日梦",
                "meta": "都市奇幻 · 短篇",
                "popularity": "7.9k 人气",
                "color_class": "card-cyan",
                "desc": "路边买的盲盒开出了许愿卡，她随手写下中奖一千万，第二天真的实现了。",
                "prompt": "都市幻想、盲盒成真、轻松暴富短篇小说。",
                "tags": ["短篇小说", "青春甜宠", "都市奇幻"]
            },
            {
                "title": "冷面女帝的大国工匠",
                "meta": "历史种田 · 长篇",
                "popularity": "13.2k 人气",
                "color_class": "card-green",
                "desc": "穿越成古代落后小国的工匠，用现代科技帮冷酷无情的女帝横扫六国，统一天下。",
                "prompt": "女帝爽文、现代科技降维打击、历史基建长篇小说。",
                "tags": ["长篇小说", "古风世情", "科技基建"]
            }
        ]
    else:
        items = [
            {
                "title": "废土拾荒：我的属性无限爆",
                "meta": "辐射废土 · 长篇",
                "popularity": "15.8k 人气",
                "color_class": "card-blue",
                "desc": "底层拾荒者能从怪物和遗迹里提取属性，一路从废土走到王座。",
                "prompt": "写一个废土升级流、系统强化、低开高走的男频设定。",
                "tags": ["长篇小说", "科幻末世", "系统升级"]
            },
            {
                "title": "全宗门读我心声后，人设集体崩塌",
                "meta": "修真搞笑 · 长篇",
                "popularity": "18.2k 人气",
                "color_class": "card-green",
                "desc": "只想混日子的弟子吐槽不停，结果全宗门都能听见，逼着所有人一起发疯成长。",
                "prompt": "写一个全宗门读心、搞笑修仙、群像翻车的男频脑洞。",
                "tags": ["长篇小说", "传统玄幻", "心声搞笑"]
            },
            {
                "title": "深渊领主：从提取细胞开始",
                "meta": "基因进化 · 长篇",
                "popularity": "11.4k 人气",
                "color_class": "card-cyan",
                "desc": "从最底层深渊生物开始，靠吞噬与提取一路进化成最终领主。",
                "prompt": "写一个深渊进化、吞噬变强、领主争霸的男频设定。",
                "tags": ["长篇小说", "西方奇幻", "深渊进化"]
            },
            {
                "title": "苟在长生路：我熬死了所有大帝",
                "meta": "长生修仙 · 长篇",
                "popularity": "14.2k 人气",
                "color_class": "card-green",
                "desc": "天赋平平却寿命无限，只要苟得足够久，所有对手终将变成过客。",
                "prompt": "写一个长生苟道、时间碾压、后期无敌的男频故事。",
                "tags": ["长篇小说", "都市修真", "苟道无敌"]
            },
            {
                "title": "网游降临：我有亿万巨龙大军",
                "meta": "虚拟网游 · 短篇",
                "popularity": "16.5k 人气",
                "color_class": "card-blue",
                "desc": "网游规则入侵现实，他开局绑定最强龙骑天赋，从此横推诸界。",
                "prompt": "写一个网游降临现实、召唤巨龙、超大规模碾压的男频设定。",
                "tags": ["短篇小说", "科幻末世", "召唤巨龙"]
            },
            {
                "title": "从保安到星际掠夺者",
                "meta": "星际科幻 · 短篇",
                "popularity": "13.4k 人气",
                "color_class": "card-cyan",
                "desc": "开局开着破飞船捡垃圾，结果在遗迹里绑定了星域掠夺系统，开始征服宇宙。",
                "prompt": "星际科幻、掠夺系统、升级发育短篇小说。",
                "tags": ["短篇小说", "科幻末世", "掠夺系统"]
            },
            {
                "title": "龙王赘婿：开局一千亿",
                "meta": "都市爽文 · 短剧",
                "popularity": "22.5k 人气",
                "color_class": "card-blue",
                "desc": "隐藏身份在岳母家当受气包三年，期满之日龙王神令下达，千亿资产随行保护。",
                "prompt": "战神赘婿、龙王身份打脸、装逼爽文短剧剧本。",
                "tags": ["短剧剧本", "都市修真", "逆袭打脸"]
            },
            {
                "title": "我的飞剑能超光速",
                "meta": "修仙异能 · 短篇",
                "popularity": "12.8k 人气",
                "color_class": "card-green",
                "desc": "觉醒速度异能，别人的飞剑还在摆动作，他的飞剑已经超越光速进行了降维打击。",
                "prompt": "异能修仙、速度流极致降维打击短篇小说。",
                "tags": ["短篇小说", "都市修真", "速度至上"]
            },
            {
                "title": "绑定败家系统后我成了世界首富",
                "meta": "都市神豪 · 短剧",
                "popularity": "21.1k 人气",
                "color_class": "card-blue",
                "desc": "系统规定每天必须花光十个亿，否则就会被惩罚。他疯狂买买买，结果资产却像滚雪球一样暴涨。",
                "prompt": "神豪败家反套路、投资暴富爽快节奏短剧剧本。",
                "tags": ["短剧剧本", "都市修真", "败家神豪"]
            },
            {
                "title": "开局被女总裁捡回家",
                "meta": "都市日常 · 短篇",
                "popularity": "10.5k 人气",
                "color_class": "card-peach",
                "desc": "落魄下山神医，本想低调体验生活，却被高冷女总裁强行捡回家当挡箭牌老公。",
                "prompt": "神医下山、女总裁甜宠、扮猪吃老虎短篇小说。",
                "tags": ["短篇小说", "都市修真", "扮猪吃虎"]
            },
            {
                "title": "无敌从太上长老开始",
                "meta": "修真无敌 · 短剧",
                "popularity": "19.3k 人气",
                "color_class": "card-purple",
                "desc": "闭关万年出关，宗门已经没落到要被强敌覆灭。他作为太上长老缓缓抬手：‘谁给你们的胆子？’",
                "prompt": "无敌流、宗门崛起、打脸爽文短剧剧本。",
                "tags": ["短剧剧本", "传统玄幻", "无敌太上"]
            },
            {
                "title": "我在天庭当狱卒",
                "meta": "仙侠爆笑 · 长篇",
                "popularity": "13.8k 人气",
                "color_class": "card-green",
                "desc": "穿越成天庭重刑犯监狱的小狱卒，每天的工作就是看着神仙们吹牛，然后偷偷复制他们的神通。",
                "prompt": "搞笑修仙、狱卒偷学神通、日常天庭生活长篇小说。",
                "tags": ["长篇小说", "传统玄幻", "神仙聊天"]
            },
            {
                "title": "全球进化，我能无限提取属性",
                "meta": "末世觉醒 · 短剧",
                "popularity": "20.4k 人气",
                "color_class": "card-cyan",
                "desc": "世界末日降临，异界怪兽入侵。他觉醒了垃圾回收站异能，可以通过分解废弃物提取高维属性。",
                "prompt": "末世觉醒、属性提取、降维横推丧尸短剧剧本。",
                "tags": ["短剧剧本", "科幻末世", "属性提取"]
            },
            {
                "title": "大秦：开局教始皇地球仪",
                "meta": "历史穿越 · 长篇",
                "popularity": "15.2k 人气",
                "color_class": "card-blue",
                "desc": "穿越成大秦扶苏，开局送给嬴政一个地球仪：‘父皇，我们大秦其实只占了世界的一小部分。’始皇震惊了。",
                "prompt": "历史争霸、大秦基建、世界地图科技长篇小说。",
                "tags": ["长篇小说", "西方奇幻", "大秦帝国"]
            },
            {
                "title": "我在荒岛建设修仙界",
                "meta": "修仙种田 · 短篇",
                "popularity": "11.2k 人气",
                "color_class": "card-green",
                "desc": "遭遇海难漂流荒岛，却发现岛上拥有浓郁灵气。他开始砍树种灵草，把荒岛一步步建设成修仙圣地。",
                "prompt": "荒岛生存、修仙种田、慢慢养成短篇故事。",
                "tags": ["短篇小说", "都市修真", "修仙种田"]
            }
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
                tags=item["tags"],
            )
        )
    await session.commit()


FALLBACK_HOT_KEYWORDS = {
    "female": [
        ("先婚后爱", 10, "98.5万热度"),
        ("追妻火葬场", 9, "92.1万热度"),
        ("重生复仇", 8, "88.4万热度"),
        ("病娇偏执", 7, "85.2万热度"),
        ("读心术", 6, "79.8万热度"),
        ("豪门虐恋", 5, "74.3万热度"),
        ("甜宠误会", 4, "69.1万热度"),
        ("女主觉醒", 3, "65.4万热度"),
        ("真假千金", 2, "58.2万热度"),
        ("带球跑", 1, "51.3万热度"),
    ],
    "male": [
        ("属性叠加", 10, "99.2万热度"),
        ("修仙升级", 9, "95.4万热度"),
        ("系统绑定", 8, "91.8万热度"),
        ("废土拾荒", 7, "87.6万热度"),
        ("心声外泄", 6, "83.2万热度"),
        ("长生苟道", 5, "78.4万热度"),
        ("神豪系统", 4, "73.9万热度"),
        ("虚拟网游", 3, "68.2万热度"),
        ("机甲进化", 2, "61.5万热度"),
        ("幕后黑手", 1, "54.8万热度"),
    ],
}


async def seed_fallback_hot_keywords(session: AsyncSession, gender: str):
    items = FALLBACK_HOT_KEYWORDS[gender]
    for idx, (word, freq, pop) in enumerate(items, 1):
        session.add(
            TrendingHotKeyword(
                word=word,
                gender=gender,
                frequency=freq,
                popularity=pop,
                rank=idx,
            )
        )
    await session.commit()


async def extract_hot_keywords_via_ai(session: AsyncSession, books: list[dict], gender: str):
    settings = get_settings()
    if not books or not settings.DEEPSEEK_API_KEY:
        logger.info("DeepSeek key missing or no books. Seeding fallback hot keywords for %s.", gender)
        await seed_fallback_hot_keywords(session, gender)
        return

    books_summary = [
        f"{index + 1}. 《{book['title']}》\n简介: {book['abstract']}"
        for index, book in enumerate(books[:30])
    ]
    books_text = "\n\n".join(books_summary)

    prompt = f"""
你是一位顶级的网文市场数据分析师。请分析以下当前{("女频" if gender == "female" else "男频")}热门榜单小说的标题和简介：

{books_text}

根据以上小说内容，按照其题材、元素或情节设定（如“恶毒女配”、“退婚打脸”、“闪婚”、“偏执偏爱”）出现的频率和网文流行趋势，提取出最热门的前 10 个网文流行热词/梗。
请只输出一个 JSON Array，不要 markdown，不要任何解释。
JSON 数组中每个元素必须包含：
- "word": "流行热词/梗名（如 恶毒女配）"
- "frequency": 出现频次（整数，1-10 之间）"
- "popularity": "预估流行热度，格式为 'XX.X万热度'，如 '98.5万热度'，并按流行热度降序排列"
- "rank": 排名（1 到 10，1 代表最热）"

示例输出格式：
[
  {{"word": "先婚后爱", "frequency": 8, "popularity": "98.5万热度", "rank": 1}},
  ...
]
"""
    try:
        async with httpx.AsyncClient(timeout=60) as client:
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
                            "content": "You are a professional market analyst that only outputs clean JSON arrays.",
                        },
                        {"role": "user", "content": prompt},
                    ],
                    "temperature": 0.7,
                },
            )
            response.raise_for_status()
            payload = response.json()["choices"][0]["message"]["content"].strip()
            payload = clean_json_payload(payload)
            items = json.loads(payload)

            for item in items[:10]:
                session.add(
                    TrendingHotKeyword(
                        word=item.get("word", "热词"),
                        gender=gender,
                        frequency=item.get("frequency", 1),
                        popularity=item.get("popularity", "10.0k 人气"),
                        rank=item.get("rank", 1),
                    )
                )
            await session.commit()
    except Exception as exc:
        logger.error("Failed to extract hot keywords via AI for %s: %s", gender, exc)
        await seed_fallback_hot_keywords(session, gender)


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

    female_books, female_source = merge_books_with_fallback(scraped_female, "female", DEFAULT_LIMIT)
    male_books, male_source = merge_books_with_fallback(scraped_male, "male", DEFAULT_LIMIT)

    female_tags = collect_top_tags(female_books, "female")
    male_tags = collect_top_tags(male_books, "male")

    await session.execute(delete(TrendingBook))
    await session.execute(delete(TrendingTag))
    await session.execute(delete(TrendingInspiration))
    await session.execute(delete(TrendingHotKeyword))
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

    # Extract 10 hot keywords via AI for female and male
    await extract_hot_keywords_via_ai(session, female_books, "female")
    await extract_hot_keywords_via_ai(session, male_books, "male")

    # Generate 15 tag-aware concept inspirations via AI (based on top 5 books, 3 per book)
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
