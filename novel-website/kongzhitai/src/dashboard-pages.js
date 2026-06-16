import { switchView } from './main.js';

const penImage = 'assets/images/pen-illustration.png';

function ensureView(id) {
  let view = document.getElementById(id);
  if (view) return view;
  const scrollView = document.querySelector('.editor-scroll-view');
  if (!scrollView) return null;
  view = document.createElement('div');
  view.className = 'workspace-view home-only yh-page-view';
  view.id = id;
  scrollView.appendChild(view);
  return view;
}

function renderWorkflowPage() {
  const view = document.getElementById('viewWorkflows');
  if (!view) return;

  const cards = [
    ['爆款拆书工作流', '拆解参考作品的叙事结构、爽点节奏、人物设定，提炼可复用的爆款公式。', '3-5 分钟', '120 灵感币', 'assets/images/rebirth.png'],
    ['长篇设定生成工作流', '基于核心设定，生成完整的世界观、人物关系与设定细节。', '5-8 分钟', '150 灵感币', 'assets/images/robot.png'],
    ['卷大纲生成工作流', '从故事设定生成卷大纲，包含主线推进、关键事件与章节规划。', '5-10 分钟', '180 灵感币', 'assets/images/doomsday.png'],
    ['章节去AI味工作流', '检测并优化 AI 味表达，让语言更自然、更具个人风格。', '3-6 分钟', '100 灵感币', 'assets/images/forbidden.png'],
    ['人物一致性检查工作流', '检查人物设定、行为逻辑与情感弧线的一致性，避免 OOC。', '2-4 分钟', '80 灵感币', 'assets/images/moonlight.png'],
    ['伏笔回收检查工作流', '扫描全文伏笔，分析回收情况，避免遗漏关键剧情断点。', '3-5 分钟', '120 灵感币', 'assets/images/avatar.png'],
  ];

  view.innerHTML = `
    <section class="yh-workflow-page">
      <header class="yh-page-hero">
        <div>
          <h1>工作流</h1>
          <p>让 AI Agent 自动完成复杂写作任务，把更多时间留给创作。</p>
          <label class="yh-search"><span>⌕</span><input placeholder="搜索工作流名称或功能"></label>
          <div class="yh-filter-row">
            ${['全部', '灵感拆书', '长篇规划', '正文优化', '一致性检查', '发布导出'].map((item, index) => `<button class="${index === 0 ? 'is-active' : ''}" type="button">${item}</button>`).join('')}
          </div>
        </div>
        <img src="${penImage}" alt="">
      </header>

      <section class="yh-panel yh-recommend-workflows">
        <header><h2>🔥 推荐工作流</h2><span>精选高频使用模板，助力高效创作</span><a href="#">查看全部 ›</a></header>
        <div class="yh-workflow-grid">
          ${cards.map((card) => `
            <article class="yh-flow-card">
              <img src="${card[4]}" alt="">
              <h3>${card[0]}</h3>
              <p>${card[1]}</p>
              <div class="yh-flow-meta"><span>◷ ${card[2]}</span><span>✦ ${card[3]}</span></div>
              <button type="button">立即运行 →</button>
            </article>
          `).join('')}
        </div>
      </section>

      <div class="yh-page-two-col">
        <section class="yh-panel">
          <header><h2>按场景分类</h2><span>按创作阶段快速找到合适的工作流</span></header>
          <div class="yh-category-grid">
            ${[
              ['灵感拆书', '4 个工作流', '▣'],
              ['长篇规划', '5 个工作流', '✎'],
              ['正文优化', '6 个工作流', '⌁'],
              ['一致性检查', '5 个工作流', '◇'],
              ['发布导出', '4 个工作流', '♙'],
            ].map((item) => `<button type="button"><span>${item[2]}</span><strong>${item[0]}</strong><small>${item[1]}</small><b>›</b></button>`).join('')}
          </div>
        </section>
        <section class="yh-panel">
          <header><h2>最近运行</h2><span>快速继续上次的创作流程</span><a href="#">查看全部 ›</a></header>
          <div class="yh-run-list">
            ${['长篇大纲体检', '章节去AI味工作流', '人物一致性检查', '爆款拆书工作流'].map((item, index) => `
              <button type="button"><span>${index + 1}</span><strong>${item}</strong><em>${index === 0 ? '今天 10:24' : index === 1 ? '今天 09:15' : '昨天 22:30'}</em><b>已完成</b></button>
            `).join('')}
          </div>
        </section>
      </div>
    </section>
  `;
}

function renderStudioRightPanel() {
  const right = document.getElementById('sidebarRightStudio');
  if (!right) return;
  right.innerHTML = `
    <div class="yh-studio-side">
      <div class="yh-studio-tabs" role="tablist">
        <button class="is-active" type="button">上下文</button>
        <button type="button">资产</button>
        <button type="button">检查</button>
      </div>
      <section>
        <h3>已读取内容</h3>
        ${['核心设定', '人物关系', '卷大纲', '上一章内容'].map((item) => `<div class="yh-context-item"><span>${item}</span><b>✓</b></div>`).join('')}
        <button class="yh-context-more" type="button">展开全部⌄</button>
      </section>
      <section>
        <h3>当前锁定</h3>
        <ul class="yh-lock-list">
          <li>女主重生复仇</li>
          <li>男主暂不暴露真实身份</li>
          <li>豪门虐恋主线</li>
        </ul>
      </section>
      <section>
        <h3>当前目标</h3>
        <div class="yh-goal-box"><strong>生成第 2 章情节推进方向</strong><p>基于当前设定与上一章结尾，提供 3 个可选的发展方向。</p></div>
      </section>
      <section>
        <h3>智能建议</h3>
        <div class="yh-goal-box"><strong>建议优先选择 B 方案</strong><p>可以更快推进复仇主线，并增强中段冲突密度。</p></div>
      </section>
    </div>
  `;
}

function renderAutomationPage() {
  const view = ensureView('viewAutomation');
  if (!view) return;

  const automations = [
    ['每日 21:00 生成次日更新大纲', '触发条件：每天 21:00', '执行任务：生成次日更新大纲', '今天 21:00', '32 次', '节省约 16 小时', '640 币', '21:◷'],
    ['新章节完成后自动去 AI 味', '触发条件：添加新章节时', '执行任务：章节去 AI 味并优化表达', '今天 09:20', '48 次', '节省约 24 小时', '960 币', '✒'],
    ['每周汇总读者评论并生成灵感报告', '触发条件：每周一 09:00', '执行任务：汇总评论并生成灵感报告', '昨天 09:00', '12 次', '节省约 6 小时', '240 币', '☷'],
  ];

  view.innerHTML = `
    <section class="yh-automation-page">
      <header class="yh-slim-title">
        <div><h1>我的自动化</h1><p>你创建的自动化</p></div>
        <button type="button">新建自动化 ›</button>
      </header>
      <div class="yh-automation-grid">
        ${automations.map((item) => `
          <article class="yh-auto-card">
            <div class="yh-auto-icon">${item[7]}</div>
            <div class="yh-auto-body">
              <header><h2>${item[0]}</h2><label><input type="checkbox" checked><span></span></label></header>
              <p>${item[1]}</p>
              <p>${item[2]}</p>
              <p>最近运行：${item[3]}</p>
              <footer><span>♧ 运行 ${item[4]}</span><span>◷ ${item[5]}</span><span>✦ 消耗 ${item[6]}</span><b>已完成</b><button type="button">⋮</button></footer>
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

function renderInspirationPage() {
  const view = ensureView('viewInspiration');
  if (!view) return;

  const items = [
    ['天衍纪元', '玄幻', '修真', '群像', '当天地法则开始崩塌，少年被迫踏上寻找“天衍之序”的旅途。', '12.4万', '3.2万', 'assets/images/rebirth.png'],
    ['逆光之城', '都市', '职场', '复仇', '从底层小职员到资本棋手，他在霓虹与算计中，一步步逆转命运。', '9.8万', '2.1万', 'assets/images/doomsday.png'],
    ['第七封信', '悬疑', '推理', '犯罪', '一封匿名信揭开连环凶案，真相藏在人性的第七重褶皱里。', '15.6万', '4.7万', 'assets/images/forbidden.png'],
    ['月暮不说谎', '言情', '治愈', '校园', '他们在最平凡的日子相遇，像月光一样温柔地照亮彼此。', '8.9万', '2.6万', 'assets/images/moonlight.png'],
    ['星环计划', '科幻', '未来', '冒险', '人类在星环边缘觉醒，未知文明的信号正悄然改变文明命运。', '11.3万', '3.0万', 'assets/images/robot.png'],
    ['反转游戏', '反转', '心理', '博弈', '每一次反转都在颠覆认知，结局之前，谁都不是赢家。', '14.2万', '4.1万', 'assets/images/avatar.png'],
    ['深海遗落', '冒险', '悬疑', '生存', '失踪的航线、诡异的信号，他们在深海中寻找关于人类的真相。', '7.6万', '1.9万', 'assets/images/doomsday.png'],
    ['剑心无名', '武侠', '江湖', '成长', '他以剑为名，却不求名动江湖，只为守护心中最后的清净土。', '10.1万', '2.7万', 'assets/images/forbidden.png'],
    ['时之彼岸', '奇幻', '穿越', '命运', '她穿越时间长河，只为改写那个注定悲剧的结局。', '9.0万', '2.3万', 'assets/images/moonlight.png'],
    ['代码囚笼', '科幻', '赛博', '反乌托邦', '在算法统治的城市里，他试图撕开虚拟世界的铁幕。', '13.7万', '3.8万', 'assets/images/robot.png'],
  ];

  view.innerHTML = `
    <section class="yh-inspire-page">
      <header class="yh-inspire-head">
        <div><h1>灵感库</h1><p>发现适合你的故事灵感与题材方向</p></div>
        <button type="button">⭐ 我的收藏</button>
      </header>
      <div class="yh-inspire-toolbar">
        <div class="yh-filter-row">${['全部', '玄幻', '都市', '悬疑', '言情', '科幻', '反转', '爽文'].map((tag, index) => `<button class="${index === 0 ? 'is-active dark' : ''}" type="button">${tag}</button>`).join('')}</div>
        <label class="yh-search"><span>⌕</span><input placeholder="搜索灵感、关键词、题材..."></label>
        <button type="button" class="yh-sort">默认排序 ˅</button>
      </div>
      <h2 class="yh-inline-title">✦ 为你推荐</h2>
      <div class="yh-inspire-grid">
        ${items.map((item) => `
          <article class="yh-inspire-card">
            <img src="${item[7]}" alt="">
            <div>
              <h3>${item[0]}</h3>
              <div class="yh-card-tags"><span>${item[1]}</span><span>${item[2]}</span><span>${item[3]}</span></div>
              <p>${item[4]}</p>
              <footer><span>🔥 ${item[5]}</span><span>♡ ${item[6]}</span></footer>
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

function renderTrashPage() {
  const view = document.getElementById('viewTrash') || ensureView('viewTrash');
  if (!view) return;

  const deleted = [
    ['旧版长篇大纲草稿', '已删除 · 2 天前', '保留 28 天'],
    ['废弃人设：反派妹妹', '已删除 · 5 天前', '保留 25 天'],
    ['短剧分镜测试稿', '已删除 · 9 天前', '保留 21 天'],
  ];

  view.innerHTML = `
    <section class="yh-trash-page">
      <header class="yh-slim-title">
        <div><h1>回收站</h1><p>管理已删除的项目与草稿，保留期结束后将自动清理。</p></div>
        <button type="button">清理已过期 ›</button>
      </header>
      <div class="yh-panel yh-trash-panel">
        <div class="yh-trash-empty">
          <img src="${penImage}" alt="">
          <div>
            <h2>最近删除</h2>
            <p>这些内容暂时不会永久删除，你可以在保留期内恢复它们。</p>
          </div>
        </div>
        <div class="yh-trash-list">
          ${deleted.map((item) => `
            <article class="yh-trash-item">
              <span>⌫</span>
              <div><strong>${item[0]}</strong><small>${item[1]}</small></div>
              <em>${item[2]}</em>
              <button type="button">恢复</button>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function patchStudioCopy() {
  if (!document.body.classList.contains('layout-mode-studio')) return;
  const hasBrokenEncoding = (text) => text.includes(String.fromCharCode(0xfffd)) || /钀|濂|搴|绗|鍐/.test(text);
  const title = document.getElementById('storyTitle');
  if (title && hasBrokenEncoding(title.textContent)) title.textContent = '她重生后，决定毁灭最爱她的人';
  const focus = document.getElementById('focusChapterName');
  if (focus && hasBrokenEncoding(focus.textContent)) focus.textContent = '第 2 章情节推进规划';
  const chat = document.getElementById('chatThread');
  if (!chat || chat.dataset.clean === '1') return;
  chat.dataset.clean = '1';
  const firstAgent = chat.querySelector('.agent-message');
  firstAgent?.classList.add('yh-clean-agent');
  const avatar = firstAgent?.querySelector('.message-avatar.agent');
  if (avatar && !avatar.querySelector('img')) {
    avatar.innerHTML = '<img src="assets/images/app-logo.png" alt="">';
  }
  const messageBody = firstAgent?.querySelector('.message-body');
  if (messageBody && !messageBody.querySelector('.yh-task-checks')) {
    const checks = document.createElement('div');
    checks.className = 'yh-task-checks';
    checks.innerHTML = '<span>✓ 已读取核心设定</span><span>✓ 已分析上一章冲突</span><span>✓ 已检查人物动机</span><span>✓ 已生成 3 个候选方向</span><span>○ 等待用户确认</span>';
    const grid = messageBody.querySelector('.branch-choices-grid');
    messageBody.insertBefore(checks, grid || null);
  }
  chat.querySelector('.branch-choice-card[data-choice="B"]')?.classList.add('selected');
}

function renderPages() {
  renderWorkflowPage();
  renderAutomationPage();
  renderInspirationPage();
  renderTrashPage();
  renderStudioRightPanel();
  patchStudioCopy();
}

document.addEventListener('click', (event) => {
  const routeButton = event.target.closest('[data-route]');
  if (!routeButton) return;
  const route = routeButton.getAttribute('data-route');
  const routes = {
    home: 'viewHomepage',
    inspiration: 'viewInspiration',
    workflow: 'viewWorkflows',
    automation: 'viewAutomation',
    trash: 'viewTrash',
  };
  if (!routes[route]) return;
  document.body.dataset.yhRoute = route;
  document.body.classList.remove('layout-mode-studio', 'layout-mode-writing', 'body-sidebar-collapsed');
  document.body.classList.add('layout-mode-home');
  document.querySelectorAll('.yh-nav-item, .nav-menu-item').forEach((item) => {
    item.classList.toggle('is-active', item.getAttribute('data-route') === route);
    item.classList.toggle('active', item.getAttribute('data-route') === route);
  });
  renderPages();
  window.setTimeout(() => switchView(routes[route]), 0);
}, true);

const observer = new MutationObserver(() => patchStudioCopy());
observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

document.addEventListener('studio-layout-ready', () => window.setTimeout(renderPages, 20));
document.addEventListener('DOMContentLoaded', () => window.setTimeout(renderPages, 420));
