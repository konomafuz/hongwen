# 恢复前端精美UI与双轨Fallback机制设计文档

本设计文档旨在将先前精心雕琢的控制台 UI（存在于 `hongwen - 副本` 的打包产物中）恢复到主项目中，并在连接真实 API 时保持这套精美的 UI，同时通过“混合双轨 Fallback 机制”解决数据为空或后端离线时整个首页光秃空白的问题。

## 目标与范围

1. **新书起笔/导入**：左侧侧边栏引入不对称双按钮；
2. **偏好选择**：首页顶部引入双层“受众选择”与“创作形式”；
3. **推演输入框**：支持多行展开、附件图标、`AI推演模式`选项以及右下角的高亮发送按钮；
4. **数据卡片与脑洞**：恢复今日题材灵感卡片网格（5列布局）、脑洞排行榜列表；
5. **初始化生命周期**：解决后端未启动时首页不渲染的 Bug，实现离线/空数据时的自动降级 fallback。

## 方案设计

### 1. 结构与样式搬迁 (HTML & CSS Skeleton)

将 `hongwen - 副本/novel-website/dist/kongzhitai/index.html` 中的华丽 HTML 框架反向移植并解构至主项目的 layout 模板中：
* **`layout-chunk-01.js`**：
  替换原有单长条新建项目按钮为：
  ```html
  <div class="new-project-box" style="display: flex; gap: 8px; padding: 0 16px; margin-bottom: 8px; width: 100%; box-sizing: border-box;">
    <button class="btn-new-project" id="btnNewBook" ...>+新书起笔</button>
    <button class="btn-import-project" id="btnImportBook" ...>📥导入</button>
  </div>
  ```
* **`layout-chunk-02.js`**：
  - 更新首页为 `welcome-section` 居中欢迎标语。
  - 增加受众选择、创作形式面板（带 `♀女频` / `♂男频` 图标，及5种创作形式格式）。
  - 更新输入区为 `glowing-input-container`，带附件按钮及 `AI 推演模式` 控制器。
  - 将今日题材灵感卡片网格 `#recGrid` 的样式适配为 5 列布局（`grid-template-columns: repeat(5, 1fr)`）。
  - 更新右侧 `#trendingList` 及其滚动通知卡片。

### 2. 双轨 Fallback 数据流 (Data Flow)

* **`trendsStore.js` 适配**：
  - 在 `hasLiveTrendData` 中移除对 `data_source` 必须为 `'live'` 的判断，使 Mock 假数据源也能够被判定为健康并展示。
  - 在 `loadTrends` 及 `refreshTrends` 方法中捕获异常。当 API 连接异常，或者返回的 `hot_books` 数组为空时，自动 Fallback 至本地静态数据 `getMockTrends(gender)` 并标记其 `meta.healthy = true` 以触发渲染。
* **`main.js` 生命周期优化**：
  - 在 `initApp` 流程的底部，无论 `apiClient.initAuth()` 执行成功（成功登录）还是报错（连接异常/未连接后端），均要调用 `loadOrCreateDefaultProject()`。
  - 即使处于离线演示模式，也能立即渲染默认的 Mock 华丽卡片，确保页面时刻饱满。

## 验证与测试计划

1. **本地无后端冷启动**：关闭 FastAPI 后端，直接刷新前端控制台，应显示图二华丽完整的 Mock 界面与用户名 `"未登录"` 或 `"Developer"`；
2. **启动后端登录联调**：开启 FastAPI 后端，使用真实账号（如“林深不知处”）登录，左下角展示用户头像及真实角色徽章。Trends 在后端空数据时应渲染默认卡片，若后端填充了数据应无缝替换。
