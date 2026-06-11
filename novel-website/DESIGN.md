---
name: 萤火写作
description: 理性作家的心流圣所，高品质 AI 协同推演工作台
colors:
  primary: "#0d9488"
  primary-accent: "#14b8a6"
  neutral-bg: "#ffffff"
  neutral-bg-sidebar-left: "#f0f2f7"
  neutral-bg-sidebar-right: "#f8f6f2"
  neutral-text: "#1a1a2e"
  neutral-muted: #6a6a7a
  border-color: "rgba(13, 148, 136, 0.12)"
typography:
  display:
    fontFamily: "Outfit, Noto Sans SC, sans-serif"
    fontSize: "2.1rem"
    fontWeight: 900
    lineHeight: 1.3
    letterSpacing: "0.5px"
  body:
    fontFamily: "Outfit, Noto Sans SC, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.8
rounded:
  sm: "6px"
  md: "10px"
  lg: "16px"
  xl: "20px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral-bg}"
    rounded: "{rounded.md}"
    padding: "8px 18px"
  card-rec:
    backgroundColor: "{colors.neutral-bg}"
    rounded: "{rounded.md}"
    padding: "12px"
---

# Design System: 萤火写作

## 1. Overview

**Creative North Star: "The Rational Writer's Sanctuary" (理性作家的心流圣所)**

萤火写作工作台的设计遵循冷静、极度专注与高度秩序感。作为专门服务于网文作家与短剧编剧的推演型 Agent 应用，设计系统摒弃了娱乐化平台浮躁的视觉干扰，转而使用严谨、规律的排版和精致温和的配色主题。

整个系统致力于创造心流体验。它通过对齐良好的结构化网格引导作者的视线，仅在关键推演动作（如爆款分支选择）上使用高对比度的 Teal（蓝绿）主色进行点睛。它坚决排除任何无关的广告、乱弹窗和装饰性玻璃拟态。

**Key Characteristics:**
- **极简框架**：大面积留白与清晰的网格划分，保持高可预测性。
- **不对称色彩冷暖配比**：Pure White 主题下的左侧边栏采用冷调灰蓝，右侧面板采用暖调米灰，营造出极度高级且舒适的视觉纵深。
- **微弹簧缓动**：按钮和卡片的状态切换使用精准控制的 spring/bounce 曲线，反馈敏捷，但绝不拖泥带水（无大范围反弹）。

## 2. Colors

以 Pure White 纯白萤火主题为基准，辅以多主题适配，展现理智而又温润的书写氛围。

### Primary
- **Teal (蓝绿)** (#0d9488): 用于主品牌色、首要行动按钮（CTA）、高光激活节点。体现 AI 推演的“理性与智慧”。

### Neutral
- **Ink (墨色)** (#1a1a2e): 正文文本颜色。极高对比度，保证阅读无疲劳感。
- **Slate Muted (冷灰)** (#6a6a7a): 用于辅助文本、说明、占位符。
- **Off-White Left (灰蓝)** (#f0f2f7): 左侧侧边栏背景，提供冷色调框架感。
- **Warm Grey Right (暖灰)** (#f8f6f2): 右侧正文查看与参考栏背景，提供像书本纸张一样的温润感。

### Named Rules
**The Rarity Rule.** Teal 主色只被用于不超过全屏面积 10% 的核心交互点上。越是克制，越能让创作者专注于书写本身。
**No-Pure-Grey Rule.** 所有的中性色（背景、文字、边框）均带有微妙的蓝绿色相（Teal tint）或米黄色相，拒绝粗暴的纯灰色。

## 3. Typography

**Display Font:** Outfit (与 Noto Sans SC 搭配，提供高现代感)
**Body Font:** Outfit, Noto Sans SC (系统原生回退，防止页面加载阻塞)

**Character:** 西文 Outfit 几何感强烈，具有现代感；中文 Noto Sans SC 无衬线，字面开阔，高可读性。两者搭配展现极简的专业工具属性。

### Hierarchy
- **Display** (900, 2.1rem, 1.3): 欢迎标题。letter-spacing 设为 (0.5px)。
- **Headline** (700, 1.15rem, 1.5): 各类区块的子标题（如“今日题材灵感精选”）。
- **Title** (700, 0.78rem–0.88rem, 1.3): 卡片标题、项目名称。
- **Body** (400, 0.95rem, 1.8): 核心推演文本、长正文。正文最大字符长度限制在 (75ch) 以内以保证极佳阅读体验。
- **Label** (700, 0.72rem, 1px letter-spacing, uppercase): 侧边栏小标题及标识标签。

### Named Rules
**Balancing Rule.** 所有 H1 至 H3 的标题在可能折行时必须声明 `text-wrap: balance`，以防产生单个汉字孤儿掉落至下一行的尴尬排版。

## 4. Elevation

本系统提倡平面印刷级质感，极少依赖物理光影。深度（Depth）主要依靠颜色的明暗、冷暖对比来呈现（如左冷右暖的侧边栏）。

### Named Rules
**Flat-First Rule.** 卡片和容器在静止状态下必须是完全平面的（只使用 1px 的边框区分）。仅在用户鼠标悬停（Hover）或处于活动（Active）状态下，才以软投影（rgba 0.04 极低对比度投影）的形式浮起。
**Shadow-Border Exclusion Rule.** 任何按钮和卡片上，投影与描边必须保持互斥。如果在静止状态下带有描边，则绝不加阴影；如果有软投影，则只在悬停时改变描边。禁止同时渲染深色 1px 描边与宽投影。

## 5. Components

### Buttons
- **Shape:** 柔和圆角 (10px radius)
- **Primary:** 背景使用 Teal (#0d9488)，文字使用 White (#ffffff)，使用微弹簧缓动。
- **Ghost:** 1px border (#border-color)，文字使用 Teal (#0d9488)。

### Cards / Containers
- **Corner Style:** 精致圆角 (12px–16px radius)
- **Background:** 使用半透明卡片色 (`rgba(255, 255, 255, 0.7)`) 以融合底部的 Glow 光晕。
- **Border:** 极淡 Teal 描边 (`rgba(13, 148, 136, 0.12)`)。
- **Internal Padding:** 12px

### Inputs / Fields
- **Style:** 高亮白背景 (`rgba(255, 255, 255, 0.92)`)，圆角 (24px radius，提供软胶囊输入框感)。
- **Focus:** 焦点边框加深并附带微发光环绕效果（`--border-focus`）。

### Navigation
- **Style:** 侧边栏按钮采用 `flex` 排版，激活态使用 Teal 淡背景与高亮滑块，悬停反馈即时。

## 6. Do's and Don'ts

### Do:
- **Do** 对受众和创作形式的选项卡使用清晰的胶囊选择态过渡，状态改变时配合 0.2s 极短弹簧动效。
- **Do** 强制长篇阅读视口在 mobile/tablet 布局下，缩紧行宽至 65-75ch，以便写手能快速扫读。

### Don't:
- **Don't** 在题材卡片上同时叠加 `1px solid var(--border-color)` 描边与大于 16px 模糊值的重阴影。
- **Don't** 为了装饰目的使用大面积强模糊毛玻璃拟态，导致低配设备性能卡顿。
- **Don't** 使用任何广告横幅位、无关的悬浮弹窗或非触发式的提醒框来干扰写手的写作过程。
- **Don't** 使用文字渐变（background-clip: text + gradient）这种过时且损害阅读可识别性的 Saas 特征。
