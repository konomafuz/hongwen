# 前端 UI 精密复刻与样式全盘对齐设计规格书

本规格书详细说明了如何通过自动化脚本，将备份项目（`hongwen - 副本`）中打包好的 `dist/kongzhitai/index.html` 核心 UI 结构与核心样式系统 `tokens.css` 完美迁移复刻回主项目，确保控制台在连接真实 API 和 Fallback 离线模式下，都能以 100% 像素级原装华丽的视觉效果运行，且完全避免手动修改造成的嵌套标签白屏 Bug。

## 1. 目标与成功指标

* **UI 100% 还原**：首页“受众选择（独立 SVG 按钮）”、“创作形式（5个选项）”、发光多行推演输入面板（带附件及 AI 模式按钮）、今日题材（5 列彩卡网格）完美还原。
* **样式 100% 对齐**：直接采用备份中已经合并的 98KB 的 Vanilla CSS 核心样式库 `tokens.css`，彻底解决目前主项目可能缺失部分新样式类的问题。
* **接口与逻辑无损**：前后台所有通信 API、DOM 事件绑定 and Fallback 数据流逻辑正常运行，JS 无任何空指针或挂载异常报错。

---

## 2. 方案细节

### 2.1 自动化精密切片注入
我们将在 `scratch/sync_dist_ui.js` 中编写一个 Node 脚本，直接读取并对齐 `c:/Users/xiong/AIcode/yinghuo/hongwen - 副本/novel-website/dist/kongzhitai/index.html`，提取 `<div class="studio-layout">` 到 `<div class="toast-container" id="toastContainer"></div>` 之间的完整内容，并在以下三个切分点分割：

1. **切分点 1（Chunk 1 与 Chunk 2 交界）**：
   * **匹配串**：`返回首页          </button>`
   * **输出**：前半部分（包含 `返回首页`）归于 `layout-chunk-01.js`，后半部分以 `          </button>` 开头归于 `layout-chunk-02.js`。
2. **切分点 2（Chunk 2 与 Chunk 3 交界）**：
   * **匹配串**：`viewWorkspace` 结尾处的三个闭合 `div`：
     ```html
               </div>
             </div>
           </div>
     ```
     （即 `<!-- VIEW B: CHARACTERS LIST VIEW -->` 上方）。
   * **输出**：在 `</div>\r\n        </div>` 之后切断。前半部分归入 `layout-chunk-02.js`，后半部分以 `        </div>` 开头归入 `layout-chunk-03.js`。
3. **切分点 3（Chunk 3 与 Chunk 4 交界）**：
   * **匹配串**：`option value="sect">仙山 / 荒原宗门</option>`
   * **输出**：在 `</option>` 后面切断。前半部分归入 `layout-chunk-03.js`，后半部分以 `                <option value="space">外星轨道 / 荒野废墟</option>` 开头归入 `layout-chunk-04.js`。

### 2.2 样式系统全盘对齐
* 直接将备份项目中的原装 tokens.css 拷贝覆盖到主项目的 `kongzhitai/styles/tokens.css`。
* 清空主项目 `kongzhitai/styles/` 目录下的多余入口 CSS 文件（`base.css`、`layout.css`、`components.css`、`views.css`、`animations.css`、`responsive.css`），将它们的内容重置为 `/* CSS merged into tokens.css */`，以彻底排除重复 `@import` 和冗余样式的干扰。
* 在自动化同步完成后，在主项目中物理删除 `kongzhitai/styles/chunks/` 目录下的老旧样式分片文件（`style-chunk-01.css` 到 `09.css`），保持代码绝对整洁。

### 2.3 JS 事件监听的兼容
* **性别/受众切换**：由于 [main.js](file:///c:/Users/xiong/AIcode/yinghuo/hongwen/novel-website/kongzhitai/src/main.js) 对性别滑块 `.capsule-slider` 存在防空安全判定（`if (slider) ...`），在新的独立按钮布局下，点击女频/男频不会发生任何 JS 空指针崩溃，且能正常切换 Gender 主题。
* **写作格式切换**：新增的漫画脚本、互动故事格式的 `.format-btn` 按钮，将自动被 `main.js` 现有的批量监听绑定识别，无缝响应格式切换。
* **主输入框与发送按钮**：复合面板中的 textarea ID 依然为 `inspirationInput`，提交按钮 ID 依然为 `btnSendInspiration`，完美对接原装发送与推演逻辑。

---

## 3. 验证计划

1. **自动化同步运行**：执行 `node scratch/sync_dist_ui.js`，验证 chunks 骨架与 CSS 文件被精确复写。
2. **构建校验**：在 `novel-website` 目录下运行 `npm run build`，确保 Vite 对其打包编译零错误。
3. **视觉与接口运行校验**：运行 `npm run dev` 在浏览器访问 [http://localhost:5175/kongzhitai/](http://localhost:5175/kongzhitai/)：
   * 校验左侧“新书起笔/导入”不对称双按钮比例与视觉。
   * 校验首页“受众选择（独立双按钮）”点击高亮是否正常。
   * 校验“多行推演输入面板”底栏工具布局，并点击发送/推演，验证 API 脑洞推演通路是否完好。
   * 校验在离线降级模式下，今日题材的 5 个 Mock 题材彩卡网格是否被排满，脑洞排行榜能否正常渲染。
