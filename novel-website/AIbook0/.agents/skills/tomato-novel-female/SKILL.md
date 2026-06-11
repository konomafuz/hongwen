---
name: tomato-novel-female
description: 番茄小说女频网文全流程创作工作流。从热点调研、选题仿写、核心设定、标签简介、分卷大纲、情节单元、章节大纲、大纲审查、RAG语感小抄、正文创作、正文审查到自动生成Word文档，覆盖女频网文从0到1的完整创作链路。当用户提到写网文、写小说、番茄小说、女频、言情小说、网文大纲、小说正文、章节创作、小说设定、热点分析、趋势、热门题材、市场分析、热词、热门标签、热门人设等关键词时，务必使用此技能。即使用户只提到其中某一个步骤（如"帮我写个大纲"、"生成正文"、"检查一下这章"、"分析一下热点"、"合并Word"、"RAG检索"），也应触发此技能并定位到对应步骤。
---

# 番茄小说女频网文创作工作流

本技能提供番茄小说女频网文从热点调研到成稿并打包的完整创作流水线，共12个步骤（步骤0-10，包含步骤7.5）。每个步骤有独立的详细提示词，存放在 `references/` 目录中。爬虫、报告、合并和 RAG 检索工具脚本存放在 `tools/` 目录中。

## 工作流总览

```
热点调研 → 选题仿写 → 核心设定 → 老梗侦查器 (步骤2.5) → 标签简介 → 分卷大纲 → 情节单元 → 章节大纲
                                                                                   ↓
                                                                                大纲审查 ←┐
                                                                                   ↓      │
                                                                                (修改后重审)┘
                                                                                   ↓
                                                                               RAG语感小抄 (步骤7.5)
                                                                                   ↓
                                                                                正文创作
                                                                                   ↓
                                                                                正文审查 ←┐
                                                                                   ↓      │
                                                                                (修改后重审)┘
                                                                                   ↓
                                                                                自动生成Word
```

## 步骤索引

| 步骤 | 名称 | 输入 | 输出 | 参考文件 |
|------|------|------|------|----------|
| 0 | 热点调研 | 无（自动爬取） | 热门题材/标签/热词/人设趋势报告+选题建议 | `references/step00-trend-analysis.md` |
| 1 | 选题仿写 | 书名+简介 | 3组新书名+简介方案 | `references/step01-imitate.md` |
| 2 | 核心设定 | 书名+简介+选题内容 | 世界观/人设/感情线/冲突体系 | `references/step02-core-settings.md` |
| 2.5 | 老梗侦查器 | 核心设定 | 设定老梗诊断对比表+重构后的核心设定 | `references/step02.5-cliche-detector.md` |
| 3 | 标签简介 | 书名+设定 | 标签体系+3版简介+推荐语 | `references/step03-tags-synopsis.md` |
| 4 | 分卷大纲 | 核心设定+选题内容 | 3-5卷完整分卷大纲 | `references/step04-volume-outline.md` |
| 5 | 情节单元 | 核心设定+分卷大纲+指定卷 | 若干情节单元（每单元3-7章） | `references/step05-plot-units.md` |
| 6 | 章节大纲 | 核心设定+分卷大纲+情节单元 | 每章详细大纲（场景/冲突/爽点/钩子） | `references/step06-chapter-outline.md` |
| 7 | 大纲审查 | 设定+大纲+情节单元+章节大纲 | 一致性审查报告 | `references/step07-check-outline.md` |
| 7.5 | RAG语感小抄 | 大纲+设定+前情 | 热梗、当下口语、写作模式 RAG 小抄 | `references/step07.5-rag-retrieve.md` |
| 8 | 正文创作 | 核心设定+前情+大纲+RAG小抄 | 2000-3000字正文 | `references/step08-write-content.md` |
| 9 | 正文审查 | 设定+大纲+前文+RAG小抄+正文 | 逻辑/一致性/人设/AI味/RAG使用报告 | `references/step09-check-content.md` |
| 10 | 自动生成Word | chapter_*.md 章节文件 | [小说标题].docx Word文档 | `references/step10-merge-word.md` |

## 使用方式

### 完整流程
按步骤0→1→2→2.5→3→4→5→6→7→7.5→8→9→10的顺序依次执行。步骤0为可选，步骤7和步骤9为自审修改循环。

### 单步执行
用户可以直接跳到任意步骤，只需提供该步骤所需的输入材料即可。

## 路由规则

根据用户意图自动定位到对应步骤：

- 用户说"热点"、"趋势"、"热门题材"、"市场分析"、"热词"、"热门标签"、"热门人设"、"排行榜"、"番茄热门" → 读取 `references/step00-trend-analysis.md`
- 用户说"仿写"、"模仿这本书"、"类似的选题" → 读取 `references/step01-imitate.md`
- 用户说"设定"、"人设"、"世界观"、"角色" → 读取 `references/step02-core-settings.md`
- 用户说"老梗"、"侦查"、"避坑"、"老旧设定"、"设定优化"、"设定审查" → 读取 `references/step02.5-cliche-detector.md`
- 用户说"标签"、"简介"、"推荐语" → 读取 `references/step03-tags-synopsis.md`
- 用户说"分卷"、"卷大纲"、"全书结构" → 读取 `references/step04-volume-outline.md`
- 用户说"情节单元"、"拆解这一卷"、"单元" → 读取 `references/step05-plot-units.md`
- 用户说"章节大纲"、"分章"、"细化大纲" → 读取 `references/step06-chapter-outline.md`
- 用户说"检查大纲"、"审查大纲"、"一致性" → 读取 `references/step07-check-outline.md`
- 用户说"RAG"、"语感小抄"、"口语句式"、"热梗"、"RAG检索" → 读取 `references/step07.5-rag-retrieve.md`
- 用户说"正文"、"写内容"、"创作这一章" → 读取 `references/step08-write-content.md`
- 用户说"检查正文"、"审查正文"、"查问题" → 读取 `references/step09-check-content.md`
- 用户说"合并Word"、"生成Word"、"导出Word"、"Word"、"合并文档"、"导出文档" → 读取 `references/step10-merge-word.md`

## 核心创作原则（贯穿所有步骤）

1. **番茄小说平台特性**：碎片化阅读、手机端为主、章末必须有钩子
2. **女频核心爽点**：打脸、逆袭、甜宠、虐渣、揭马甲、团宠、成长
3. **节奏要求**：快节奏入坑、每章有情绪点、每3-5章一个小高潮
4. **反AI味**：禁用高频AI词汇、禁止上帝视角、禁止说教总结、口语化表达、生活化颗粒度

---

## 小说创作控制台 CLI (novel.py)

为了实现自动化流水线并提供类似于 Codex 或 Gemini CLI 的极客化高颜值终端窗口，项目根目录下提供了交互式 CLI 工具 `novel.py`。

### 运行环境配置
在启动 CLI 之前，请在系统终端中设置相应环境变量：
- **DEEPSEEK_API_KEY**：用于大纲与正文接口生成（必需）。
- **TAVILY_API_KEY**：用于一键联网热梗同步与更新（可选，仅在使用 `update` 进行 RAG 热梗扩库时需要）。

- **Powershell (Windows)**:
  ```powershell
  $env:DEEPSEEK_API_KEY="您的DeepSeekKey"
  $env:TAVILY_API_KEY="您的TavilyKey"
  ```
- **CMD (Windows)**:
  ```cmd
  set DEEPSEEK_API_KEY=您的DeepSeekKey
  set TAVILY_API_KEY=您的TavilyKey
  ```

### 启动命令
在工作区根目录下，运行以下命令启动交互式控制台：
```powershell
python novel.py
```
启动后将自动检测并安装必要依赖库（如 `rich`, `python-docx`, `requests`），并为您呈现可视化的命令列表。

### 核心支持命令
- `status`: 显示当前小说大纲状态、已生成章节字数及项目进度。
- `init`: 初始化小说项目（若有已有核心设定将自动关联并导入章节，支持交互式接入老梗侦查器）。
- `daily`: 每日爆款与选题推荐管线（自动重新运行统计分析、通过 DeepSeek 生成最新趋势报告、生成3个具体的推荐题材方案及其书名+简介建议，涵盖步骤0与步骤1）。
- `detect`: 运行设定老梗侦查器，对当前的核心设定 `novel_core_settings.md` 进行9个维度的老梗分析，自动输出诊断对比表，并直接应用重构指令对设定进行一键升级（步骤2.5）。
- `write [N]`: 启动全自动创作，自动连续生成后 N 章（管线中会自动调用 RAG 检索生成“语感小抄”，自动灌入正文创作和审查重写阶段，最后自动导出为 Word）。
- `rag`: 直接针对下一章，在本地 RAG 库中执行语感检索并生成 `【RAG小抄】` 展现。
- `update`: 一键联网更新全部数据（自动执行爬虫抓取最新爆款书籍排行，同时联网搜索最新热梗同步写入 RAG 语感库）。
- `review <章号>`: 对已有的特定章节重新启动编辑自审并输出修正报告。
- `kb`: 检索并以精美表格呈现当前爆款库中所有书籍的数据。
- `stats`: 实时渲染并打印爆款库题材分类、核心标签分布等大数据的统计看板。
- `export`: 将所有章节按顺序合并编译为具有标准排版的小说 Word 文档。
