# 萤火写作 - 前端核心闭环设计 Spec

本设计文档记录控制台（`kongzhitai`）从静态 Mock 演示模式切换到真实 API 交互模式的方案与验收标准。当前入口切换已经完成：页面不再加载 `scripts/features/legacy-chunk-*.js` 静态假数据控制器，模板仍由 `scripts/templates/layout-chunk-*.js` 拼接并通过 `scripts/bootstrap.js` 挂载，真实交互逻辑由 `src/main.js` 及其配套的 `src/services/api.js` 执行。

---

## 1. 目标与背景

控制台前端的 HTML 结构仍通过 `scripts/templates/layout-chunk-*.js` 分片拼接，并由 `scripts/bootstrap.js` 动态挂载到 `#studioLayoutMount`。此前页面还会加载 `scripts/features/legacy-chunk-*.js` 并通过 `eval` 执行静态假数据逻辑，导致已有的真实 API 通信代码闲置。

当前已完成的核心入口改造如下：
1. **停用 Mock 控制器**：页面已移除 `legacy-chunk-*.js` 的加载，`bootstrap.js` 不再执行 legacy eval 逻辑。
2. **挂载真实主逻辑**：页面已在模板挂载脚本之后加载 `<script type="module" src="src/main.js" defer></script>`。
3. **保留现有模板机制**：暂不重写 `layout-chunk-*` 模板，不改动视觉结构和 DOM 骨架来源。

后续目标不是继续扩大初始化机制，而是验证真实网络请求是否能贯通登录、项目、趋势、Agent 协同、章节更新与 Word 导出。

---

## 2. 当前实现状态

### 2.1. 入口脚本顺序

`kongzhitai/index.html` 当前脚本顺序应保持为：

```html
<script type="module" src="scripts/core/namespace.js" defer></script>
<script type="module" src="scripts/core/state.js" defer></script>
<script type="module" src="scripts/templates/layout-chunk-01.js" defer></script>
<script type="module" src="scripts/templates/layout-chunk-02.js" defer></script>
<script type="module" src="scripts/templates/layout-chunk-03.js" defer></script>
<script type="module" src="scripts/templates/layout-chunk-04.js" defer></script>
<script type="module" src="scripts/bootstrap.js" defer></script>
<script type="module" src="src/main.js" defer></script>
```

这保证模板 chunks 先注册，`bootstrap.js` 先挂载页面骨架，`src/main.js` 再注册真实交互逻辑。当前真实闭环不依赖新增 `layoutReady`、`studio-layout-ready` 或 `window.__storyStudioInitialized` 机制。

### 2.2. 初始化机制

`src/main.js` 仍使用 `DOMContentLoaded` 作为初始化入口。由于 `index.html` 中 `src/main.js` 位于 `bootstrap.js` 之后，并且二者均为 defer/module 脚本，当前脚本顺序已经能满足 DOM 骨架先挂载、交互逻辑后绑定的需求。

如果后续出现更复杂的异步模板加载、热更新重复初始化或多入口复用问题，可以再把 `layoutReady` / `studio-layout-ready` / 初始化幂等标记作为增强项单独设计；它们不是本次真实闭环的必要改造。

### 2.3. API 基础配置

`src/services/api.js` 默认使用 `http://localhost:8000/api`，并支持通过 `localStorage` 中的 `hongwen-api-base-url` 覆盖后端地址。闭环验收时应连接本地真实后端，而不是静态假数据或 Mock auth。

---

## 3. 闭环验证流程

在切换到真实 API 交互模式后，需要通过浏览器网络请求验证以下流程。

### 3.1. 自动登录与开发免密登录

- 启动后端服务 `http://localhost:8000`，确认 `/api/health` 可访问。
- 打开控制台页面，验证启动时会通过 `GET /api/users/me` 尝试恢复会话。
- 如果没有已登录会话，点击控制台的“开发一键登录”按钮，验证会请求 `POST /api/auth/dev-login` 并成功进入登录态。

### 3.2. 真实趋势数据拉取与刷新

- 首页渲染时，验证会调用 `GET /api/trends` 获取真实趋势数据。
- 点击“刷新”按钮，验证会触发 `POST /api/trends/refresh`，并在成功后重绘趋势榜单。
- 验收重点是网络面板中出现真实 `/api/trends` 请求，而不是仅渲染本地静态数据。

### 3.3. 创建项目与写入设定

- 在首页输入灵感或点击趋势卡片填充灵感后，点击“一键开始创作”。
- 验证会调用 `POST /api/projects` 在数据库中创建项目，并切换到项目工作台。
- 进入工作台后，在 Agent 对话栏发起对话，验证会调用 `POST /api/agent/chat`，并接收后端返回的协同生成结果。
- 设定写入应区分创建与更新：首次写入使用 `POST /api/projects/{id}/settings`，已有设置更新使用 `PUT /api/projects/{id}/settings`。

### 3.4. 大纲、正文与 Word 导出

- 生成或编辑章节内容时，验证章节更新会请求 `PUT /api/projects/{id}/chapters/{chapter_id}`。
- 点击导出 Word 按钮，验证会向 `POST /api/projects/{project_id}/export/word` 发起请求，并触发 `.docx` 文件下载。

---

## 4. 风险与验收要求

- **后端服务依赖**：真实闭环必须依赖本地后端运行。若后端未启动，前端应显示合理的连接失败提示，而不是静默回到假数据。
- **Mock fallback 边界**：`VITE_ENABLE_MOCK_FALLBACK` 不是通用 API 降级开关，主要影响开发登录失败后的 Mock auth 路径；项目、趋势、Agent、章节和导出不应被视为可自动 Mock 的闭环。
- **验收环境要求**：闭环验收时应关闭 `VITE_ENABLE_MOCK_FALLBACK`，或至少确认没有进入 `hongwen-auth-mode=mock`。
- **网络请求证据**：验收必须在浏览器网络面板或等价日志中看到真实请求：`/api/users/me`、`/api/auth/dev-login`、`/api/projects`、`/api/trends`、`/api/agent/chat`、`/api/projects/{id}/chapters/{chapter_id}`、`/api/projects/{project_id}/export/word`。

