import { switchView, state, showToast } from './main.js';
import * as apiClient from './services/api.js';
import { createDashboardProject, dashboardState, loadDashboardTrends } from './dashboard-store.js';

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

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function runWorkflow(name) {
  try {
    await createDashboardProject({ title: name, mode: 'workflow', format: state.format });
    showToast(`已创建工作流项目：${name}`);
  } catch (error) {
    showToast(error?.message || '工作流启动失败，请先登录并检查后端服务');
  }
}

async function renderWorkflowPage() {
  const view = document.getElementById('viewWorkflows');
  if (!view) return;

  let workflows = [];
  let error = '';
  try {
    workflows = await apiClient.getWorkflows();
  } catch (err) {
    error = err?.message || '工作流加载失败';
  }

  const fallback = [
    { name: '爆款拆书工作流', description: '拆解参考作品的叙事结构、爽点节奏、人物设定，提炼可复用公式。', estimate: '3-5 分钟', cost: '120 灵感币' },
    { name: '长篇设定生成工作流', description: '基于核心设定生成世界观、人物关系与设定细节。', estimate: '5-8 分钟', cost: '150 灵感币' },
    { name: '章节去 AI 味工作流', description: '检测并优化 AI 痕迹，让表达更自然、更贴近个人风格。', estimate: '3-6 分钟', cost: '100 灵感币' },
    { name: '人物一致性检查工作流', description: '检查人物设定、行为逻辑与情感弧线的一致性。', estimate: '2-4 分钟', cost: '80 灵感币' }
  ];
  const cards = workflows.length > 0 ? workflows.map((item) => ({
    name: item.name || item.title || item.id,
    description: item.description || '官方工作流',
    estimate: item.estimate || '约 5 分钟',
    cost: item.cost || '按实际消耗'
  })) : fallback;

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
      ${error ? `<p class="yh-empty-text">真实工作流暂不可用，以下为本地说明卡片：${escapeHtml(error)}</p>` : ''}
      <section class="yh-panel yh-recommend-workflows">
        <header><h2>推荐工作流</h2><span>精选高频使用模板，助力高效创作</span></header>
        <div class="yh-workflow-grid">
          ${cards.map((card, index) => `
            <article class="yh-flow-card">
              <img src="${index % 2 ? 'assets/images/robot.png' : 'assets/images/pen-illustration.png'}" alt="">
              <h3>${escapeHtml(card.name)}</h3>
              <p>${escapeHtml(card.description)}</p>
              <div class="yh-flow-meta"><span>${escapeHtml(card.estimate)}</span><span>${escapeHtml(card.cost)}</span></div>
              <button type="button" data-workflow-name="${escapeHtml(card.name)}">立即运行 →</button>
            </article>
          `).join('')}
        </div>
      </section>
      <div class="yh-page-two-col">
        <section class="yh-panel">
          <header><h2>按场景分类</h2><span>按创作阶段快速找到合适的工作流</span></header>
          <div class="yh-category-grid">
            ${['灵感拆书', '长篇规划', '正文优化', '一致性检查', '发布导出'].map((item) => `<button type="button"><strong>${item}</strong><small>待接入更多工作流</small><b>></b></button>`).join('')}
          </div>
        </section>
        <section class="yh-panel">
          <header><h2>最近运行</h2><span>快速继续上次的创作流程</span></header>
          <div class="yh-run-list">
            ${dashboardState.projects.length === 0 ? '<p class="yh-empty-text">暂无项目运行记录。</p>' : dashboardState.projects.slice(0, 4).map((item, index) => `
              <button type="button"><span>${index + 1}</span><strong>${escapeHtml(item.title)}</strong><em>最近更新</em><b>${escapeHtml(item.status || '草稿')}</b></button>
            `).join('')}
          </div>
        </section>
      </div>
    </section>
  `;

  view.querySelectorAll('[data-workflow-name]').forEach((button) => {
    button.addEventListener('click', () => runWorkflow(button.dataset.workflowName));
  });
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
      </section>
      <section>
        <h3>当前目标</h3>
        <div class="yh-goal-box"><strong>生成下一步情节推进方向</strong><p>基于当前项目设定与章节内容，提供可确认、可修改的候选方案。</p></div>
      </section>
      <section>
        <h3>智能建议</h3>
        <div class="yh-goal-box"><strong>先确认项目设定</strong><p>当真实接口未返回上下文时，请先补充项目设定或章节大纲。</p></div>
      </section>
    </div>
  `;
}

function renderAutomationPage() {
  const view = ensureView('viewAutomation');
  if (!view) return;
  const automations = [
    ['每日 21:00 生成次日更新大纲', '触发条件：每天 21:00', '执行任务：生成次日更新大纲', '今天 21:00'],
    ['新章节完成后自动去 AI 味', '触发条件：添加新章节时', '执行任务：章节表达优化', '今天 09:20'],
    ['每周汇总读者评论并生成灵感报告', '触发条件：每周一 09:00', '执行任务：生成灵感报告', '昨天 09:00']
  ];
  view.innerHTML = `
    <section class="yh-automation-page">
      <header class="yh-slim-title">
        <div><h1>我的自动化</h1><p>把重复写作任务交给 AI Agent。</p></div>
        <button type="button">新建自动化 ></button>
      </header>
      <div class="yh-automation-grid">
        ${automations.map((item) => `
          <article class="yh-auto-card">
            <div class="yh-auto-icon">✓</div>
            <div class="yh-auto-body">
              <header><h2>${item[0]}</h2><label><input type="checkbox" checked><span></span></label></header>
              <p>${item[1]}</p><p>${item[2]}</p><p>最近运行：${item[3]}</p>
              <footer><span>运行中</span><span>节省时间</span><b>已完成</b><button type="button">⋮</button></footer>
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

async function renderInspirationPage() {
  const view = ensureView('viewInspiration');
  if (!view) return;
  if (!dashboardState.trends?.inspirations?.length && !dashboardState.errors.trends) {
    await loadDashboardTrends(state.gender || 'female');
  }
  const items = dashboardState.trends?.inspirations || [];
  view.innerHTML = `
    <section class="yh-inspire-page">
      <header class="yh-inspire-head">
        <div><h1>灵感库</h1><p>发现适合你的故事灵感与题材方向</p></div>
        <button type="button">我的收藏</button>
      </header>
      <div class="yh-inspire-toolbar">
        <div class="yh-filter-row">${['全部', '玄幻', '都市', '悬疑', '言情', '科幻', '反转', '爽文'].map((tag, index) => `<button class="${index === 0 ? 'is-active dark' : ''}" type="button">${tag}</button>`).join('')}</div>
        <label class="yh-search"><span>⌕</span><input placeholder="搜索灵感、关键词、题材..."></label>
        <button type="button" class="yh-sort">默认排序</button>
      </div>
      <h2 class="yh-inline-title">为你推荐</h2>
      <div class="yh-inspire-grid">
        ${dashboardState.errors.trends ? `<p class="yh-empty-text">灵感接口暂不可用：${escapeHtml(dashboardState.errors.trends)}</p>` : ''}
        ${!dashboardState.errors.trends && items.length === 0 ? '<p class="yh-empty-text">暂无真实灵感数据，请稍后刷新。</p>' : ''}
        ${items.map((item) => `
          <article class="yh-inspire-card">
            <img src="assets/images/pen-illustration.png" alt="">
            <div>
              <h3>${escapeHtml(item.title || '未命名灵感')}</h3>
              <div class="yh-card-tags"><span>${escapeHtml(item.meta || '趋势灵感')}</span></div>
              <p>${escapeHtml(item.prompt || '点击后可作为创作输入。')}</p>
              <footer><span>${escapeHtml(item.popularity || '热度更新中')}</span><span>收藏</span></footer>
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
  const deleted = dashboardState.projects.filter((project) => project.status === 'deleted');
  view.innerHTML = `
    <section class="yh-trash-page">
      <header class="yh-slim-title">
        <div><h1>回收站</h1><p>管理已删除的项目与草稿。</p></div>
        <button type="button">清理已过期 ></button>
      </header>
      <div class="yh-panel yh-trash-panel">
        <div class="yh-trash-empty">
          <img src="${penImage}" alt="">
          <div><h2>最近删除</h2><p>这些内容会暂时保留，后续将接入恢复与彻底删除接口。</p></div>
        </div>
        <div class="yh-trash-list">
          ${deleted.length === 0 ? '<p class="yh-empty-text">暂无已删除项目。</p>' : deleted.map((item) => `
            <article class="yh-trash-item">
              <span>⌫</span><div><strong>${escapeHtml(item.title)}</strong><small>已删除</small></div><em>保留中</em><button type="button">恢复</button>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

async function renderPages() {
  await renderWorkflowPage();
  renderAutomationPage();
  await renderInspirationPage();
  renderTrashPage();
  renderStudioRightPanel();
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

document.addEventListener('studio-layout-ready', () => window.setTimeout(renderPages, 20));
document.addEventListener('DOMContentLoaded', () => window.setTimeout(renderPages, 420));
