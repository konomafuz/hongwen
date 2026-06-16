# Website 问题修复计划

## 概述

对 `novel-website` 项目中已识别的 6 个问题进行修复，优先级从 P0 到 P2。

---

## 问题分析

### [P0] bootstrap.js eval + legacy chunks 转义问题

**现状**：
- [bootstrap.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/bootstrap.js) 通过 `SS.legacyChunks.join('\n')` 拼接所有 legacy chunk 代码，再用 `eval` 执行。
- 每个 legacy chunk 使用 `String.raw` 模板标签包裹 JS 代码，内部所有模板字面量（`` ` `` 和 `${}`）被转义为 `\`` 和 `\$`。
- [bootstrap.js:10](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/bootstrap.js#L10) 用 `replace(/\\`/g, '`')` 和 `replace(/\\\$/g, '$')` 尝试还原，但拼接后的代码仍存在语法错误（SyntaxError: Invalid or unexpected token）。

**根因**：
1. `String.raw` 保留所有反斜杠为字面量，但代码中除了 `\`` 和 `\$` 外，还有 `\n`、`\/` 等转义序列。`replace` 只处理了 `\`` 和 `\$`，其他转义序列在 `eval` 时可能产生意外行为。
2. 多个 chunk 拼接时，chunk 边界处可能产生非法语法（例如一个模板字面量被拆分到两个 chunk 中）。
3. `eval` 本身是安全风险，且无法利用浏览器的模块缓存和 source map。

**修复方案**：废弃 `eval` + `String.raw` 架构，改用 ES Module 方式加载。

### [P1] 官网锚点链接无目标元素

**现状**：在 [index.html](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/index.html) 中存在以下锚点链接，但页面中没有对应的 `id` 元素：

| 行号 | 链接 | 用途 |
|------|------|------|
| 81 | `#login` | 导航栏登录按钮 |
| 533, 551, 568 | `#subscribe` | 价格方案订阅按钮 |
| 585 | `#join-community` | 社区加入按钮 |
| 588 | `#forums` | 浏览热门讨论 |
| 616 | `#core-functions` | Footer 产品特性链接 |

**修复方案**：为每个锚点添加对应的目标元素，或改为 JavaScript 事件处理。

### [P1] viewEmotions 视图不可达

**现状**：
- [legacy-chunk-02.js:321](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-02.js#L321) 的路由逻辑支持 `route === 'emotions'` 并调用 `switchView('viewEmotions')` 和 `renderEmotions()`。
- [layout-chunk-01.js:101-120](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/templates/layout-chunk-01.js#L101-L120) 的左侧导航模板中有 `data-route="concept"`、`"characters"`、`"worldview"`、`"conflicts"`，但**没有** `data-route="emotions"` 的按钮。
- [layout-chunk-03.js:54](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/templates/layout-chunk-03.js#L54) 中 `viewEmotions` 的 DOM 模板存在。

**修复方案**：在左侧导航模板中添加 `data-route="emotions"` 的情绪基调按钮。

### [P1] 模板 ID 与脚本引用失配（死代码）

**现状**：脚本引用了以下 DOM ID，但模板中不存在：

| 脚本位置 | 引用的 ID | 说明 |
|----------|-----------|------|
| [legacy-chunk-02.js:18](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-02.js#L18) | `outlineSourceTitle` | 大纲源标题 |
| [legacy-chunk-02.js:19](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-02.js#L19) | `outlineSourceContent` | 大纲源内容 |
| [legacy-chunk-02.js:20](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-02.js#L20) | `bodySourceTitle` | 正文源标题 |
| [legacy-chunk-02.js:21](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-02.js#L21) | `bodySourceContent` | 正文源内容 |
| [legacy-chunk-06.js:74](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-06.js#L74) | `paneOutlineSource` | 右侧栏大纲选项卡面板 |
| [legacy-chunk-06.js:75](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-06.js#L75) | `paneBodySource` | 右侧栏正文选项卡面板 |

**修复方案**：在右侧栏模板中添加缺失的 DOM 结构，或移除死代码引用。

### [P2] Demo 前端未接后端 API

**现状**：
- [legacy-chunk-03.js:373](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-03.js#L373) 的 `generateNextStep()` 函数使用前端拼接文案模拟 AI 生成，没有真实的 API 调用。
- 整个 `scripts/features/` 目录下没有 `fetch`/`axios`/`XMLHttpRequest` 调用。
- 后端 `backend/` 目录已有 FastAPI 项目（含 `ai_service.py`、`rag_service.py` 等），但前端未对接。

**修复方案**：暂不修复（Demo 阶段可接受），但需记录为已知限制。

### [P2] eval + innerHTML 安全风险

**现状**：
- [bootstrap.js:10](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/bootstrap.js#L10) 使用 `eval` 执行拼接后的代码。
- [legacy-chunk-03.js:270](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-03.js#L270) 等多处使用 `innerHTML` 注入用户输入文本（如聊天消息、关键词标签）。
- [legacy-chunk-06.js:122](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-06.js#L122) 使用 `innerHTML` 注入关键词标签。

**修复方案**：P0 修复后 `eval` 自然消除；`innerHTML` 改为 `textContent` + `createElement` 方式。

---

## 修复步骤

### Step 1: [P0] 废弃 eval + String.raw 架构，改用 ES Module

**涉及文件**：
- [bootstrap.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/bootstrap.js)
- [legacy-chunk-01.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-01.js) ~ [legacy-chunk-06.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-06.js)
- [layout-chunk-01.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/templates/layout-chunk-01.js) ~ [layout-chunk-04.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/templates/layout-chunk-04.js)
- [namespace.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/core/namespace.js)
- [state.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/core/state.js)
- [kongzhitai/index.html](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/index.html)

**具体操作**：

1. **将 layout chunks 合并为一个 HTML 模板文件**（或直接内联到 `index.html` 的 `#studioLayoutMount` 中）：
   - 将 `layout-chunk-01.js` ~ `layout-chunk-04.js` 中的 HTML 模板字符串提取出来，合并到 `kongzhitai/index.html` 的 `<div id="studioLayoutMount">` 中。
   - 删除 `scripts/templates/` 目录下的 4 个 layout chunk 文件。

2. **将 legacy chunks 转换为 ES Module**：
   - 将 `legacy-chunk-01.js` ~ `legacy-chunk-06.js` 合并为一个 ES Module 文件 `scripts/app.js`。
   - 移除 `String.raw` 包裹，直接编写标准 JavaScript 代码。
   - 移除 `(function(SS){ ... })(window.StoryStudio)` IIFE 包裹，改用 `export` 和 `import`。

3. **修改 bootstrap.js**：
   - 移除 `mountLayout()` 和 `runLegacy()` 函数。
   - 改为从 `src/main.js` 导入应用逻辑。

4. **修改 `src/main.js`**：
   - 添加 `import '../scripts/app.js'` 或直接包含应用初始化逻辑。

5. **清理**：
   - 删除 `scripts/core/namespace.js` 和 `scripts/core/state.js`（不再需要）。
   - 删除 `scripts/check-constraints.js`（如果不再使用）。

### Step 2: [P1] 修复锚点链接

**涉及文件**：
- [index.html](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/index.html)

**具体操作**：

1. **`#login`（line 81）**：改为 JavaScript 处理，或添加登录弹窗的 id。建议改为 `<a href="javascript:void(0)" id="nav-login" class="nav-link nav-login">登录</a>` 并在 `landing.js` 中添加点击事件处理。

2. **`#subscribe`（lines 533, 551, 568）**：改为指向 `#pricing`（价格方案区域已有 id），或添加 `id="subscribe"` 的目标元素。建议改为 `href="#pricing"`。

3. **`#join-community`（line 585）**：改为指向 `#community`（社区区域已有 id），或添加 `id="join-community"` 的目标元素。建议改为 `href="#community"`。

4. **`#forums`（line 588）**：改为 JavaScript 处理，或添加 `id="forums"` 的目标元素。建议改为 `href="#community"` 或 `javascript:void(0)`。

5. **`#core-functions`（line 616）**：改为指向 `#features`（核心功能区域已有 id），或添加 `id="core-functions"` 的目标元素。建议改为 `href="#features"`。

### Step 3: [P1] 添加 viewEmotions 导航入口

**涉及文件**：
- [layout-chunk-01.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/templates/layout-chunk-01.js)（如果 Step 1 已合并模板，则修改合并后的文件）

**具体操作**：

在 `data-route="conflicts"` 按钮之后添加情绪基调按钮：
```html
<button class="nav-item-btn" data-route="emotions" aria-label="情绪基调">
  <svg class="nav-item-icon" ...>
    <!-- 心形/情绪图标 -->
  </svg>
  <span class="nav-item-text">情绪基调</span>
  <span class="nav-item-badge">4</span>
</button>
```

### Step 4: [P1] 修复模板 ID 失配

**涉及文件**：
- [layout-chunk-03.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/templates/layout-chunk-03.js)（右侧栏模板）
- [legacy-chunk-02.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-02.js)
- [legacy-chunk-06.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-06.js)

**具体操作**：

1. **在右侧栏模板中添加大纲/正文选项卡面板**：
   - 在 `sidebar-right-studio` 中添加选项卡切换按钮（大纲原文 / 正文原文）。
   - 添加 `id="paneOutlineSource"` 和 `id="paneBodySource"` 的面板容器。
   - 添加 `id="outlineSourceTitle"`、`id="outlineSourceContent"`、`id="bodySourceTitle"`、`id="bodySourceContent"` 元素。

2. **或者移除死代码**：
   - 如果右侧栏不需要大纲/正文选项卡，则移除 `legacy-chunk-06.js` 中选项卡切换逻辑和 `legacy-chunk-02.js` 中对这些 ID 的引用。

**建议**：采用方案 1，因为右侧栏的"正文内容"查看器功能是有价值的，添加选项卡可以让用户在大纲和正文之间切换。

### Step 5: [P2] 记录 Demo 状态

**涉及文件**：
- 无需修改代码

**具体操作**：
- 在项目 README 或开发文档中记录已知限制。
- 在 `legacy-chunk-03.js` 的 `generateNextStep()` 函数中添加注释标记 Demo 状态。

### Step 6: [P2] 修复 innerHTML 安全风险

**涉及文件**：
- [legacy-chunk-03.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-03.js)
- [legacy-chunk-06.js](file:///Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts/features/legacy-chunk-06.js)

**具体操作**：

1. **`appendUserMessage()` 和 `appendAgentMessage()`**（legacy-chunk-03.js:266-320）：
   - 使用 `document.createElement()` + `textContent` 替代 `innerHTML` 设置用户输入文本。
   - 对于需要 HTML 结构的部分（如分支选择卡片），使用 `createElement` 构建 DOM 树。

2. **关键词标签添加**（legacy-chunk-06.js:122）：
   - 使用 `textContent` 替代 `innerHTML` 设置标签文本。

---

## 验证步骤

1. **P0 验证**：
   - 打开浏览器控制台，确认无 `SyntaxError`。
   - 确认写作台所有交互功能正常（视图切换、AI 对话、大纲导航等）。

2. **P1 锚点验证**：
   - 点击所有锚点链接，确认页面滚动到正确位置或触发正确行为。
   - 确认无控制台错误。

3. **P1 viewEmotions 验证**：
   - 进入工作室模式后，确认左侧导航出现"情绪基调"按钮。
   - 点击后确认切换到情绪视图并渲染数据。

4. **P1 模板 ID 验证**：
   - 确认右侧栏选项卡切换功能正常。
   - 确认大纲/正文内容正确显示。

5. **P2 安全验证**：
   - 在聊天输入框中输入 `<script>alert('xss')</script>`，确认不会执行脚本。

---

## 决策记录

| 决策 | 选项 | 选择理由 |
|------|------|----------|
| P0 架构改造 | 废弃 eval + String.raw → ES Module | 消除安全风险、语法错误、提升可维护性 |
| P1 锚点修复 | 指向已有 id 区域 | 最小改动，保持语义化锚点 |
| P1 模板 ID | 添加缺失的 DOM 结构 | 保留功能完整性 |
| P2 API 对接 | 暂不修复 | Demo 阶段可接受，后端已存在但对接需额外设计 |
