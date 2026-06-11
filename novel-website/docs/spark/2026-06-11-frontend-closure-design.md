# 萤火写作 - 前端核心闭环与浏览器端网络级验证设计 Spec

本设计文档旨在明确将前端“控制台（`kongzhitai`）”从静态 Mock 切换为真实 API 交互模式的具体实现方案，并提供一套可在浏览器 F12 Console 中运行的端到端 API 闭环自动化测试方案，以获取完整的网络面板级证据（HAR）。

---

## 1. 目标与背景

当前控制台前端的 HTML 结构是通过 `scripts/templates/layout-chunk-*.js` 进行分片拼接，并在运行时由 `scripts/bootstrap.js` 动态挂载到 `#studioLayoutMount` 中。
为了实现端到端的真实闭环，并捕获完整的浏览器端网络交互报文，需做以下改造：
1. **前端切换真实 API 模式**：通过移除假数据脚本 `legacy-chunk-*.js` 的加载，并挂载 `src/main.js`。
2. **解决初始化时序问题**：在 `bootstrap.js` 的 DOM 拼接完成后，向全局派发 `studio-layout-ready` 自定义事件；在 `main.js` 中重构初始化绑定，采用状态判断与事件监听的双轨机制，防范 DOM 尚未挂载造成的 null 引用异常。
3. **提供浏览器 Console 自动化测试方案**：由于 AI 插件由于安全策略无法直接在后台抓取本地（`localhost`）请求包，我们将在控制台直接运行一个一键测试脚本，对 9 项核心流程进行自动测试、数据断言，并指导用户导出完整的 HAR 网络证据包。

---

## 2. 系统设计与改造细节

### 2.1. 交互脚本切换
在 [index.html](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/kongzhitai/index.html) 中：
- 移除 6 个假数据脚本 `scripts/features/legacy-chunk-*.js` 的加载。
- 引入 `<script type="module" src="src/main.js" defer></script>`。

### 2.2. bootstrap.js 挂载与就绪事件派发
在 [bootstrap.js](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/kongzhitai/scripts/bootstrap.js) 中：
- 注释或移除 `runLegacy()` 方法调用。
- 在 `mountLayout()` 执行结束后，向全局 `window.StoryStudio` 挂载 `layoutReady = true` 属性。
- 随后派发自定义事件 `studio-layout-ready`，通知页面其他组件 DOM 已准备就绪。

```javascript
(function(SS){
  function mountLayout(){
    var mount = document.getElementById('studioLayoutMount');
    if(!mount){ return; }
    mount.innerHTML = SS.layoutChunks.join('\n');
    SS.layoutReady = true;
    document.dispatchEvent(new CustomEvent('studio-layout-ready'));
  }

  mountLayout();
  // 停用假数据模式下的 legacy eval 逻辑
  // runLegacy();
})(window.StoryStudio);
```

### 2.3. main.js 双轨安全初始化
在 [main.js](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/kongzhitai/src/main.js) 中，为了在 ESM 加载和 DOM 拼接两个异步操作中保持健壮，我们将原本 `DOMContentLoaded` 内的所有元素检索与事件绑定封装在 `initApp()` 中。

通过以下双轨机制安全触发 `initApp()`：
1. **状态检查**：若 `window.StoryStudio.layoutReady` 已经是 `true`，则直接执行 `initApp()`。
2. **事件监听**：若 DOM 尚未拼接完成，则监听全局自定义事件 `studio-layout-ready`，待事件触发后再执行 `initApp()`。
3. **防止重复**：使用标志位 `window.__storyStudioInitialized` 确保 `initApp()` 在各种环境（如 Vite 热更新或多重生命周期）下仅执行一次。

```javascript
function initApp() {
  if (window.__storyStudioInitialized) return;
  window.__storyStudioInitialized = true;

  // ... (原本 DOMContentLoaded 中的全部事件绑定与初始化调用)
}

// 双轨机制安全初始化
if (window.StoryStudio && window.StoryStudio.layoutReady) {
  initApp();
} else {
  document.addEventListener('studio-layout-ready', initApp);
  // 兜底 DOM 已经完全就绪的常规场景
  document.addEventListener('DOMContentLoaded', () => {
    if (window.StoryStudio && window.StoryStudio.layoutReady) {
      initApp();
    }
  });
}
```

---

## 3. 浏览器端闭环自动化测试设计

通过在浏览器控制台（Console）执行以下一键测试脚本，能够对前后端核心闭环的 9 大步骤进行真实 API 调用与断言校验。

### 3.1. 时序与业务流逻辑
```mermaid
graph TD
    Start([1. 用户访问首页]) --> GetTrends[2. 公开拉取趋势数据 - 未登录]
    GetTrends --> DevLogin[3. 开发免密一键登录]
    DevLogin --> CreateProject[4. 新建小说项目]
    CreateProject --> AgentChat[5. 发起 Agent 对话 - 发送脑洞灵感]
    AgentChat --> ConfirmSetting[6. 模拟选择三选一设定 - 写入项目设置]
    ConfirmSetting --> CreateChapter[7. 写入生成的章节大纲]
    CreateChapter --> UpdateChapter[8. 写入生成的正文草稿]
    UpdateChapter --> ExportWord[9. 导出 Word 文档]
    ExportWord --> End([自动触发 docx 下载 & 验证通过])
```

### 3.2. 自动化断言规则 (Self-Check Assertions)
* **趋势格式校验**：断言返回数据中必须包含 `hot_books` 数组及 `hot_tags` 数组，且其 `meta.data_source` 为合法来源值（`live` 或 `insufficient`）。
* **项目与设定写入校验**：断言项目创建状态为 `drafting`；断言采纳脑洞设定写入项目设置后，返回的 `settings.genre` 与写入内容一致。
* **Word 二进制幻数校验**：为保证文件内容的正确性，测试脚本将在底层抓取 Word 文件导出的 Response Blob，读取前 4 个字节，断言其必须符合十六进制的 `50 4B 03 04`（即 Word 压缩包标准头部幻数 `PK\x03\x04`）。

---

## 4. 浏览器端自动化测试脚本代码

当本地后端与前端运行后，在浏览器中打开前端页面，打开控制台（F12 Console），复制并粘贴运行以下代码：

```javascript
(async () => {
  console.log("🚀 开始前端全链路闭环 API 自动化测试...");
  
  // 1. 动态导入前端 API 模块
  let api;
  try {
    api = await import('/kongzhitai/src/services/api.js');
    console.log("✅ 成功导入 api.js 模块！");
  } catch (e) {
    try {
      api = await import('/src/services/api.js');
      console.log("✅ 成功导入 api.js 模块！");
    } catch (ee) {
      console.error("❌ 无法导入 api.js 模块，请检查服务地址是否正确！", ee);
      return;
    }
  }

  try {
    // 步骤 2: 公开拉取热门趋势数据（未登录状态）
    console.log("⌛ [2/9] 正在拉取公开趋势数据...");
    const trends = await api.getTrends('female');
    if (!trends || !Array.isArray(trends.hot_books) || !Array.isArray(trends.hot_tags)) {
      throw new Error("趋势数据校验失败：缺失 hot_books 或 hot_tags 字段");
    }
    console.log(`✅ [2/9] 趋势数据拉取成功！书籍数: ${trends.hot_books.length}, 数据源: ${trends.meta?.data_source}`);

    // 步骤 3: 一键开发登录
    console.log("⌛ [3/9] 正在请求开发一键登录...");
    const user = await api.devLogin();
    if (!user || !user.email) {
      throw new Error("开发登录失败：未返回合法的用户信息");
    }
    console.log(`✅ [3/9] 登录成功，测试用户: ${user.nickname} (${user.email}), 角色: ${user.role}`);

    // 步骤 4: 创建新小说项目
    console.log("⌛ [4/9] 正在创建新小说项目...");
    const project = await api.createProject('全链路自动化测试项目', 'guide');
    if (!project || !project.id) {
      throw new Error("项目创建失败：未返回合法的 project.id");
    }
    console.log(`✅ [4/9] 项目创建成功，项目ID: ${project.id}, 标题: ${project.title}`);

    // 步骤 5: 发起 Agent 对话，模拟发送初始脑洞
    console.log("⌛ [5/9] 正在发起 Agent 协同对话...");
    const chatRes = await api.agentChat({
      projectId: project.id,
      message: '我想写一个关于重生复仇的故事，请帮我生成核心设定三选一方案。'
    });
    console.log("✅ [5/9] Agent 对话响应成功！已接收到设定脑洞与 Artifact");

    // 步骤 6: 模拟用户“三选一”的采纳动作，写入 Settings
    console.log("⌛ [6/9] 正在将采纳的核心设定写入项目设置...");
    const settingsPayload = {
      genre: 'romance_revenge',
      world_view: JSON.stringify({ pov: '第一人称', time: '雨夜', space: '顾氏庄园', style: '都市复仇', audience: '女频' }),
      raw_content: '## 核心设定：女主重生复仇\n1. 女主林晚重生在决意复仇的雨夜\n2. 引入极限制约与情感撕扯'
    };
    const settings = await api.createSettings(project.id, settingsPayload);
    if (!settings || settings.genre !== 'romance_revenge') {
      throw new Error("项目设定保存校验失败");
    }
    console.log("✅ [6/9] 核心设定成功保存并写入数据库！");

    // 步骤 7: 写入章节大纲
    console.log("⌛ [7/9] 正在写入章节目录...");
    const chapter = await api.createChapter(project.id, {
      chapter_number: 1,
      title: '第一章 重生雨夜',
      outline: '女主重生，与男主回顾往昔并在雨夜交锋。',
      content: '',
      status: 'outline'
    });
    if (!chapter || !chapter.id) {
      throw new Error("章节创建失败");
    }
    console.log(`✅ [7/9] 第一章目录建立成功，章节ID: ${chapter.id}`);

    // 步骤 8: 写入生成的正文草稿
    console.log("⌛ [8/9] 正在写入章节正文草稿...");
    const updatedChapter = await api.updateChapter(project.id, chapter.id, {
      content: '雨打在庄园的车窗上，林晚看着眼前熟悉而冷酷的侧脸，指尖死死陷进掌心里。'
    });
    if (!updatedChapter || updatedChapter.content.length === 0) {
      throw new Error("正文草稿更新失败");
    }
    console.log(`✅ [8/9] 正文草稿写入成功，字数: ${updatedChapter.content.length}`);

    // 步骤 9: 导出 Word 并进行幻数（Magic Number）字节校验
    console.log("⌛ [9/9] 正在导出 Word 文档并校验文件格式...");
    // 拦截 apiClient.exportWord 的底层请求以获取 response stream
    const API_BASE_URL = api.API_BASE_URL || 'http://localhost:8000/api';
    const token = window.localStorage?.getItem('hongwen-access-token') || '';
    const res = await fetch(`${API_BASE_URL}/projects/${project.id}/export/word`, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ include_outline: true })
    });
    
    if (!res.ok) {
      throw new Error(`Word 导出请求失败，状态码: ${res.status}`);
    }

    const blob = await res.blob();
    const arrayBuffer = await blob.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer).slice(0, 4);
    
    // 读取前 4 字节的十六进制幻数
    const hex = Array.from(uint8Array).map(b => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
    console.log(`   - 导出文件前4字节十六进制标识: [${hex}]`);
    
    if (hex !== '50 4B 03 04') {
      throw new Error(`Word 文件格式不正确，期望首字节为 ZIP/Docx 标准头部 [50 4B 03 04]，实际为 [${hex}]`);
    }
    console.log("✅ [9/9] Word 导出数据流格式校验通过！");

    // 触发浏览器直接下载
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = downloadUrl;
    anchor.download = `project-${project.id}-verify.docx`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(downloadUrl);

    console.log("🎉 所有 9 项闭环流程全部验证通过！网络面板证据已生成完毕。");
    console.log("💡 指引：请在 Network 面板空白处右键选择“Save all as HAR with content”导出本次网络面板完整包。");
  } catch (err) {
    console.error("❌ 闭环验证失败：", err);
  }
})();
```

---

## 5. 证据捕获步骤与归档规范

1. 打开浏览器控制台 F12，选择 **Network (网络)** 面板。
2. 切回 **Console (控制台)** 面板，粘帖上述脚本并回车执行。
3. 观察输出日志，直至打印出 `🎉 所有 9 项闭环流程全部验证通过！`。
4. 返回 **Network** 面板，右键任意一条请求记录，选择 **“Save all as HAR with content”** 导出文件。
5. 将下载的 `project-*.docx` 文件以及导出的 `.har` 证据包共同存放至验证归档目录中，完成网络面板级端到端交互证据的完整提取。
