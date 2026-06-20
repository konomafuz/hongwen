# 萤火写作 功能完善路线图

> 文档型交付：仅盘点现状与建议，不含任何代码改动。所有引用均可点击核查。
> 生成日期：2026-06-20

---

## 1. 现状速览

萤火写作已跑通 **核心 MVP 闭环**：注册登录 → 项目/章节/分卷/设定 CRUD → Agent 7 步工作流 → 产物确认/退回/改写 → Word 导出 → 趋势数据 → 模拟订阅，后端 API 与前端对接完整。但仍有若干功能处于"占位/未接通/mock 兜底"状态，本路线图按优先级给出补齐建议。

### 功能矩阵

| 模块 | 已闭环（绿） | 占位/兜底（黄） | 缺失（红） |
|---|---|---|---|
| 账号体系 | 注册/登录/JWT/会话刷新 | 模拟支付（mock-alipay） | 邮箱验证、密码重置 |
| 项目管理 | 项目/分卷/章节 CRUD、设定读写 | — | 新建章节/分卷 UI 入口 |
| 创作 Agent | 7 步工作流、产物确认/退回/改写 | SSE 事件内存合成 | Agent 真实流式 |
| 数据资产 | 趋势爬虫、灵感推荐、设定面板渲染 | 灵感币硬编码、设定项 toast | 数据分析页、自动化页、导入旧书 |
| 导出 | Word 导出后端已实现 | `exportWord()` API 已封装 | 前端导出按钮缺失 |
| 检索 | RAG 关键词检索可用 | — | 向量检索升级 |
| 商业化 | 角色升级链路通 | mock 支付 | 真实支付网关、监控、协作 |

---

## 2. 缺失功能清单（按优先级分档）

工作量图例见 §5。所有估时为粗估，非承诺。

### P0 — 核心闭环断点（建议立刻补）

> 这些项是"已经写了一半但用户够不到"的功能，补齐成本最低、收益最直接。

#### P0-1 新建章节/分卷 UI 入口
- **现状**：`kongzhitai/src/dashboard-store.js` 中无 `createDashboardChapter` / `createDashboardVolume`（grep 无匹配）；写作台界面无"新建章节""新建分卷"按钮入口。
- **用户影响**：用户进入项目后无法手动新增章节/分卷，只能依赖 Agent 产物填充结构。
- **建议方案**：在写作台章节树和分卷列表上各加一个"+"按钮，调用既有后端 `POST /projects/{id}/chapters` 与 `POST /projects/{id}/volumes`，并在 store 中补 `createDashboardChapter/Volume` action。
- **工作量**：S

#### P0-2 Word 导出 UI 按钮
- **现状**：`kongzhitai/src/services/api.js:398` 已封装 `exportWord(projectId, includeOutline)`；后端 `backend/app/api/projects.py:161` 已实现导出接口；但前端无任何按钮触发它。
- **用户影响**：核心闭环最后一环"导出成果"用户够不到。
- **建议方案**：在项目详情页/章节列表头部加"导出 Word"按钮，调用 `exportWord()`，触发浏览器下载 blob。
- **工作量**：S

#### P0-3 灵感币接真实数据
- **现状**：`kongzhitai/src/dashboard-home.js:228` 硬编码 `12,568`，未登录时显示"登录后同步"，但登录后仍是假数。
- **用户影响**：用户看到的灵感币余额永远是假数，无法反映真实配额。
- **建议方案**：登录后调用 `GET /users/me/project-count`（或新增 `/users/me/credits` 字段），把返回值渲染进 `yh-coins`。
- **工作量**：S

#### P0-4 角色/世界观/冲突/情感设定面板接通
- **现状**：`kongzhitai/src/editor.js` 渲染函数已存在，但依赖 `settings.*` 字段；`main.js:785` 对未匹配路由会 toast `设定项【…】暂未接入编辑。`，说明部分设定项点击后没有真实编辑链路。
- **用户影响**：设定面板可见但部分子项不可编辑，体验断点。
- **建议方案**：逐项核对 `editor.js` 渲染依赖的 `settings.*` 字段与后端 `Project.settings` JSON 结构是否一致；为 §main.js:785 的兜底分支补齐各设定项的写入链路。
- **工作量**：M

---

### P1 — 体验占位需兑现或下线

> 这些是已经在前端露脸但功能未通的项目，长期挂着会损耗信任。建议明确"兑现时间表"或"暂时下线入口"二选一。

#### P1-1 数据分析页
- **现状**：`kongzhitai/src/main.js:785` 在点击未接入设定项时 toast `暂未接入编辑`（数据分析相关路由同样走该兜底）。
- **用户影响**：用户期待看到写作数据分析，实际只能看到 toast。
- **建议方案**：要么对接既有 `GET /users/me/project-count` + 章节字数统计做最小可视化；要么在导航中隐藏入口直到兑现。
- **工作量**：M

#### P1-2 自动化页
- **现状**：`kongzhitai/src/dashboard-pages.js:456` 文案为"自动化接口尚未开放，当前保留为能力预告"，按钮 `disabled`。
- **用户影响**：用户看到入口但无法使用。
- **建议方案**：兑现（每日更新大纲、章节完成后自动审查、每周灵感报告等后台任务）需后端任务调度；若短期不做，建议从主导航移除。
- **工作量**：L（兑现）/ S（下线）

#### P1-3 导入旧书
- **现状**：`kongzhitai/src/dashboard-home.js:389` 点击"导入旧书"仅 toast `导入旧书入口即将接入。`。
- **用户影响**：老作者无法迁移既有稿件。
- **建议方案**：实现文件上传 → 解析（txt/epub/docx）→ 创建项目并填充章节。
- **工作量**：M

---

### P2 — 质量增强

> 闭环已通，这些是"用得更爽"的增强项，可在 P0/P1 收口后再排。

#### P2-1 RAG 升级为向量检索
- **现状**：`backend/app/services/rag_service.py:12` 的 `search_rag` 当前仅做关键词匹配（`match_type: "keyword"`）。
- **用户影响**：写作时语感小抄召回精度有限，长尾语义近义检索弱。
- **建议方案**：引入 embedding 模型 + 向量库（如 sqlite-vec / FAISS / Qdrant），保留关键词检索作为混合兜底。
- **工作量**：L

#### P2-2 Agent SSE 真实流式
- **现状**：`backend/app/api/agent.py:157` 的 `event_stream()` 当前把事件列表在内存里合成后一次性 yield，并非真实推送。
- **用户影响**：用户看不到 Agent 逐步思考的真实进度，体感像"卡住后突然出结果"。
- **建议方案**：在 Agent 执行各步骤时通过异步队列实时 yield 事件（step.started / step.token / step.completed）。
- **工作量**：M

#### P2-3 趋势爬虫覆盖更多分类
- **现状**：`backend/app/services/crawler.py:59-124` 当前共 10 个分类 seed（女频5+男频5，其中"现代言情"和"科幻"各出现两次，存在重复条目）。
- **用户影响**：可发现题材面有限，且重复 seed 浪费抓取配额。
- **建议方案**：去重现有分类，并按番茄排行榜补充更多子分类（如"游戏""历史""体育""短篇"等）。
- **工作量**：M

---

### P3 — 商业化前置（文档已暂缓，列出备查）

> 这些项 PRODUCT.md 已标注暂缓，此处仅列出备查，不做展开设计。

- **真实支付网关**：替换 `backend/app/api/users.py:57` 的 `mock-alipay-{uuid}`（`is_mock: True`），接入支付宝/微信正式沙箱 — L
- **邮箱验证 / 密码重置**：当前注册无邮箱验证流程 — M
- **多人协作 / 生产监控**：单人创作闭环已完成，多人协作与上线监控为后续商业化阶段任务 — XL

---

## 3. 顺手清理项（小毛病）

不属于功能缺失，但建议在动手前顺手清理，避免踩坑。

### 3-1 品牌名统一
根目录 README 使用"萤火红文"，网页标题与产品文档使用"萤火写作"，存在混用。建议统一对外品牌名（建议以 `novel-website/PRODUCT.md` 为准），并扫描全仓替换。

### 3-2 残留旧版 toast
`kongzhitai/scripts/features/legacy-chunk-06.js:18` 仍含旧版"Demo演示未接后台"toast 逻辑，可能与现登录链路冲突。建议删除该文件或确认其已废弃、不被任何入口引用。

### 3-3 旧版入口文件
`novel-website/index_v2.html` 疑似旧版落地页入口。建议确认是否仍被引用，若已无路由指向则删除，避免线上误访问。

---

## 4. 建议执行顺序

按"先补断点 → 再兑现占位 → 最后增强"的依赖关系推荐节奏，不绑死具体时间。

### 阶段一：补断点（P0 全部）
- P0-1 新建章节/分卷 UI 入口
- P0-2 Word 导出 UI 按钮
- P0-3 灵感币接真实数据
- P0-4 设定面板接通

> 依赖：P0-4 可能需要先核对后端 `Project.settings` JSON schema，再决定是否补字段。其余三项互不依赖，可并行。

### 阶段二：兑现或下线占位（P1）
- P1-1 数据分析页（兑现 or 隐藏）
- P1-2 自动化页（兑现 or 隐藏）
- P1-3 导入旧书

> 依赖：建议先做"是否兑现"的产品决策，决策为"下线"的项工作量立刻归零。导入旧书与 P0-1 共享章节创建逻辑，建议在 P0-1 之后做。

### 阶段三：质量增强（P2）
- P2-2 Agent SSE 真实流式
- P2-1 RAG 向量检索
- P2-3 趋势爬虫扩分类

> 依赖：三者互相独立。SSE 流式改完后再做向量检索，可避免 Agent 推理期间反复触发 RAG 的并发压力测试干扰。爬虫扩分类可随时插队。

### 阶段四（远期）：商业化前置（P3）
- 等 PRODUCT.md 商业化阶段启动后再排期。

---

## 5. 工作量图例

| 标记 | 含义 |
|---|---|
| **S** | 半天内可完成 |
| **M** | 1–3 个工作日 |
| **L** | 3–7 个工作日 |
| **XL** | 周以上（跨迭代） |

> 以上估时为**粗估**，基于代码现状的直观判断，非交付承诺。实际排期请结合个人节奏、联调成本与回归测试时间复核。

---

## 引用核查清单

写文档时已逐条核对以下文件:行号，均可点击核查：

- `novel-website/kongzhitai/src/dashboard-home.js:228` — 灵感币硬编码
- `novel-website/kongzhitai/src/dashboard-home.js:389` — 导入旧书 toast
- `novel-website/kongzhitai/src/dashboard-pages.js:456` — 自动化占位
- `novel-website/kongzhitai/src/main.js:785` — 设定项未接入 toast
- `novel-website/kongzhitai/src/editor.js` — 设定面板渲染
- `novel-website/kongzhitai/src/services/api.js:398` — exportWord 封装
- `novel-website/kongzhitai/src/dashboard-store.js` — 无 createChapter/Volume
- `novel-website/backend/app/api/users.py:57` — mock 支付
- `novel-website/backend/app/api/agent.py:157` — SSE 内存合成
- `novel-website/backend/app/services/rag_service.py:12` — 关键词检索
- `novel-website/backend/app/services/crawler.py:59-124` — 趋势爬虫分类
- `novel-website/kongzhitai/scripts/features/legacy-chunk-06.js:18` — 旧版 toast
- `novel-website/index_v2.html` — 旧版入口
