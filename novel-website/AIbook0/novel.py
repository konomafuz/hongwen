# -*- coding: utf-8 -*-
"""
红文织梦 CLI — 番茄小说女频全自动网文创作管线
沉浸式终端交互程序，基于 DeepSeek 大模型驱动创作。
"""

import os
import re
import sys
import glob
import json
import subprocess
import time
import random

# ----------------- 依赖检测与安装 -----------------
def check_dependencies():
    # 检查 rich 库
    try:
        import rich
    except ImportError:
        print("未找到终端排版库 'rich'，正在自动安装...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "rich"])
            print("rich 库安装成功！\n")
        except Exception as e:
            print(f"安装 rich 失败，请手动运行 'pip install rich' 后重试。错误: {e}")
            sys.exit(1)

    # 检查 python-docx 库
    try:
        import docx
    except ImportError:
        print("未找到 word 文档处理库 'python-docx'，正在自动安装...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "python-docx"])
            print("python-docx 库安装成功！\n")
        except Exception as e:
            print(f"安装 python-docx 失败，请手动运行 'pip install python-docx' 后重试。错误: {e}")
            sys.exit(1)

    # 检查 requests 库
    try:
        import requests
    except ImportError:
        print("未找到网络请求库 'requests'，正在自动安装...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "requests"])
            print("requests 库安装成功！\n")
        except Exception as e:
            print(f"安装 requests 失败，请手动运行 'pip install requests' 后重试。错误: {e}")
            sys.exit(1)

check_dependencies()

# ----------------- 导入 Rich 组件 -----------------
from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from rich.prompt import Prompt, Confirm
from rich.progress import Progress, SpinnerColumn, TextColumn, BarColumn, TaskProgressColumn
from rich.markdown import Markdown
from rich.text import Text
from rich.box import ROUNDED, HEAVY, DOUBLE, SIMPLE_HEAVY
from rich.columns import Columns
from rich.align import Align
from rich.rule import Rule
import requests

# Windows 终端 UTF-8 兼容：强制标准输出使用 UTF-8 编码
import io
if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

console = Console(force_terminal=True)

# ═══════════════════════════════════════════════════════════════
#  红文织梦 — 主题色彩系统
# ═══════════════════════════════════════════════════════════════
# 主色调：绛红 / 琥珀金 / 烟粉 / 墨青
C_BRAND       = "bold #C77A8E"       # 品牌绛红
C_BRAND_DIM   = "#A8687A"            # 暗绛
C_GOLD        = "bold #FFB703"       # 琥珀金
C_GOLD_DIM    = "#FB8500"            # 暗金
C_PINK        = "#F4A3B5"            # 烟粉
C_JADE        = "#2A9D8F"            # 翠玉
C_INK         = "#264653"            # 墨青
C_CREAM       = "#FAF3E0"            # 素绢
C_SILVER      = "dim #A8A8A8"        # 月银
C_SUCCESS     = "bold #06D6A0"       # 翡翠绿
C_ERROR       = "bold #D4728C"       # 胭脂红
C_WARN        = "bold #FFD166"       # 鹅黄
C_STEP        = "bold #8338EC"       # 紫烟

# ═══════════════════════════════════════════════════════════════
#  氛围装饰元素
# ═══════════════════════════════════════════════════════════════
BANNER = r"""
[#C77A8E]
    ██╗  ██╗ ██████╗ ███╗   ██╗ ██████╗ ██╗    ██╗███████╗███╗   ██╗
    ██║  ██║██╔═══██╗████╗  ██║██╔════╝ ██║    ██║██╔════╝████╗  ██║
    ███████║██║   ██║██╔██╗ ██║██║  ███╗██║ █╗ ██║█████╗  ██╔██╗ ██║
    ██╔══██║██║   ██║██║╚██╗██║██║   ██║██║███╗██║██╔══╝  ██║╚██╗██║
    ██║  ██║╚██████╔╝██║ ╚████║╚██████╔╝╚███╔███╔╝███████╗██║ ╚████║
    ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝  ╚══╝╚══╝ ╚══════╝╚═╝  ╚═══╝
[/#C77A8E]
[#FFB703]
       ╔═══╗ ╔╗     ╔═══╗ ╔╗   ╔╗ ╔═══╗ ╔═╗  ╔╗ ╔═══╗
       ╚══╗║ ║║     ║╔═╗║ ║║   ║║ ║╔══╝ ║║╚╗ ║║ ║╔══╝
          ║║ ║║     ║║ ║║ ║║   ║║ ║╚══╗ ║╔╗╚╗║║ ║║╔═╗
          ║║ ║║     ║╚═╝║ ║║   ║║ ║╔══╝ ║║╚╗║║║ ║║╚╗║
       ╔══╝║ ║╚══╗  ║╔═╗║ ║╚═══╝║ ║╚══╗ ║║ ╚═╝║ ║╚═╝║
       ╚═══╝ ╚═══╝  ╚╝ ╚╝ ╚═════╝ ╚═══╝ ╚╝   ╚╝ ╚═══╝
[/#FFB703]"""

DIVIDER_CHARS = "─═━╌┈"

ATMOSPHERE_QUOTES = [
    "笔落惊风雨，诗成泣鬼神。",
    "文章本天成，妙手偶得之。",
    "纸上得来终觉浅，绝知此事要躬行。",
    "删繁就简三秋树，领异标新二月花。",
    "吟安一个字，捻断数茎须。",
    "一字之褒，荣于华衮；一字之贬，严于斧钺。",
    "为人性僻耽佳句，语不惊人死不休。",
    "两句三年得，一吟双泪流。",
    "世事洞明皆学问，人情练达即文章。",
    "好风凭借力，送我上青云。",
    "落霞与孤鹜齐飞，秋水共长天一色。",
    "千淘万漉虽辛苦，吹尽狂沙始到金。",
]

STEP_ICONS = {
    "outline":  "📜",
    "draft":    "✍️",
    "review":   "🔍",
    "rewrite":  "💎",
    "export":   "📦",
    "init":     "🏗️",
    "trend":    "📊",
    "status":   "📋",
    "success":  "✨",
    "error":    "💔",
    "warn":     "⚠️",
    "chapter":  "📖",
    "quill":    "🪶",
}

def print_divider(style="red", char="━"):
    """打印全宽装饰分隔线"""
    width = min(console.width, 80)
    console.print(f"[{style}]{char * width}[/{style}]")

def print_section_header(title, icon="", style=C_BRAND):
    """打印带装饰的段落标题"""
    console.print()
    console.print(Rule(
        f" {icon} {title} ",
        style="#C77A8E",
        characters="═"
    ))
    console.print()

def print_atmosphere_quote():
    """输出一句随机的古风创作名言，增加氛围感"""
    quote = random.choice(ATMOSPHERE_QUOTES)
    console.print(Align.center(
        Text(f"『 {quote} 』", style=f"italic {C_PINK}")
    ))

def print_ok(msg):
    console.print(f"  {STEP_ICONS['success']} [{C_SUCCESS}]{msg}[/{C_SUCCESS}]")

def print_err(msg):
    console.print(f"  {STEP_ICONS['error']} [{C_ERROR}]{msg}[/{C_ERROR}]")

def print_warn(msg):
    console.print(f"  {STEP_ICONS['warn']} [{C_WARN}]{msg}[/{C_WARN}]")

def print_step(step_num, total, msg):
    bar_filled = "█" * step_num
    bar_empty  = "░" * (total - step_num)
    console.print(
        f"  [{C_STEP}][ {bar_filled}{bar_empty} {step_num}/{total} ][/{C_STEP}] "
        f"[white]{msg}[/white]"
    )

# ═══════════════════════════════════════════════════════════════
#  全局路径与状态
# ═══════════════════════════════════════════════════════════════
WORKSPACE_DIR = os.path.dirname(os.path.abspath(__file__))
STATE_FILE = os.path.join(WORKSPACE_DIR, "novel_project.json")
STYLE_CONFIG_FILE = os.path.join(WORKSPACE_DIR, "styles_config.json")
KB_PATH = os.path.join(WORKSPACE_DIR, "knowledge_base", "hot_books_kb.md")
STATS_PATH = os.path.join(WORKSPACE_DIR, "scratch", "statistics_output.txt")
SETTINGS_FILE = os.path.join(WORKSPACE_DIR, "novel_core_settings.md")
SYNOPSIS_FILE = os.path.join(WORKSPACE_DIR, "novel_tags_synopsis.md")
REFERENCES_DIR = os.path.join(WORKSPACE_DIR, ".claude", "skills", "tomato-novel-female", "references")
TOOLS_DIR = os.path.join(WORKSPACE_DIR, ".claude", "skills", "tomato-novel-female", "tools")

STYLE_ANALYSIS_SYSTEM_PROMPT = """你是一位资深的网文风格金牌分析师。你的任务是分析用户提供的参考小说文本片段，并用极其精炼、具象且颗粒感强的语言，提炼出它的文风特征描述。
请严格从以下几个维度提炼：
1. 句式与语言节奏（如：短句为主、叙事紧凑、白描多于修饰等）
2. 词汇与感情色彩（如：市井口语、带冷色调、华丽浓郁等）
3. 氛围与颗粒感细节（如：强调动作微表情、重心理吐槽、强网感幽默等）

注意：
1. 不要输出任何分析过程，只需给出一个 100-200 字以内的纯特征描述段落。
2. 描述必须直指核心，方便写作大模型直接作为 Prompt 融入使用。
3. 必须使用中文输出，直接给出提炼内容即可。"""

def load_style_config():
    default_config = {
        "current_style": "现言甜宠",
        "presets": {
            "古言雅致": "半文半白、用词典雅、意境优美、注重礼仪与环境描写，偏向传统且有文化底蕴的古代言情风格。",
            "现言甜宠": "轻松活泼、日常颗粒感强、甜度超标、注重肢体语言与微表情描写的现代豪门/甜宠风格。",
            "幽默吐槽": "网感极佳、玩梗密集、心理活动活跃、节奏明快爆笑的系统吐槽沙雕爽文风格。",
            "悬疑冷峻": "言简意赅、细节冷峻、侧重心理侧写与氛围营造的女强/悬疑/复仇大女主风格。",
            "热血爽文": "节奏极快、爽点密集、强调情绪张力与即时反馈、反击打脸痛快淋漓的快节奏爽文风格。"
        },
        "custom": {}
    }
    if os.path.exists(STYLE_CONFIG_FILE):
        try:
            with open(STYLE_CONFIG_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print_err(f"加载文风配置文件失败，正在使用默认配置。错误: {e}")
    
    # 自动创建默认配置
    try:
        with open(STYLE_CONFIG_FILE, "w", encoding="utf-8") as f:
            json.dump(default_config, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print_err(f"创建默认文风配置文件失败: {e}")
    return default_config

def save_style_config(config):
    try:
        with open(STYLE_CONFIG_FILE, "w", encoding="utf-8") as f:
            json.dump(config, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print_err(f"保存文风配置文件失败: {e}")

def get_active_style_desc(config):
    active_style = config.get("current_style", "现言甜宠")
    if active_style in config.get("presets", {}):
        return active_style, config["presets"][active_style]
    elif active_style in config.get("custom", {}):
        return active_style, config["custom"][active_style]
    return "现言甜宠", config.get("presets", {}).get("现言甜宠", "")

# ═══════════════════════════════════════════════════════════════
#  DeepSeek API 客户端
# ═══════════════════════════════════════════════════════════════
def call_deepseek(prompt, system_prompt=""):
    api_key = os.environ.get("DEEPSEEK_API_KEY")
    gemini_key = os.environ.get("GEMINI_API_KEY")
    
    if not api_key and gemini_key:
        # 自动回退到 Gemini 2.5 Flash API
        headers = {
            "Content-Type": "application/json"
        }
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={gemini_key}"
        data = {
            "contents": [{
                "parts": [{"text": prompt}]
            }]
        }
        if system_prompt:
            data["system_instruction"] = {
                "parts": [{"text": system_prompt}]
            }
        
        response = None
        for attempt in range(6):
            try:
                response = requests.post(url, headers=headers, json=data, timeout=120)
                if response.status_code == 200:
                    break
                if response.status_code in [429, 503] and attempt < 5:
                    delay = 3 * (attempt + 1) + 2
                    print(f"\n[bold yellow]⚠️ Gemini API 繁忙 ({response.status_code})，等待 {delay}s 后进行第 {attempt+2} 次重试...[/bold yellow]")
                    time.sleep(delay)
                    continue
                raise Exception(f"Gemini API 错误码 {response.status_code}: {response.text}")
            except requests.RequestException as re_err:
                if attempt < 5:
                    delay = 3 * (attempt + 1) + 2
                    print(f"\n[bold yellow]⚠️ Gemini API 请求异常，等待 {delay}s 后进行第 {attempt+2} 次重试... ({re_err})[/bold yellow]")
                    time.sleep(delay)
                    continue
                raise Exception(f"Gemini API 请求失败: {re_err}")
        
        if not response or response.status_code != 200:
            err_msg = response.text if response else "无响应"
            status_code = response.status_code if response else "503"
            raise Exception(f"Gemini API 回退请求错误 ({status_code}): {err_msg}")
        
        res_json = response.json()
        try:
            return res_json["candidates"][0]["content"]["parts"][0]["text"]
        except (KeyError, IndexError) as e:
            raise Exception(f"解析 Gemini API 响应失败: {e}. 响应内容: {res_json}")
            
    if not api_key:
        print_err("未检测到 DEEPSEEK_API_KEY 且无 GEMINI_API_KEY 环境变量！")
        console.print(f"  [{C_WARN}]请在终端设置环境变量，例如:[/{C_WARN}]")
        console.print(f"  [{C_JADE}]Windows Powershell:  $env:DEEPSEEK_API_KEY='your_key_here'[/{C_JADE}]")
        console.print(f"  [{C_JADE}]Windows CMD:         set DEEPSEEK_API_KEY=your_key_here[/{C_JADE}]")
        raise ValueError("Neither DEEPSEEK_API_KEY nor GEMINI_API_KEY is set.")
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    data = {
        "model": "deepseek-chat",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.7,
        "max_tokens": 4000
    }
    
    response = requests.post("https://api.deepseek.com/chat/completions", headers=headers, json=data, timeout=120)
    if response.status_code != 200:
        raise Exception(f"DeepSeek API 错误 ({response.status_code}): {response.text}")
    
    res_json = response.json()
    return res_json["choices"][0]["message"]["content"]

# ═══════════════════════════════════════════════════════════════
#  项目状态管理
# ═══════════════════════════════════════════════════════════════
def load_state():
    if os.path.exists(STATE_FILE):
        try:
            with open(STATE_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print_err(f"加载状态文件失败: {e}")
    
    existing = try_recover_state()
    if existing:
        save_state(existing)
        return existing
        
    return {
        "novel_title": "未命名小说",
        "synopsis": "暂无简介",
        "current_step": 0,
        "settings_created": False,
        "outline_created": False,
        "chapters": {}
    }

def save_state(state):
    try:
        with open(STATE_FILE, "w", encoding="utf-8") as f:
            json.dump(state, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print_err(f"保存状态文件失败: {e}")

def try_recover_state():
    """从根目录下已存在的文件中恢复项目状态"""
    if os.path.exists(SETTINGS_FILE):
        title = "绑定吃瓜系统，我靠剧透爆红了"
        try:
            with open(SETTINGS_FILE, "r", encoding="utf-8") as f:
                first_line = f.readline().strip()
                match = re.search(r"《([^》]+)》", first_line)
                if match:
                    title = match.group(1)
        except Exception:
            pass
        
        chapters = {}
        chapter_files = glob.glob(os.path.join(WORKSPACE_DIR, "chapter_*.md"))
        
        def get_chap_num(filepath):
            basename = os.path.basename(filepath)
            match = re.search(r"chapter_(\d+)", basename)
            return int(match.group(1)) if match else 0
            
        chapter_files.sort(key=get_chap_num)
        for f in chapter_files:
            num = get_chap_num(f)
            if num > 0:
                chap_title = f"第{num}章"
                try:
                    with open(f, "r", encoding="utf-8") as cf:
                        first_l = cf.readline().strip()
                        t_match = re.match(r"^#\s*第\s*(\d+)\s*[章回]\s*[:：\s]*\s*(.*)$", first_l)
                        if t_match:
                            chap_title = t_match.group(2).strip()
                        else:
                            chap_title = first_l.lstrip("#").strip()
                except Exception:
                    pass
                chapters[str(num)] = {
                    "title": chap_title,
                    "file": os.path.basename(f),
                    "status": "completed"
                }
        
        return {
            "novel_title": title,
            "synopsis": "基于已有文件自动还原",
            "current_step": 8,
            "settings_created": True,
            "outline_created": True,
            "chapters": chapters
        }
    return None

# ═══════════════════════════════════════════════════════════════
#  爆款库 Markdown 解析
# ═══════════════════════════════════════════════════════════════
def parse_markdown_kb():
    if not os.path.exists(KB_PATH):
        return []
    
    try:
        with open(KB_PATH, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        print_err(f"读取知识库失败: {e}")
        return []
        
    books = []
    parts = re.split(r'###\s+《', content)
    for part in parts[1:]:
        lines = part.strip().split('\n')
        title_match = re.match(r'([^》]+)》', lines[0])
        if not title_match:
            continue
        title = title_match.group(1)
        
        book = {"title": title, "abstract": ""}
        in_abstract = False
        
        for line in lines[1:]:
            line = line.strip()
            if line.startswith('- **作者**：'):
                book['author'] = line.replace('- **作者**：', '').strip()
            elif line.startswith('- **分类**：'):
                book['category'] = line.replace('- **分类**：', '').strip()
            elif line.startswith('- **标签**：'):
                book['tags'] = line.replace('- **标签**：', '').strip()
            elif line.startswith('- **字数**：'):
                wc = line.replace('- **字数**：', '').replace('字', '').strip()
                book['word_count'] = wc
            elif line.startswith('- **阅读热度**：'):
                book['read_count'] = line.replace('- **阅读热度**：', '').strip()
            elif line.startswith('- **榜单分类**：'):
                book['rank_type'] = line.replace('- **榜单分类**：', '').strip()
            elif line.startswith('- **书籍ID**：'):
                book['book_id'] = line.replace('- **书籍ID**：', '').strip()
            elif line.startswith('- **入库时间**：'):
                book['insert_time'] = line.replace('- **入库时间**：', '').strip()
            elif line.startswith('- **简介**：'):
                in_abstract = True
            elif in_abstract:
                if line.startswith('>') or line.startswith('  >'):
                    abstract_line = re.sub(r'^\s*>\s*', '', line)
                    book['abstract'] += abstract_line + "\n"
                elif line.strip() == '' or line.startswith('---'):
                    in_abstract = False
                else:
                    book['abstract'] += line + "\n"
        book['abstract'] = book['abstract'].strip()
        books.append(book)
    return books

# ═══════════════════════════════════════════════════════════════
#  子命令实现
# ═══════════════════════════════════════════════════════════════

def cmd_help():
    print_section_header("命令速查手册", STEP_ICONS['quill'])

    table = Table(
        box=HEAVY,
        border_style="#C77A8E",
        header_style="bold #FFB703 on #1A1A2E",
        title="[bold #C77A8E]红文织梦[/bold #C77A8E] [#F4A3B5]· 全部可用命令[/#F4A3B5]",
        title_style="bold",
        padding=(0, 2),
        show_lines=True,
    )
    table.add_column("命  令", style="bold #FFB703", width=16, justify="center")
    table.add_column("参  数", style="#F4A3B5", width=12, justify="center")
    table.add_column("功 能 描 述", style="white", min_width=36)
    
    table.add_row(
        "status", "—",
        "📋 显示当前小说的进度状态、字数统计及完成度面板"
    )
    table.add_row(
        "init", "—",
        "🏗️  在工作区初始化小说项目（从零开始或继承现有设定）"
    )
    table.add_row(
        "daily", "—",
        "📅 每日爆款选题管线（自动更新统计、生成趋势报告与推荐方案）"
    )
    table.add_row(
        "detect", "—",
        "🔍 运行设定老梗侦查器，诊断并升级核心设定 (Step 2.5)"
    )
    table.add_row(
        "write", "[N]",
        "✍️  自动写接下来的 N 章（含细纲→初稿→自审→定稿全流程）"
    )
    table.add_row(
        "review", "<章节号>",
        "🔍 单独对某一章运行人设/逻辑自审并显示审查报告"
    )
    table.add_row(
        "trend fetch", "—",
        "🌐 抓取最新番茄爆款书籍数据并分析生成趋势报告"
    )
    table.add_row(
        "trend kb", "—",
        "📚 列出知识库中已存在的所有爆款女频小说"
    )
    table.add_row(
        "trend stats", "—",
        "📊 展示爆款库题材、标签及高频词的统计可视化面板"
    )
    table.add_row(
        "export", "—",
        "📦 按正确顺序合并所有章节并编译导出为排版好的 Word 文档"
    )
    table.add_row(
        "style", "[show/set/learn]",
        "🎨 文风管理（支持 show 列表、set 切换、learn <文件> 仿写）"
    )
    table.add_row(
        "rag", "—",
        "🔍 手动运行 RAG 检索语感小抄进行测试"
    )
    table.add_row(
        "update", "—",
        "🌐 联网更新 RAG 热梗与语感知识库权重"
    )
    table.add_row(
        "help", "—",
        "❓ 显示此帮助信息"
    )
    table.add_row(
        "exit / quit", "—",
        "🚪 安全退出交互式控制台"
    )
    
    console.print(Align.center(table))

def cmd_status(state):
    print_section_header("项目全貌", STEP_ICONS['status'])

    # 构建进度条可视化
    total_steps = 4  # 设定 / 大纲 / 章节 / 导出
    done = sum([
        state['settings_created'],
        state['outline_created'],
        len(state['chapters']) > 0,
        os.path.exists(os.path.join(WORKSPACE_DIR, f"{state['novel_title']}.docx"))
    ])
    pct = int(done / total_steps * 100)
    bar_len = 30
    filled = int(bar_len * done / total_steps)
    bar = f"[#C77A8E]{'█' * filled}[/#C77A8E][#3D3D3D]{'░' * (bar_len - filled)}[/#3D3D3D]"

    settings_badge = f"[{C_SUCCESS}]✔ 已建立[/{C_SUCCESS}]" if state['settings_created'] else f"[{C_ERROR}]✘ 未建立[/{C_ERROR}]"
    outline_badge  = f"[{C_SUCCESS}]✔ 已生成[/{C_SUCCESS}]" if state['outline_created']  else f"[{C_ERROR}]✘ 未生成[/{C_ERROR}]"

    # 统计总字数
    total_words = 0
    for k, ch in state["chapters"].items():
        fpath = os.path.join(WORKSPACE_DIR, ch["file"])
        if os.path.exists(fpath):
            try:
                with open(fpath, "r", encoding="utf-8") as f:
                    total_words += len(f.read())
            except Exception:
                pass

    status_content = (
        f"[bold #C77A8E]📕 书  名[/bold #C77A8E]   [bold white]《{state['novel_title']}》[/bold white]\n"
        f"[bold #C77A8E]📝 简  介[/bold #C77A8E]   [white]{state['synopsis'][:60]}{'...' if len(state['synopsis']) > 60 else ''}[/white]\n"
        f"\n"
        f"[bold #FFB703]⚙  核心设定[/bold #FFB703]  {settings_badge}\n"
        f"[bold #FFB703]📐 大纲状态[/bold #FFB703]  {outline_badge}\n"
        f"[bold #FFB703]📖 已写章节[/bold #FFB703]  [{C_GOLD}]{len(state['chapters'])} 章[/{C_GOLD}]\n"
        f"[bold #FFB703]📊 累计字数[/bold #FFB703]  [{C_GOLD}]{total_words:,} 字[/{C_GOLD}]\n"
        f"\n"
        f"[bold #F4A3B5]完成进度[/bold #F4A3B5]  {bar}  [{C_GOLD}]{pct}%[/{C_GOLD}]"
    )

    console.print(Panel(
        status_content,
        title=f"[bold #FFB703]🪶 红文织梦 · 项目仪表盘[/bold #FFB703]",
        subtitle=f"[{C_SILVER}]Powered by DeepSeek[/{C_SILVER}]",
        border_style="#C77A8E",
        box=DOUBLE,
        padding=(1, 3),
    ))
    
    if state["chapters"]:
        table = Table(
            box=ROUNDED,
            border_style="#A8687A",
            header_style="bold #FFB703 on #1A1A2E",
            show_lines=True,
            padding=(0, 1),
        )
        table.add_column("章  节", style="bold #FFB703", justify="center", width=10)
        table.add_column("章 节 标 题", style="white", min_width=24)
        table.add_column("文 件 名", style=C_SILVER, min_width=18)
        table.add_column("字  数", style="#2A9D8F", justify="right", width=10)
        table.add_column("状  态", style=C_SUCCESS, justify="center", width=10)
        
        sorted_keys = sorted(state["chapters"].keys(), key=int)
        for k in sorted_keys:
            ch = state["chapters"][k]
            # 读取字数
            wc = "—"
            fpath = os.path.join(WORKSPACE_DIR, ch["file"])
            if os.path.exists(fpath):
                try:
                    with open(fpath, "r", encoding="utf-8") as f:
                        wc = f"{len(f.read()):,}"
                except Exception:
                    pass
            table.add_row(
                f"第 {k} 章",
                ch["title"],
                ch["file"],
                wc,
                "✔ 定稿"
            )
        console.print(Align.center(table))
    else:
        console.print(Align.center(
            Text("尚无章节，输入 write 开始创作你的故事吧 ✨", style=f"italic {C_PINK}")
        ))

def cmd_trend_kb():
    books = parse_markdown_kb()
    if not books:
        print_err("未在知识库中找到爆款书籍数据。")
        return

    print_section_header("爆款知识库", "📚")
        
    table = Table(
        title="[bold #C77A8E]番茄女频爆款小说知识库[/bold #C77A8E]",
        box=ROUNDED,
        border_style="#A8687A",
        header_style="bold #FFB703 on #1A1A2E",
        show_lines=True,
        padding=(0, 1),
    )
    table.add_column("ID", style=C_SILVER, justify="center", width=8)
    table.add_column("书名", style="bold #C77A8E", min_width=20)
    table.add_column("作者", style="white", width=12)
    table.add_column("分类", style="#F4A3B5", width=10)
    table.add_column("阅读热度", style="bold #FFB703", justify="right", width=12)
    table.add_column("标签", style="#2A9D8F", min_width=16)
    table.add_column("入库日期", style=C_SILVER, justify="center", width=12)
    
    for b in books:
        table.add_row(
            b.get("book_id", "N/A"),
            f"《{b['title']}》",
            b.get("author", "未知"),
            b.get("category", "未分类"),
            b.get("read_count", "0"),
            b.get("tags", "无"),
            b.get("insert_time", "N/A")
        )
    console.print(Align.center(table))

def cmd_trend_stats():
    if not os.path.exists(STATS_PATH):
        print_warn("未找到统计缓存，正在运行分析脚本...")
        script_path = os.path.join(WORKSPACE_DIR, "scratch", "analyze_kb.py")
        if os.path.exists(script_path):
            subprocess.run([sys.executable, script_path], stdout=subprocess.DEVNULL)
        else:
            print_err("未找到分析脚本 analyze_kb.py，无法分析。")
            return
            
    try:
        with open(STATS_PATH, "r", encoding="utf-8") as f:
            lines = f.read().split("\n")
    except Exception as e:
        print_err(f"读取统计数据失败: {e}")
        return

    print_section_header("大数据统计看板", "📊")
    console.print(Panel(
        "[bold #FFB703]知识库大数据统计看板[/bold #FFB703]\n[#F4A3B5]基于番茄女频高分榜单深度分析[/#F4A3B5]",
        border_style="#C77A8E",
        box=DOUBLE,
        padding=(0, 2),
    ))
    
    section = ""
    table = None
    for line in lines:
        if "CATEGORY DISTRIBUTION" in line:
            section = "cat"
            console.print(f"\n  [bold #F4A3B5]🏷️  爆款分类及核心题材分布[/bold #F4A3B5]")
            table = Table(box=ROUNDED, border_style="#A8687A", header_style="bold #FFB703")
            table.add_column("分类/题材", style="bold #C77A8E")
            table.add_column("数量", justify="center")
            table.add_column("占比", justify="right", style="#2A9D8F")
            table.add_column("爆款代表作", style=C_SILVER)
            continue
        elif "TAG FREQUENCY TOP 20" in line:
            section = "tag"
            console.print(f"\n  [bold #2A9D8F]🔖 Top 20 爆款核心元素/标签频次[/bold #2A9D8F]")
            table = Table(box=ROUNDED, border_style="#A8687A", header_style="bold #FFB703")
            table.add_column("排名", justify="center", width=6)
            table.add_column("元素/爽点", style="bold #C77A8E")
            table.add_column("出现频次", justify="center")
            table.add_column("占比", justify="right", style="#2A9D8F")
            table.add_column("最常搭配元素", style=C_SILVER)
            continue
        elif "TAG COMBINATIONS TOP 10" in line:
            section = "combo"
            console.print(f"\n  [bold #FFB703]💎 黄金CP/爽点组合 Top 10[/bold #FFB703]")
            table = Table(box=ROUNDED, border_style="#A8687A", header_style="bold #FFB703")
            table.add_column("排名", justify="center", width=6)
            table.add_column("黄金组合", style="bold #C77A8E")
            table.add_column("作品数", justify="center")
            table.add_column("代表作", style=C_SILVER)
            continue
        elif "KEYWORDS TOP 30" in line:
            section = "keyword"
            console.print(f"\n  [bold #C77A8E]🔥 爆款书名与简介核心高频词[/bold #C77A8E]")
            table = Table(box=ROUNDED, border_style="#A8687A", header_style="bold #FFB703")
            table.add_column("排名", justify="center", width=6)
            table.add_column("高频词汇", style="bold #C77A8E")
            table.add_column("词频数", justify="center", style="#FFB703")
            continue
        elif line.startswith("Total books"):
            console.print(f"\n  [{C_SUCCESS}]{line}[/{C_SUCCESS}]")
            continue
            
        if line.strip().startswith("|") and table:
            parts = [p.strip() for p in line.split("|")[1:-1]]
            table.add_row(*parts)
            
        if line.strip() == "" and table:
            console.print(table)
            table = None
            
    if table:
        console.print(table)

def cmd_trend_fetch():
    print_section_header("抓取爆款数据", "🌐")
    scraper = os.path.join(TOOLS_DIR, "fanqie_scraper.py")
    report = os.path.join(TOOLS_DIR, "fanqie_report.py")
    
    if not os.path.exists(scraper):
        print_err("未找到爬虫脚本，无法抓取。")
        return
        
    data_file = os.path.join(WORKSPACE_DIR, "scratch", "fanqie_data.json")
    report_file = os.path.join(WORKSPACE_DIR, "scratch", "fanqie_report.xlsx")
    
    try:
        env = os.environ.copy()
        env["PYTHONIOENCODING"] = "utf-8"
        with console.status(f"[bold #C77A8E]🌐 抓取每日高分排行榜数据中...", spinner="dots12", spinner_style="#FFB703"):
            res = subprocess.run([sys.executable, scraper, "-o", data_file], capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
            
        with console.status(f"[bold #C77A8E]📊 分析题材趋势并生成报告...", spinner="dots12", spinner_style="#FFB703"):
            res2 = subprocess.run([sys.executable, report, data_file, "-o", report_file], capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
            
        print_ok("抓取与分析成功！")
        print_ok(f"数据已保存至 scratch/fanqie_data.json")
        print_ok(f"Excel 报告已保存至 scratch/fanqie_report.xlsx")
    except Exception as e:
        print_err(f"运行抓取失败: {e}")

def cmd_daily():
    print_section_header("每日爆款与选题推荐流水线", "📅")
    
    # Step 1: 运行数据更新
    print_step(1, 4, "更新本地爆款知识库并运行统计分析...")
    script_path = os.path.join(WORKSPACE_DIR, "scratch", "analyze_kb.py")
    if os.path.exists(script_path):
        try:
            with console.status(f"[bold #C77A8E]  📚 正在整理知识库，重新计算频率分布...", spinner="dots12", spinner_style="#FFB703"):
                subprocess.run([sys.executable, script_path], stdout=subprocess.DEVNULL)
            print_ok("爆款知识库与本地统计数据更新完毕。")
        except Exception as e:
            print_err(f"更新数据失败: {e}")
            return
    else:
        print_err("未找到统计脚本 analyze_kb.py。")
        return

    # 读取统计数据
    stats_file = os.path.join(WORKSPACE_DIR, "scratch", "statistics_output.txt")
    if not os.path.exists(stats_file):
        print_err("未找到 statistics_output.txt！")
        return
        
    try:
        with open(stats_file, "r", encoding="utf-8") as sf:
            stats_content = sf.read()
    except Exception as e:
        print_err(f"读取统计数据失败: {e}")
        return

    # Step 2: 生成趋势分析报告并保存
    print_step(2, 4, "基于大数据生成热点趋势报告 (DeepSeek)")
    
    step0_prompt_file = os.path.join(REFERENCES_DIR, "step00-trend-analysis.md")
    if os.path.exists(step0_prompt_file):
        try:
            with open(step0_prompt_file, "r", encoding="utf-8") as f:
                step0_tmpl = f.read()
        except Exception:
            step0_tmpl = "请作为金牌网文分析师，根据下面的统计数据，生成一份番茄女频热点趋势报告。"
    else:
        step0_tmpl = "请作为金牌网文分析师，根据下面的统计数据，生成一份番茄女频热点趋势报告。"

    prompt0 = (
        f"请根据以下爆款小说统计数据，严格按照《步骤0：番茄女频热点趋势调研》的执行流程和输出格式，生成一份最新的【番茄女频热点趋势报告】。\n\n"
        f"【爆款小说统计数据】：\n{stats_content}\n\n"
        f"【步骤0执行文档/模板要求】：\n{step0_tmpl}\n\n"
        f"注意：生成的报告请直接以Markdown格式输出，且必须包含【八、写作建议】部分（包含3个具有前瞻性的推荐选题方向）。"
    )

    trend_report_content = ""
    with console.status(f"[bold #C77A8E]  📊 深度分析中，研判市场情绪与爆款密码...", spinner="dots12", spinner_style="#FFB703"):
        try:
            trend_report_content = call_deepseek(prompt0, "你是一位精通网文市场风向的资深分析总监。")
            report_out_path = os.path.join(REFERENCES_DIR, "step00-trend-analysis.md")
            with open(report_out_path, "w", encoding="utf-8") as f:
                f.write(trend_report_content)
            print_ok("热点趋势报告生成成功！已保存至 references/step00-trend-analysis.md")
        except Exception as e:
            print_err(f"生成趋势报告失败: {e}")
            return

    # Step 3: 基于新报告生成3组具体的推荐题材与书名简介方案
    print_step(3, 4, "基于趋势报告为推荐题材生成书名与简介 (DeepSeek)")
    
    step1_prompt_file = os.path.join(REFERENCES_DIR, "step01-imitate.md")
    if os.path.exists(step1_prompt_file):
        try:
            with open(step1_prompt_file, "r", encoding="utf-8") as f:
                step1_tmpl = f.read()
        except Exception:
            step1_tmpl = "仿写新书名与简介要求。"
    else:
        step1_tmpl = "仿写新书名与简介要求。"

    prompt1 = (
        f"请阅读最新生成的【番茄女频热点趋势报告】，特别是【八、写作建议】中提到的3个推荐题材方向。\n"
        f"请结合《步骤1：根据书名简介仿写小说》的要求，针对这3个题材方向中的每一个，分别为其生成1组具体的【书名】和【简介】方案。\n\n"
        f"【最新热点趋势报告】：\n{trend_report_content}\n\n"
        f"【步骤1规则/模板要求】：\n{step1_tmpl}\n\n"
        f"输出要求：\n"
        f"请为这3个推荐题材方向，分别输出：\n"
        f"1. 推荐题材名称\n"
        f"2. 推荐书名（控制在15字以内，需吸睛、符合爆款命名风格）\n"
        f"3. 推荐简介（约200字，前3行有极高点击吸引力，留下悬念钩子）\n"
        f"4. 核心卖点与人设特征"
    )

    recommendations_content = ""
    with console.status(f"[bold #C77A8E]  🪶 创意激荡中，正在为您定制三组精选爆款选题...", spinner="dots12", spinner_style="#FFB703"):
        try:
            recommendations_content = call_deepseek(prompt1, "你是一位擅长策划爆款选题的女频网文总编辑。")
            recommendations_file = os.path.join(WORKSPACE_DIR, "scratch", "daily_recommendations.md")
            with open(recommendations_file, "w", encoding="utf-8") as f:
                f.write(recommendations_content)
            # 同时更新 references/step01-imitate.md，保存本次生成的方案
            step1_out_path = os.path.join(REFERENCES_DIR, "step01-imitate.md")
            with open(step1_out_path, "w", encoding="utf-8") as f:
                f.write(recommendations_content)
            print_ok("选题仿写与题材推荐生成成功！已保存至 scratch/daily_recommendations.md")
        except Exception as e:
            print_err(f"生成选题推荐失败: {e}")
            return

    # Step 4: 渲染并输出结果
    print_step(4, 4, "渲染每日推荐选题报告面板")
    
    console.print()
    console.print(Panel(
        Markdown(recommendations_content),
        title="[bold #FFB703]🌟 每日爆款题材与书名简介推荐 🌟[/bold #FFB703]",
        border_style="#C77A8E",
        box=ROUNDED,
        padding=(1, 2)
    ))
    console.print()
    print_ok("每日流水线全部执行完毕！")
    console.print(f"  [{C_PINK}]你可以通过阅读 [scratch/daily_recommendations.md](file:///{recommendations_file.replace('\\', '/')}) 了解详情，或输入 'init' 用其中任意一个推荐书名与简介来初始化您的新小说！[/{C_PINK}]")

def cmd_detect(state, quiet=False):
    if not os.path.exists(SETTINGS_FILE):
        print_err("未找到核心设定文件 novel_core_settings.md，请先进行项目初始化(init)。")
        return
        
    print_section_header("设定老梗侦查器 (Step 2.5)", "🔍")
    
    # 1. 读取输入材料
    try:
        with open(SETTINGS_FILE, "r", encoding="utf-8") as f:
            core_settings = f.read()
    except Exception as e:
        print_err(f"读取核心设定失败: {e}")
        return
        
    trend_file = os.path.join(REFERENCES_DIR, "step00-trend-analysis.md")
    trend_content = "暂无最新趋势报告，请参考通用女频潮流。"
    if os.path.exists(trend_file):
        try:
            with open(trend_file, "r", encoding="utf-8") as f:
                trend_content = f.read()
        except Exception:
            pass

    # 2. 构造诊断Prompt
    step25_prompt_file = os.path.join(REFERENCES_DIR, "step02.5-cliche-detector.md")
    if os.path.exists(step25_prompt_file):
        try:
            with open(step25_prompt_file, "r", encoding="utf-8") as f:
                step25_tmpl = f.read()
        except Exception:
            step25_tmpl = "设定老梗诊断对比表要求。"
    else:
        step25_tmpl = "设定老梗诊断对比表要求。"

    prompt = (
        f"请根据以下输入，执行步骤2.5的老梗侦查与优化任务，生成一份设定老梗诊断对比表。\n\n"
        f"【书名】：{state.get('novel_title', '未知书名')}\n"
        f"【选题概念】：{state.get('synopsis', '未知概念')}\n\n"
        f"【当前核心设定】：\n{core_settings}\n\n"
        f"【最新流行趋势报告】：\n{trend_content}\n\n"
        f"【步骤2.5规则/模板要求】：\n{step25_tmpl}\n\n"
        f"输出要求：严格按照《步骤2.5：核心设定老梗侦查与优化》的输出规范，直接给出【一、 设定老梗诊断对比表】和【二、 设定优化重写指令】，无需多余的客套话。"
    )

    print_step(1, 3, "运行设定老梗侦查诊断 (DeepSeek)")
    diagnosis_report = ""
    with console.status(f"[bold #C77A8E]  🔍 正在扫描核心设定，提取陈旧梗概、俗套设定与AI气味...", spinner="dots12", spinner_style="#FFB703"):
        try:
            diagnosis_report = call_deepseek(prompt, "你是一位精通番茄女频套路避坑与爆款设定重构的王牌总编辑。")
            cliche_report_path = os.path.join(WORKSPACE_DIR, "novel_cliche_report.md")
            with open(cliche_report_path, "w", encoding="utf-8") as f:
                f.write(diagnosis_report)
            print_ok("老梗侦查诊断报告已生成 → novel_cliche_report.md")
        except Exception as e:
            print_err(f"老梗侦查失败: {e}")
            return

    # 渲染诊断表
    if not quiet:
        console.print()
        console.print(Panel(
            Markdown(diagnosis_report),
            title="[bold #D4728C]🔍 设定老梗诊断对比报告 🔍[/bold #D4728C]",
            border_style="#D4728C",
            box=ROUNDED,
            padding=(1, 2)
        ))
        console.print()

    # 3. 根据重写指令重构核心设定
    print_step(2, 3, "应用重写指令，自动重构核心设定 (DeepSeek)")
    rewrite_prompt = (
        f"请基于最新生成的【老梗诊断报告】中的优化重写指令，重构小说的【核心设定】。\n\n"
        f"【当前核心设定】：\n{core_settings}\n\n"
        f"【老梗诊断报告与优化指令】：\n{diagnosis_report}\n\n"
        f"输出要求：\n"
        f"请将所有的老旧、陈套概念替换为诊断报告中建议的2026年最新、高级的方向。\n"
        f"直接输出重构优化后的完整【核心设定】Markdown内容，保持原有的《核心设定》文件结构，并确保内容颗粒度丰富且逻辑一致，剔除所有的AI腔调和套路套词。"
    )

    optimized_settings = ""
    with console.status(f"[bold #C77A8E]  💎 正在雕琢并升级设定，注入2026年最新爆款基因...", spinner="dots12", spinner_style="#FFB703"):
        try:
            optimized_settings = call_deepseek(rewrite_prompt, "你是一位极富网感、擅长写高级女频小说的架构师。")
            with open(SETTINGS_FILE, "w", encoding="utf-8") as f:
                f.write(optimized_settings)
            print_ok("核心设定已成功升级重构，老梗已替换为2026最新流行设定！")
        except Exception as e:
            print_err(f"重构核心设定失败: {e}")
            return

    # 4. 可视化对比完成
    print_step(3, 3, "对比验证完毕")
    print_ok("老梗侦查与重构全部完成！当前 novel_core_settings.md 已是最优版本。")

def cmd_init(state):
    if state["settings_created"] and state["outline_created"]:
        overwrite = Confirm.ask(f"  [{C_WARN}]检测到当前小说已完成初始化。重新初始化会清空章节进度，是否确认？[/{C_WARN}]")
        if not overwrite:
            return

    print_section_header("初始化小说创作项目", STEP_ICONS['init'])
    
    use_existing = False
    if os.path.exists(SETTINGS_FILE):
        use_existing = Confirm.ask(f"  [{C_WARN}]检测到工作区已存在核心设定文件，是否基于该文件初始化？[/{C_WARN}]")
        
    if use_existing:
        recovered = try_recover_state()
        if recovered:
            state.update(recovered)
            save_state(state)
            print_ok("项目已成功基于现有核心设定和章节还原！")
            cmd_status(state)
            return
            
    # 从零开始生成
    console.print(f"  [{C_PINK}]请输入新作品的基本信息：[/{C_PINK}]\n")
    title = Prompt.ask(f"  [{C_GOLD}]📕 新小说书名[/{C_GOLD}]", default="绑定吃瓜系统，我靠剧透爆红了")
    synopsis = Prompt.ask(f"  [{C_GOLD}]📝 核心选题概念[/{C_GOLD}]", default="女主绑定舆情预警系统，能在心里吐槽吃瓜，而且心声会在方圆5米内被男主和身边人听到，在职场直播节目中反杀爆红的故事。")
    
    state["novel_title"] = title
    state["synopsis"] = synopsis
    state["settings_created"] = False
    state["outline_created"] = False
    state["chapters"] = {}
    save_state(state)
    
    # 开始生成核心设定 (步骤2)
    step2_prompt_file = os.path.join(REFERENCES_DIR, "step02-core-settings.md")
    if not os.path.exists(step2_prompt_file):
        print_err("找不到步骤2核心设定模板文件 references/step02-core-settings.md")
        return
        
    with open(step2_prompt_file, "r", encoding="utf-8") as f:
        step2_tmpl = f.read()
        
    prompt = f"请根据以下输入，执行步骤2的任务，生成小说的核心设定文档。\n【书名】：{title}\n【简介】：{synopsis}\n\n大纲模板指导内容：\n{step2_tmpl}"
    
    print_step(1, 3, "构建《核心设定》文档 (DeepSeek)")
    with console.status(f"[bold #C77A8E]  🪶 执笔织梦中，世界观正在成型...", spinner="dots12", spinner_style="#FFB703"):
        try:
            settings_content = call_deepseek(prompt, "你是一位资深女频网文世界观架构师。")
            with open(SETTINGS_FILE, "w", encoding="utf-8") as sf:
                sf.write(settings_content)
            state["settings_created"] = True
            save_state(state)
            print_ok("核心设定已生成 → novel_core_settings.md")
        except Exception as e:
            print_err(f"生成核心设定失败: {e}")
            return

    # 步骤2.5：老梗侦查与优化
    run_detector = Confirm.ask(f"  [{C_GOLD}]是否启动『老梗侦查器』(Step 2.5) 对核心设定进行诊断与升级优化？[/{C_GOLD}]", default=True)
    if run_detector:
        cmd_detect(state, quiet=False)
        # 重新读取优化后的核心设定
        try:
            with open(SETTINGS_FILE, "r", encoding="utf-8") as f:
                settings_content = f.read()
        except Exception:
            pass

    # 生成简介与推荐语 (步骤3)
    step3_prompt_file = os.path.join(REFERENCES_DIR, "step03-tags-synopsis.md")
    if os.path.exists(step3_prompt_file):
        with open(step3_prompt_file, "r", encoding="utf-8") as f:
            step3_tmpl = f.read()
        prompt = f"基于小说书名《{title}》和已经生成的【核心设定】内容，执行步骤3生成小说的标签和三版简介。\n\n【核心设定】内容：\n{settings_content}\n\n模板要求：\n{step3_tmpl}"
        print_step(3, 3, "构建《标签与简介》文档 (DeepSeek)")
        with console.status(f"[bold #C77A8E]  🪶 锦绣文案凝练中...", spinner="dots12", spinner_style="#FFB703"):
            try:
                synopsis_content = call_deepseek(prompt, "你是一位精通番茄女频爆款简介 of 文案策划专家。")
                with open(SYNOPSIS_FILE, "w", encoding="utf-8") as syf:
                    syf.write(synopsis_content)
                state["outline_created"] = True
                save_state(state)
                print_ok("标签与三版简介已生成 → novel_tags_synopsis.md")
            except Exception as e:
                print_err(f"生成标签简介失败: {e}")
                return
                
    print_ok("小说项目初始化完成！现在可以输入 write N 自动生成章节正文。")

def cmd_style(state, args):
    config = load_style_config()
    if not args or args[0].lower() in ["show", "list"]:
        print_section_header("小说文风状态", STEP_ICONS['status'])
        
        # 展示当前激活风格
        active_name, active_desc = get_active_style_desc(config)
        console.print(Panel(
            f"[bold #FFB703]当前激活文风[/bold #FFB703]: [bold #C77A8E]{active_name}[/bold #C77A8E]\n"
            f"[white]文风描述[/white]: {active_desc}",
            border_style="#C77A8E",
            box=ROUNDED,
            padding=(1, 2)
        ))
        
        # 渲染预设与自定义列表的 Table
        table = Table(
            title="[bold #C77A8E]可用预设与自定义文风列表[/bold #C77A8E]",
            box=ROUNDED,
            border_style="#A8687A",
            header_style="bold #FFB703",
            show_lines=True,
            padding=(0, 1),
        )
        table.add_column("文风名称", style="bold #FFB703", justify="center", width=15)
        table.add_column("类型", style="#F4A3B5", justify="center", width=8)
        table.add_column("文风特征与模仿要求描述", style="white", min_width=30)
        
        for name, desc in config.get("presets", {}).items():
            active_marker = f"[bold #06D6A0]✔ {name}[/bold #06D6A0]" if name == active_name else name
            table.add_row(active_marker, "预设", desc)
            
        for name, desc in config.get("custom", {}).items():
            active_marker = f"[bold #06D6A0]✔ {name}[/bold #06D6A0]" if name == active_name else name
            table.add_row(active_marker, "自定义", desc)
            
        console.print(Align.center(table))
        console.print(f"  [{C_SILVER}]提示: 可通过 'style set <名称>' 切换文风，或 'style learn <路径>' 学习外部文风。[/{C_SILVER}]")
        
    elif args[0].lower() == "set":
        if len(args) < 2:
            print_err("请指定要切换的文风名称。例如: style set 古言雅致")
            return
        target_style = args[1]
        if target_style not in config.get("presets", {}) and target_style not in config.get("custom", {}):
            print_err(f"找不到文风: {target_style}。请输入 'style show' 查看所有可用文风。")
            return
        config["current_style"] = target_style
        save_style_config(config)
        print_ok(f"文风已成功切换为: 【{target_style}】！")
        
    elif args[0].lower() == "learn":
        if len(args) < 2:
            print_err("请指定参考小说文本文件的路径。例如: style learn scratch/style_sample.txt")
            return
        filepath = args[1]
        if not os.path.exists(filepath):
            print_err(f"找不到参考文件: {filepath}")
            return
        
        # 自动获取文件名作为风格命名
        filename = os.path.basename(filepath)
        style_name = "模仿_" + os.path.splitext(filename)[0]
        
        print_step(1, 2, f"正在读取并提取文风特征: {filename}")
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read(5000) # 提取前5000字
        except Exception as e:
            print_err(f"读取参考文件失败: {e}")
            return
            
        if len(content.strip()) < 100:
            print_err("参考文本内容过少，请至少提供100字以上的段落以提取风格。")
            return
            
        prompt = f"请提取以下文本的文风特点，给出100-200字的文风特征描述。具体文本如下：\n\n{content}"
        
        print_step(2, 2, "大模型提炼文风中 (DeepSeek)")
        with console.status(f"[bold #C77A8E]  🪶 正在透视句式、分析笔力特征...", spinner="dots12", spinner_style="#FFB703"):
            try:
                style_desc = call_deepseek(prompt, STYLE_ANALYSIS_SYSTEM_PROMPT)
                style_desc = style_desc.strip().replace("\n", " ")
                config["custom"][style_name] = style_desc
                config["current_style"] = style_name
                save_style_config(config)
                
                console.print()
                console.print(Panel(
                    f"[{C_SUCCESS}]✨ 成功提取并生成自定义模仿文风！[/{C_SUCCESS}]\n"
                    f"[white]文风命名[/white]: [bold #FFB703]{style_name}[/bold #FFB703]\n"
                    f"[white]特征提取[/white]: {style_desc}",
                    border_style="#06D6A0",
                    box=ROUNDED,
                    padding=(1, 2)
                ))
                print_ok(f"已自动将当前小说文风切换为: 【{style_name}】")
            except Exception as e:
                print_err(f"文风提取失败: {e}")
    else:
        print_err(f"未知 style 子命令: {args[0]}。可用子命令: show, set, learn")

def run_rag_retrieve(state, chapter_num, chapter_outline, previous_context, quiet=True):
    """自动运行 RAG 检索器获取本章的语感小抄"""
    retriever_script = os.path.join(TOOLS_DIR, "rag_retrieve.py")
    if not os.path.exists(retriever_script):
        if not quiet:
            print_warn("RAG 检索器脚本未找到，将跳过本章小抄匹配。")
        return ""
        
    config = load_style_config()
    active_style, _ = get_active_style_desc(config)
    
    # 构造核心设定、章节细纲和前情提要的临时文件，方便命令行传递
    import tempfile
    
    core_file = os.path.join(WORKSPACE_DIR, "novel_core_settings.md")
    
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", delete=False) as outline_tmp, \
         tempfile.NamedTemporaryFile("w", encoding="utf-8", delete=False) as prev_tmp:
        
        outline_tmp.write(chapter_outline)
        prev_tmp.write(previous_context)
        
        outline_tmp_path = outline_tmp.name
        prev_tmp_path = prev_tmp.name
        
    try:
        cmd = [
            sys.executable, retriever_script,
            "--outline-file", outline_tmp_path,
            "--previous-file", prev_tmp_path,
            "--top-k", "12",
            "--min-k", "5",
            "--format", "markdown"
        ]
        if os.path.exists(core_file):
            cmd.extend(["--core-setting-file", core_file])
            
        # 根据当前风格自动追加题材参数
        # 如果是“古言雅致”，强行指定 --genre 古言，从而在 rag_retrieve 中激活题材冲突硬拦截
        if active_style == "古言雅致":
            cmd.extend(["--genre", "古言"])
            
        # 设置 NOVEL_RAG_KB 路径
        env = os.environ.copy()
        default_root = os.path.join(os.path.expanduser("~"), "novel-rag-kb")
        env["NOVEL_RAG_KB"] = default_root
        env["PYTHONIOENCODING"] = "utf-8"
        
        res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
        if res.returncode == 0:
            return res.stdout
        else:
            if not quiet:
                print_err(f"RAG 检索器返回异常 ({res.returncode}): {res.stderr}")
            return ""
    except Exception as e:
        if not quiet:
            print_err(f"运行 RAG 检索器失败: {e}")
        return ""
    finally:
        # 清理临时文件
        for path in (outline_tmp_path, prev_tmp_path):
            try:
                if os.path.exists(path):
                    os.remove(path)
            except Exception:
                pass

def cmd_rag(state):
    print_section_header("手动触发 RAG 检索", STEP_ICONS['quill'])
    c_num = len(state["chapters"]) + 1
    
    # 寻找前情提要
    prev_context = "无"
    if c_num > 1:
        prev_file = os.path.join(WORKSPACE_DIR, f"chapter_{c_num-1:02d}.md")
        if not os.path.exists(prev_file):
            prev_file = os.path.join(WORKSPACE_DIR, f"chapter_{c_num-1}.md")
        if os.path.exists(prev_file):
            try:
                with open(prev_file, "r", encoding="utf-8") as pf:
                    content = pf.read()
                    prev_context = content[-1500:] if len(content) > 1500 else content
            except Exception:
                pass
                
    outline_file = os.path.join(WORKSPACE_DIR, "novel_core_settings.md") # 临时占位，只在手动测试时用
    
    with console.status(f"[bold #C77A8E]  🔍 检索匹配语感小抄...", spinner="dots12", spinner_style="#FFB703"):
        try:
            sheet = run_rag_retrieve(state, c_num, "手动测试 RAG 检索", prev_context, quiet=False)
            console.print(Panel(
                Markdown(sheet),
                title="[bold #FFB703]当前 RAG 语感小抄[/bold #FFB703]",
                border_style="#C77A8E",
                box=ROUNDED,
                padding=(1, 2)
            ))
        except Exception as e:
            print_err(f"RAG 检索失败: {e}")

def cmd_update():
    print_section_header("更新 RAG 知识库", "🌐")
    
    # 1. 运行本地离线爆款/热梗注入
    print_step(1, 2, "运行本地离线爆款/热梗注入...")
    inject_script = os.path.join(WORKSPACE_DIR, "scratch", "inject_today_trends.py")
    if os.path.exists(inject_script):
        try:
            res_inject = subprocess.run([sys.executable, inject_script], check=True)
            print_ok("离线今日爆款/热梗注入完成。")
        except Exception as e:
            print_warn(f"离线注入执行警告: {e}")
    else:
        print_warn("未找到离线注入脚本 inject_today_trends.py。")

    # 2. 尝试联网同步
    print_step(2, 2, "尝试联网同步 RAG 知识库权重...")
    script = os.path.join(TOOLS_DIR, "rag_update_trends.py")
    if not os.path.exists(script):
        print_err("找不到知识库更新脚本 rag_update_trends.py。")
        return
        
    with console.status(f"[bold #C77A8E]  📚 正在联网同步并重新计算权重，请稍候...", spinner="dots12", spinner_style="#FFB703"):
        try:
            # 设置环境变量以配合 ~/novel-rag-kb 默认位置，或者使用工作区
            env = os.environ.copy()
            default_root = os.path.join(os.path.expanduser("~"), "novel-rag-kb")
            env["NOVEL_RAG_KB"] = default_root
            env["PYTHONIOENCODING"] = "utf-8"
            
            res = subprocess.run([sys.executable, script, "--default-queries"], capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
            if res.returncode == 0:
                print_ok("RAG 语感与热梗知识库联网更新完成！")
            else:
                print_err(f"联网更新失败：{res.stderr.strip()}")
        except Exception as e:
            print_err(f"执行联网更新脚本出错: {e}")

def cmd_write(state, chapter_count=1):
    if not state["settings_created"]:
        print_err("项目尚未初始化设定，请先运行 init 命令。")
        return
        
    try:
        with open(SETTINGS_FILE, "r", encoding="utf-8") as f:
            core_settings = f.read()
    except Exception as e:
        print_err(f"读取核心设定失败: {e}")
        return
        
    start_chap = len(state["chapters"]) + 1
    end_chap = start_chap + chapter_count - 1
    
    print_section_header(
        f"全自动章节创作管线 · 第 {start_chap}–{end_chap} 章",
        STEP_ICONS['draft']
    )
    print_atmosphere_quote()
    console.print()
    
    for c_num in range(start_chap, end_chap + 1):
        console.print(Panel(
            f"[bold #FFB703]{STEP_ICONS['chapter']} 正在创作第 {c_num} 章[/bold #FFB703]",
            border_style="#C77A8E",
            box=HEAVY,
            padding=(0, 2),
        ))
        
        # 1. 获取前情提要
        prev_context = "无（这是小说的开篇第一章）"
        if c_num > 1:
            prev_file = os.path.join(WORKSPACE_DIR, f"chapter_{c_num-1:02d}.md")
            if not os.path.exists(prev_file):
                prev_file = os.path.join(WORKSPACE_DIR, f"chapter_{c_num-1}.md")
            if os.path.exists(prev_file):
                try:
                    with open(prev_file, "r", encoding="utf-8") as pf:
                        content = pf.read()
                        prev_context = content[-1500:] if len(content) > 1500 else content
                except Exception as e:
                    print_warn(f"获取前情提要失败: {e}，将使用空白。")
                    
        # 2. 自动生成章节细纲
        step6_prompt_file = os.path.join(REFERENCES_DIR, "step06-chapter-outline.md")
        if not os.path.exists(step6_prompt_file):
            print_err("找不到步骤6章节大纲模板。")
            return
            
        with open(step6_prompt_file, "r", encoding="utf-8") as f:
            step6_tmpl = f.read()
            
        outline_prompt = (
            f"根据小说的【核心设定】和【前情提要】，为小说的「第{c_num}章」策划详细的章节细纲。\n"
            f"注意：如果 c_num 是 1、2、3，必须在细纲和写作注意中强制落实模板里规定的「黄金三章」对应章节要求！\n\n"
            f"【小说核心设定】：\n{core_settings}\n\n"
            f"【前情提要】：\n{prev_context}\n\n"
            f"章节细纲规范要求：\n{step6_tmpl}"
        )
        
        print_step(1, 4, f"策划第 {c_num} 章详细细纲")
        with console.status(f"[bold #C77A8E]  {STEP_ICONS['outline']} 谋篇布局，章节骨架搭建中...", spinner="dots12", spinner_style="#FFB703"):
            try:
                chapter_outline = call_deepseek(outline_prompt, "你是一位精通女频网文架构的大纲策划专家。")
                print_ok(f"第 {c_num} 章大纲策划完成")
            except Exception as e:
                print_err(f"策划大纲失败: {e}")
                return

        # 3. 初稿撰写
        step8_prompt_file = os.path.join(REFERENCES_DIR, "step08-write-content.md")
        if not os.path.exists(step8_prompt_file):
            print_err("找不到步骤8正文创作模板。")
            return
            
        with open(step8_prompt_file, "r", encoding="utf-8") as f:
            step8_tmpl = f.read()
            
        write_prompt = (
            f"根据【核心设定】、【前情提要】和已策划好的【章节细纲】，撰写第 {c_num} 章的正文初稿，字数在 2000-3000 字左右。\n"
            f"请严格遵守创作原则，严防AI腔调和禁用词，段落要短，多用生活化有颗粒感细节。\n\n"
            f"【小说核心设定】：\n{core_settings}\n\n"
            f"【前情提要】：\n{prev_context}\n\n"
            f"【本章章节大纲】：\n{chapter_outline}\n\n"
            f"正文写作指南与禁区：\n{step8_tmpl}"
        )
        
        print_step(2, 4, f"撰写第 {c_num} 章正文初稿")
        with console.status(f"[bold #C77A8E]  {STEP_ICONS['draft']} 落笔生花，初稿挥就中...", spinner="dots12", spinner_style="#FFB703"):
            try:
                draft_content = call_deepseek(write_prompt, "你是一位番茄小说女频热门作者，文风生活化、有颗粒感。")
                print_ok(f"第 {c_num} 章初稿完成（约 {len(draft_content):,} 字）")
            except Exception as e:
                print_err(f"撰写初稿失败: {e}")
                return

        # 4. 自动审查
        step9_prompt_file = os.path.join(REFERENCES_DIR, "step09-check-content.md")
        if not os.path.exists(step9_prompt_file):
            print_err("找不到步骤9正文审查模板。")
            return
            
        with open(step9_prompt_file, "r", encoding="utf-8") as f:
            step9_tmpl = f.read()
            
        review_prompt = (
            f"请作为质检编辑，严格对照小说的【核心设定】（特别是男女主和出场配角的外貌、动作、言行及感情线阶段），以及【本章章节细纲】，对刚写出的【正文初稿】运行人设一致性、逻辑一致性及去AI味的深度自审，并输出审查报告。\n\n"
            f"【核心设定】：\n{core_settings}\n\n"
            f"【本章章节大纲】：\n{chapter_outline}\n\n"
            f"【前情提要】：\n{prev_context}\n\n"
            f"【需审查的正文初稿】：\n{draft_content}\n\n"
            f"审查标准规范：\n{step9_tmpl}"
        )
        
        print_step(3, 4, f"运行人设与逻辑纠偏审查")
        with console.status(f"[bold #C77A8E]  {STEP_ICONS['review']} 毒舌编辑上线，逐字审稿中...", spinner="dots12", spinner_style="#FFB703"):
            try:
                review_report = call_deepseek(review_prompt, "你是一位毒舌但专业的女频网文质检编辑，专砍废话、注水和AI味。")
                print_ok(f"第 {c_num} 章质检报告输出完成")
            except Exception as e:
                print_err(f"自审失败: {e}")
                return

        # 5. 自审纠偏与精修重写
        rewrite_prompt = (
            f"请结合【编辑审查报告】中的修改建议、冗余精简意见和人设偏差纠正意见，对【初稿】进行全面重写。\n"
            f"要求：\n"
            f"1. 严格纠正所有人设偏离（特别是性格、动作、称呼等）、逻辑硬伤和AI味词汇。\n"
            f"2. 保持字数在2000-3000字，排版为适合手机阅读的短段落。\n"
            f"3. 必须彻底保留初稿中写得好的地方。\n"
            f"4. 只输出重写后的最终章节正文，以「# 第{c_num}章：章节名」形式的一级标题开头，不要输出任何其他前言、后记、回复或多余的Markdown区块，直接给出正文。\n\n"
            f"【当前章节大纲】：\n{chapter_outline}\n\n"
            f"【初稿正文】：\n{draft_content}\n\n"
            f"【编辑审查报告】：\n{review_report}"
        )
        
        print_step(4, 4, f"应用质检纠偏 · 精修定稿")
        with console.status(f"[bold #C77A8E]  {STEP_ICONS['rewrite']} 千锤百炼，精修定稿中...", spinner="dots12", spinner_style="#FFB703"):
            try:
                final_content = call_deepseek(rewrite_prompt, "你是一位番茄小说女频热门作者，擅长吸纳编辑的意见进行精细化修改和重写。")
                
                if not final_content.strip().startswith("#"):
                    title_match = re.search(r"第\d+章：(.*)", chapter_outline)
                    c_title = title_match.group(1).strip() if title_match else "未命名章节"
                    final_content = f"# 第{c_num}章：{c_title}\n\n" + final_content.strip()
                
                filename = f"chapter_{c_num:02d}.md"
                filepath = os.path.join(WORKSPACE_DIR, filename)
                with open(filepath, "w", encoding="utf-8") as cf:
                    cf.write(final_content)
                
                first_line = final_content.strip().split("\n")[0]
                t_match = re.match(r"^#\s*第\s*(\d+)\s*[章回]\s*[:：\s]*\s*(.*)$", first_line)
                resolved_title = t_match.group(2).strip() if t_match else first_line.lstrip("#").strip()
                
                state["chapters"][str(c_num)] = {
                    "title": resolved_title,
                    "file": filename,
                    "status": "completed"
                }
                save_state(state)
                
                console.print()
                console.print(Panel(
                    f"[{C_SUCCESS}]{STEP_ICONS['success']} 第 {c_num} 章定稿完成[/{C_SUCCESS}]\n"
                    f"[white]📄 文件：{filename}[/white]\n"
                    f"[white]📖 标题：《{resolved_title}》[/white]\n"
                    f"[white]📊 字数：{len(final_content):,} 字[/white]",
                    border_style="#06D6A0",
                    box=ROUNDED,
                    padding=(0, 2),
                ))
            except Exception as e:
                print_err(f"精修重写失败: {e}")
                return

    # 全自动生成结束
    console.print()
    print_divider("#06D6A0", "═")
    console.print(Align.center(
        Text(f"✨ 本批次 {chapter_count} 章自动写作全部完成！正在触发编译打包... ✨", style=f"bold {C_SUCCESS}")
    ))
    print_divider("#06D6A0", "═")
    cmd_export(state)

def cmd_review(chapter_num):
    print_section_header(f"深度审查 · 第 {chapter_num} 章", STEP_ICONS['review'])

    filename = f"chapter_{chapter_num:02d}.md"
    filepath = os.path.join(WORKSPACE_DIR, filename)
    if not os.path.exists(filepath):
        filename = f"chapter_{chapter_num}.md"
        filepath = os.path.join(WORKSPACE_DIR, filename)
        
    if not os.path.exists(filepath):
        print_err(f"找不到第 {chapter_num} 章的正文文件 chapter_{chapter_num:02d}.md")
        return
        
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            chapter_content = f.read()
        with open(SETTINGS_FILE, "r", encoding="utf-8") as f:
            core_settings = f.read()
    except Exception as e:
        print_err(f"读取文件失败: {e}")
        return
        
    step9_prompt_file = os.path.join(REFERENCES_DIR, "step09-check-content.md")
    if not os.path.exists(step9_prompt_file):
        print_err("找不到步骤9正文审查模板。")
        return
        
    with open(step9_prompt_file, "r", encoding="utf-8") as f:
        step9_tmpl = f.read()
        
    review_prompt = (
        f"请作为质检编辑，严格对照小说的【核心设定】（特别是男女主和出场配角的外貌、动作、言行及感情线阶段），对该章节正文进行深度人设一致性、逻辑一致性及去AI味的深度质检，并输出审查报告。\n\n"
        f"【核心设定】：\n{core_settings}\n\n"
        f"【需审查的正文内容】：\n{chapter_content}\n\n"
        f"审查标准规范：\n{step9_tmpl}"
    )
    
    with console.status(f"[bold #C77A8E]  {STEP_ICONS['review']} 毒舌编辑正在逐字比对质检...", spinner="dots12", spinner_style="#FFB703"):
        try:
            report = call_deepseek(review_prompt, "你是一位毒舌但专业的女频网文质检编辑，专砍废话、注水和AI味。")
            print_section_header(f"第 {chapter_num} 章 · 审查报告", "📋")
            console.print(Panel(
                Markdown(report),
                border_style="#C77A8E",
                box=ROUNDED,
                padding=(1, 2),
            ))
        except Exception as e:
            print_err(f"自审失败: {e}")

def cmd_export(state):
    print_section_header("编译导出 Word 文档", STEP_ICONS['export'])
    
    sys.path.append(TOOLS_DIR)
    try:
        import merge_to_word
        with console.status(f"[bold #C77A8E]  {STEP_ICONS['export']} 章节合并 & Word 排版编译中...", spinner="dots12", spinner_style="#FFB703"):
            merge_to_word.main()
        print_ok(f"Word 文档编译完成！文件已保存至工作区。")
    except ImportError:
        print_err("未能在指定目录找到合并打包脚本 merge_to_word.py")
    except Exception as e:
        print_err(f"运行 Word 打包合并失败: {e}")

# ═══════════════════════════════════════════════════════════════
#  交互式 Shell 循环
# ═══════════════════════════════════════════════════════════════
FAREWELL_QUOTES = [
    "锦绣文章，明日再续。",
    "搁笔歇墨，好梦入怀。",
    "愿你笔下生花，日日爆更。",
    "且去且珍重，江湖再见。",
    "酒入豪肠，七分酿成了月光。余下的三分啸成剑气，绣口一吐就半个盛唐。",
    "此去经年，愿你的作品万人追读。",
]

def start_interactive_shell():
    # 清屏效果 (可选)
    console.print()
    print_divider("#C77A8E", "═")
    console.print(BANNER)
    console.print(Align.center(
        Text("红 文 织 梦", style="bold #C77A8E")
    ))
    console.print(Align.center(
        Text("番茄小说女频 · 全自动网文创作管线", style=f"bold {C_PINK}")
    ))
    console.print(Align.center(
        Text("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", style="#3D3D3D")
    ))
    console.print(Align.center(
        Text("沉浸式终端创作系统  ·  Powered by DeepSeek", style=C_SILVER)
    ))
    print_divider("#C77A8E", "═")
    console.print()
    print_atmosphere_quote()
    console.print()
    
    state = load_state()
    cmd_help()
    
    # 构建提示符
    prompt_text = Text()
    prompt_text.append("  ❯ ", style="bold #C77A8E")
    prompt_text.append("红文织梦", style="bold #FFB703")
    prompt_text.append(" ▸ ", style="#C77A8E")

    while True:
        try:
            cmd_input = Prompt.ask(f"\n  [bold #C77A8E]❯[/bold #C77A8E] [bold #FFB703]红文织梦[/bold #FFB703] [#C77A8E]▸[/#C77A8E]").strip()
            if not cmd_input:
                continue
                
            parts = cmd_input.split()
            cmd = parts[0].lower()
            args = parts[1:]
            
            if cmd in ["exit", "quit"]:
                farewell = random.choice(FAREWELL_QUOTES)
                console.print()
                print_divider("#C77A8E", "━")
                console.print(Align.center(
                    Text(f"🪶  {farewell}", style=f"italic #F4A3B5")
                ))
                console.print(Align.center(
                    Text("愿您的作品早日爆红番茄！再见 👋", style=f"bold {C_GOLD}")
                ))
                print_divider("#C77A8E", "━")
                break
            elif cmd == "help":
                cmd_help()
            elif cmd == "status":
                cmd_status(state)
            elif cmd == "init":
                cmd_init(state)
            elif cmd == "daily":
                cmd_daily()
            elif cmd == "detect":
                cmd_detect(state)
            elif cmd == "trend":
                if not args:
                    print_err("trend 命令需要子命令 (fetch, kb, stats)。输入 help 查看。")
                    continue
                sub = args[0].lower()
                if sub == "fetch":
                    cmd_trend_fetch()
                elif sub == "kb":
                    cmd_trend_kb()
                elif sub == "stats":
                    cmd_trend_stats()
                else:
                    print_err(f"未知 trend 子命令: {sub}")
            elif cmd == "write":
                count = 1
                if args:
                    try:
                        count = int(args[0])
                    except ValueError:
                        print_err("参数错误: 章节数量必须为整数。例如: write 3")
                        continue
                cmd_write(state, count)
            elif cmd == "review":
                if not args:
                    print_err("review 命令需要指定章节数。例如: review 2")
                    continue
                try:
                    c_num = int(args[0])
                except ValueError:
                    print_err("参数错误: 章节号必须为整数。例如: review 2")
                    continue
                cmd_review(c_num)
            elif cmd == "export":
                cmd_export(state)
            elif cmd == "style":
                cmd_style(state, args)
            elif cmd == "rag":
                cmd_rag(state)
            elif cmd == "update":
                cmd_update()
            else:
                print_err(f"未知命令: {cmd}。输入 help 显示帮助列表。")
        except KeyboardInterrupt:
            console.print(f"\n  [{C_WARN}]已捕获 Ctrl+C，如需退出请输入 exit。[/{C_WARN}]")
        except EOFError:
            console.print(f"\n  [{C_WARN}]输入流已结束，正在退出...[/{C_WARN}]")
            break
        except Exception as e:
            print_err(f"执行出错: {e}")

# ═══════════════════════════════════════════════════════════════
#  CLI 入口
# ═══════════════════════════════════════════════════════════════
def main():
    state = load_state()
    
    if len(sys.argv) > 1:
        cmd = sys.argv[1].lower()
        if cmd == "status":
            cmd_status(state)
        elif cmd == "init":
            cmd_init(state)
        elif cmd == "daily":
            cmd_daily()
        elif cmd == "detect":
            cmd_detect(state)
        elif cmd == "export":
            cmd_export(state)
        elif cmd == "review" and len(sys.argv) > 2:
            try:
                c_num = int(sys.argv[2])
                cmd_review(c_num)
            except ValueError:
                print_err("章节号必须为整数！")
        elif cmd == "write":
            count = 1
            if len(sys.argv) > 2:
                try:
                    count = int(sys.argv[2])
                except ValueError:
                    if sys.argv[2] == "--chapters" and len(sys.argv) > 3:
                        count = int(sys.argv[3])
            cmd_write(state, count)
        elif cmd == "trend" and len(sys.argv) > 2:
            sub = sys.argv[2].lower()
            if sub == "fetch":
                cmd_trend_fetch()
            elif sub == "kb":
                cmd_trend_kb()
            elif sub == "stats":
                cmd_trend_stats()
        elif cmd == "style":
            cmd_style(state, sys.argv[2:])
        elif cmd == "rag":
            cmd_rag(state)
        elif cmd == "update":
            cmd_update()
        elif cmd == "help":
            cmd_help()
        else:
            print_err("参数错误或未知命令！请输入 'python novel.py' 进入交互式界面。")
    else:
        start_interactive_shell()

if __name__ == "__main__":
    main()
