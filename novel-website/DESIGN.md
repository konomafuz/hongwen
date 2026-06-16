---
name: 萤火写作 Web
description: 面向创作者的 AI 写作生产工作台
colors:
  primary: "#23866F"
  primary-hover: "#155F4E"
  accent: "#E0984F"
  background: "#F7F8F5"
  surface: "#FFFFFF"
  surface-alt: "#F1F4EF"
  text: "#173C33"
  text-muted: "#5E7069"
  border: "rgba(45, 127, 86, 0.14)"
  danger: "#B94A3D"
  warning: "#B7791F"
  success: "#2D7F56"
typography:
  body:
    fontFamily: "Inter, Noto Sans SC, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.65
  heading:
    fontFamily: "Inter, Noto Sans SC, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.35
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  panel:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.lg}"
    padding: "16px"
---

# Design System: 萤火写作 Web

## 1. Overview

萤火写作 Web 是一个产品型工作台。设计目标不是制造强烈品牌情绪，而是让创作者在复杂任务中保持方向感：当前项目、当前章节、AI 生成状态、素材参考、导出和权限信息都应被稳定地组织起来。

界面应接近成熟生产工具的可信感：组件一致、状态清楚、信息密度合理、操作路径短。首页、控制台、编辑器和内测支付页可以有不同的信息重心，但它们应共享同一套控件语言。

## 2. Color

颜色采用墨绿色作为主视觉色与主操作色，暖金只用于少量提醒和辅助强调。大面积背景保持浅色纸感，避免深色大面积压迫阅读。

### Core Palette

- **Ink Green** `#173C33`：标题、核心强调和深色视觉锚点。
- **Primary Green** `#23866F`：主按钮、当前选中、关键状态点。
- **Accent Orange** `#E0984F`：订阅、提醒、趋势热度等少量辅助强调。
- **Background** `#F7F8F5`：页面底色，保持轻量。
- **Surface** `#FFFFFF`：卡片、编辑区、表单和弹层。
- **Text** `#173C33`：正文和主要信息。
- **Muted Text** `#5E7069`：说明、时间、辅助信息。

### Rules

- 主色只用于可操作或状态相关元素，不用于装饰性铺色。
- 危险、警告、成功、信息状态必须有固定语义色，不与品牌强调色混用。
- 禁止低对比浅灰正文；正文与背景至少满足 WCAG AA。

## 3. Typography

产品界面使用一套无衬线字体栈：`Inter, Noto Sans SC, system-ui, sans-serif`。标题、正文、按钮和标签都从同一字体系统中取值，避免显示字体造成工具感割裂。

### Scale

- **Page Title**：24px / 700 / 1.3，用于页面主标题。
- **Section Title**：18px / 700 / 1.35，用于面板标题。
- **Body**：15px / 400 / 1.65，用于正文、说明和生成内容预览。
- **Label**：13px / 600 / 1.4，用于字段名、状态名、导航项。
- **Meta**：12px / 500 / 1.4，用于时间、计数、辅助标识。

长正文编辑和预览区域的行宽应控制在 64-78ch；表格、列表和控制面板可以更密集，但字号不得低于 12px。

## 4. Layout

`novel-website` 是 Vite 多页面应用，当前核心入口包括首页、`/kongzhitai/` 控制台和模拟支付页。默认布局应服务这些结构：

- 首页：说明产品能力，并把用户导向控制台或登录注册。
- 控制台：左侧导航或项目列表，中间主工作区，右侧可选参考/状态面板。
- 编辑区：优先保证文本阅读、生成结果对比和保存状态。
- 支付页：明确标注内测模拟，不制造真实扣款误解。

响应式行为应以结构变化为主：窄屏收起侧栏、面板纵向堆叠、表格转列表，而不是依靠字体随视口缩放。

## 5. Components

### Buttons

按钮统一使用 8px 圆角。主要按钮为绿色实底；次要按钮使用白底加边框；危险操作使用语义危险色。每个按钮都应覆盖默认、悬停、聚焦、禁用和加载状态。

### Panels and Cards

面板用于组织工作流和内容块，不作为装饰容器。默认白底、浅边框、轻微层级；避免卡片套卡片。重复内容卡片可以使用 8-12px 圆角，但应保持扫描效率。

### Forms

输入框、选择器、开关、分段控件和文本域应有统一高度、焦点环和错误信息位置。表单错误要靠近字段显示，不只放在页面顶部。

### Status

AI 生成、保存、导出、登录、订阅和模拟支付都需要明确状态。加载优先使用骨架或局部状态，不在完整页面中央放单一转圈。

## 6. Motion

动效只表达状态变化：展开、折叠、保存成功、生成中、错误提示和轻量反馈。常规过渡控制在 150-250ms；不要使用入场编舞、滚动炫技或装饰性漂浮动画。

## 7. Do's and Don'ts

### Do

- 让用户随时知道当前项目、当前章节和当前 AI 任务状态。
- 为错误、空状态、权限不足和模拟支付提供明确下一步。
- 在复杂区域使用标签、分组、分隔线和固定操作区降低认知负担。
- 保持按钮、输入框、标签、列表和弹层的形态一致。

### Don't

- 不使用大面积玻璃拟态、发光渐变、装饰动效或虚假数据可视化。
- 不把首页做成只有口号的营销页。
- 不让模拟支付页看起来像真实扣款页。
- 不在工作台里插入广告式横幅、无关弹窗或持续打断写作的提示。
