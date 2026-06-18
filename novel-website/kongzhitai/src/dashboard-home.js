import { enterStudioMode, state, showToast } from './main.js';
import {
  BOOK_TYPE_OPTIONS,
  STYLE_OPTIONS,
  createDashboardProject,
  dashboardState,
  devLoginDashboard,
  getActiveBookType,
  getActiveWritingStyle,
  getBookTypeLabel,
  getDisplayName,
  getRecentProjects,
  getRoleLabel,
  getStyleLabel,
  loadDashboardProjects,
  loadDashboardTrends,
  loadDashboardUser,
  openDashboardProject
} from './dashboard-store.js';

const logoPath = 'assets/images/app-logo.png';

function icon(name) {
  const icons = {
    home: '<path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10.5Z"/>',
    library: '<path d="m12 3 8 4-8 4-8-4 8-4Z"/><path d="m4 12 8 4 8-4"/><path d="m4 17 8 4 8-4"/>',
    flow: '<path d="M12 3v18"/><path d="M17 6H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 15H6L5 6"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 6-3 9h18c0-3-3-2-3-9"/><path d="M10 21h4"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z"/><path d="M4 5.5V21"/><path d="M8 7h8"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c.8-4 3.2-6 7-6s6.2 2 7 6"/>',
  };
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">${icons[name] || ''}</svg>`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatTime(value) {
  if (!value) return '刚刚更新';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '最近更新';
  return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function projectSubtitle(project) {
  const statusMap = {
    drafting: '创作中',
    completed: '已完成',
    archived: '已归档',
    draft: '草稿',
  };
  return `${getBookTypeLabel(project.book_type)} · ${statusMap[project.status] || '项目'} · ${formatTime(project.updated_at)}`;
}

function trendTags() {
  const tags = dashboardState.trends?.hot_tags || [];
  return tags.slice(0, 8).map((tag) => typeof tag === 'string' ? tag.replace(/^#\s*/, '') : (tag.name || tag.tag || String(tag)));
}

function trendInspirations() {
  const inspirations = dashboardState.trends?.inspirations || [];
  return inspirations.slice(0, 3);
}

function bookTypeToGender(bookType) {
  return bookType === 'male_novel' ? 'male' : 'female';
}

function bookTypeToFormat(bookType) {
  if (bookType === 'short_story') return 'short_story';
  if (bookType === 'short_drama') return 'short_drama';
  return 'novel';
}

function mountSidebar() {
  const sidebar = document.querySelector('.sidebar-left');
  if (!sidebar) return;
  const activeRoute = document.body.dataset.yhRoute || 'home';
  const activeClass = (route) => route === activeRoute ? ' is-active' : '';
  const recent = getRecentProjects();
  const userName = getDisplayName();
  const userBadge = dashboardState.user ? getRoleLabel() : '点击登录';

  sidebar.innerHTML = `
    <div class="yh-brand">
      <img src="${logoPath}" alt="">
      <div><strong>萤火写作</strong><span>你的故事，由你主导</span></div>
    </div>
    <div class="yh-sidebar-actions">
      <button class="yh-button-green" id="btnNewBook" type="button">+ 新建工作流</button>
      <button class="yh-button-light" id="btnImportBook" type="button">导入工作流</button>
    </div>
    <nav class="yh-side-nav" aria-label="控制台导航">
      <button class="yh-nav-item${activeClass('home')}" data-route="home">${icon('home')} 首页</button>
      <button class="yh-nav-item${activeClass('inspiration')}" data-route="inspiration">${icon('library')} 灵感库</button>
      <button class="yh-nav-item${activeClass('workflow')}" data-route="workflow">${icon('flow')} 工作流</button>
      <button class="yh-nav-item${activeClass('automation')}" data-route="automation">${icon('grid')} 自动化</button>
      <button class="yh-nav-item${activeClass('trash')}" data-route="trash">${icon('trash')} 回收站</button>
    </nav>
    <section class="yh-recent">
      <div class="yh-row-title"><span>最近运行</span><button type="button" data-route="workflow">查看全部 ></button></div>
      <div class="yh-recent-list" id="yhRecentProjects">
        ${dashboardState.loading.projects ? '<p class="yh-empty-text">正在加载项目...</p>' : ''}
        ${dashboardState.errors.projects ? `<p class="yh-empty-text">项目加载失败：${escapeHtml(dashboardState.errors.projects)}</p>` : ''}
        ${!dashboardState.loading.projects && !dashboardState.errors.projects && recent.length === 0 ? '<p class="yh-empty-text">还没有项目，先创建一个工作流。</p>' : ''}
        ${recent.map((project, index) => `
          <button class="yh-recent-card" type="button" data-project-id="${escapeHtml(project.id)}">
            <div class="yh-recent-cover" style="background-image: linear-gradient(145deg, ${index % 2 ? '#d6b989, #173c33' : '#78a79a, #173c33'});"></div>
            <div><strong>${escapeHtml(project.title)}</strong><span>${escapeHtml(projectSubtitle(project))}</span></div>
          </button>
        `).join('')}
      </div>
    </section>
    <section class="yh-upgrade">
      <h3>升级专业版</h3>
      <p>解锁更多工作流与高级功能</p>
      <button type="button">立即升级</button>
    </section>
    <section class="yh-user" id="yhUserCard" role="button" tabindex="0">
      <div class="yh-user-avatar"></div>
      <div><strong>${escapeHtml(userName)}</strong><span>${escapeHtml(userBadge)}</span></div>
      <button type="button" aria-label="设置">⚙</button>
    </section>
  `;
}

function mountHome() {
  const home = document.getElementById('viewHomepage');
  if (!home) return;
  const tags = trendTags();
  const inspirations = trendInspirations();
  const userName = getDisplayName();
  const activeBookType = getActiveBookType();
  const activeStyle = getActiveWritingStyle();

  home.innerHTML = `
    <div class="yh-home">
      <div class="yh-topbar">
        <div class="yh-coins">灵感币 <strong>${dashboardState.user ? '12,568' : '登录后同步'}</strong></div>
        <span class="yh-top-icon">${icon('bell')}</span>
        <span class="yh-top-icon">${icon('book')}</span>
        <span class="yh-top-icon">${icon('user')}</span>
      </div>
      <section class="yh-hero">
        <h1>嘿，${escapeHtml(userName)}，今天想写点什么故事呢？</h1>
        <p>我可以帮你构思、创作、完善你的故事。</p>
        <div class="yh-divider"></div>
      </section>
      <section class="yh-prompt-area" aria-label="创作输入">
        <div class="yh-choice-row">
          <span>创作类型</span>
          <div class="yh-chip-list" id="yhBookTypeGroup">
            ${BOOK_TYPE_OPTIONS.map((item) => `<button class="yh-chip ${activeBookType === item.value ? 'is-active' : ''}" data-book-type="${item.value}" type="button">${item.label}</button>`).join('')}
          </div>
        </div>
        <div class="yh-choice-row">
          <span>目标文风</span>
          <div class="yh-chip-list" id="yhStyleGroup">
            ${STYLE_OPTIONS.slice(0, 5).map((item) => `<button class="yh-chip ${activeStyle === item.value ? 'is-active' : ''}" data-writing-style="${item.value}" type="button">${item.label}</button>`).join('')}
          </div>
        </div>
        <div class="yh-prompt-box">
          <label class="sr-only" for="inspirationInput">输入你的故事灵感</label>
          <textarea id="inspirationInput" placeholder="比如：“如果反派知道自己只是小说角色？”"></textarea>
          <p class="yh-inline-error" id="yhHomeError" aria-live="polite"></p>
          <div class="yh-prompt-actions">
            <button class="yh-mode-button" type="button">${getBookTypeLabel(activeBookType)} · ${getStyleLabel(activeStyle)}</button>
            <button class="yh-send-button" id="btnSendInspiration" type="button" aria-label="开始生成">→</button>
          </div>
        </div>
      </section>
      <section class="yh-section-row">
        <div class="yh-section-head"><h2>热门标签</h2><button type="button" id="btnRefreshTags">换一批</button></div>
        <div class="yh-tag-list">
          ${dashboardState.loading.trends ? '<span class="yh-empty-text">正在加载趋势...</span>' : ''}
          ${dashboardState.errors.trends ? `<span class="yh-empty-text">趋势加载失败：${escapeHtml(dashboardState.errors.trends)}</span>` : ''}
          ${!dashboardState.loading.trends && !dashboardState.errors.trends && tags.length === 0 ? '<span class="yh-empty-text">暂无真实趋势标签。</span>' : ''}
          ${tags.map((tag) => `<button class="yh-tag" type="button">${escapeHtml(tag)}</button>`).join('')}
        </div>
      </section>
      <section class="yh-section-row">
        <div class="yh-section-head"><h2>今日题材灵感精选</h2><button type="button" id="btnRefreshRecs">换一批</button></div>
        <div class="yh-inspiration-grid">
          ${!dashboardState.loading.trends && !dashboardState.errors.trends && inspirations.length === 0 ? '<p class="yh-empty-text">暂无真实题材灵感，请稍后刷新。</p>' : ''}
          ${inspirations.map((item) => `
            <button class="yh-inspiration-card" type="button" data-prompt="${escapeHtml(item.prompt || item.title || '')}">
              <div class="yh-inspiration-cover"></div>
              <div><h3>${escapeHtml(item.title || '未命名灵感')}</h3><p>${escapeHtml(item.meta || item.prompt || '点击带入创作输入框。')}</p></div>
            </button>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

function mountRightPanel() {
  const right = document.getElementById('sidebarRightHome');
  if (!right) return;
  const hot = dashboardState.trends?.hot_books?.[0];

  right.innerHTML = `
    <div class="yh-right">
      <section class="yh-event-card">
        <span class="pill">热门活动</span>
        <h3>AI 写作训练营 · 第一期</h3>
        <p>手把手搭建从灵感到章节的写作流程，适合正在内测萤火写作的创作者。</p>
        <a href="#">立即报名</a>
      </section>
      <section class="yh-news-card">
        <header><h3>今日热门创作指引</h3><button type="button" id="btnRefreshTrending">换一批 <span>实时更新</span></button></header>
        ${hot ? `<article class="yh-news-item"><span class="yh-news-icon">!</span><div><strong>${escapeHtml(hot.title)}</strong><p>${escapeHtml(hot.pop || hot.trend || '热度更新中')}</p></div></article>` : '<p class="yh-empty-text">暂无真实热门数据。</p>'}
      </section>
      ${[
        ['系统公告', '网页端新 UI 已切换为接口驱动首页。', '2 小时前'],
        ['创作活动', '参与夏日故事挑战，赢取限定周边。', '1 天前'],
        ['系统状态', dashboardState.errors.projects ? '项目接口暂不可用，请检查后端服务。' : '当前服务运行正常。', '刚刚']
      ].map((item) => `
        <section class="yh-news-card">
          <article class="yh-news-item">
            <span class="yh-news-icon">·</span>
            <div><strong>${item[0]} <small>${item[2]}</small></strong><p>${item[1]}</p></div>
            <span>></span>
          </article>
        </section>
      `).join('')}
    </div>
  `;
}

function setHomeError(message = '') {
  const error = document.getElementById('yhHomeError');
  if (error) error.textContent = message;
}

async function startNewProjectFromInput() {
  const input = document.getElementById('inspirationInput');
  const text = input?.value.trim() || '新的萤火故事';
  const button = document.getElementById('btnSendInspiration');
  const bookType = getActiveBookType();
  setHomeError('');
  if (button) button.disabled = true;
  try {
    await createDashboardProject({
      title: text.length > 18 ? `${text.slice(0, 18)}...` : text,
      bookType,
      format: bookTypeToFormat(bookType),
      writingStyle: getActiveWritingStyle(),
      seed: { source: 'home_prompt', prompt: text }
    });
    input.value = '';
    enterStudioMode(text);
    await refreshDashboardHome();
  } catch (error) {
    setHomeError(error?.message || '新建项目失败，请确认已登录并检查后端服务。');
    showToast(error?.message || '新建项目失败');
  } finally {
    if (button) button.disabled = false;
  }
}

function wireHome() {
  const input = document.getElementById('inspirationInput');
  document.getElementById('btnNewBook')?.addEventListener('click', startNewProjectFromInput);
  document.getElementById('btnSendInspiration')?.addEventListener('click', startNewProjectFromInput);
  input?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      startNewProjectFromInput();
    }
  });

  document.querySelectorAll('.yh-recent-card[data-project-id]').forEach((card) => {
    card.addEventListener('click', async () => {
      setHomeError('');
      try {
        await openDashboardProject(card.dataset.projectId);
        enterStudioMode('');
      } catch (error) {
        setHomeError(error?.message || '打开项目失败。');
      }
    });
  });

  document.querySelectorAll('.yh-tag, .yh-inspiration-card[data-prompt]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!input) return;
      input.value = button.dataset.prompt || `围绕“${button.textContent.trim()}”生成一个有反转、有情绪张力的故事开头。`;
      input.focus();
    });
  });

  document.getElementById('yhBookTypeGroup')?.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-book-type]');
    if (!button) return;
    state.bookType = button.dataset.bookType;
    state.gender = bookTypeToGender(state.bookType);
    state.format = bookTypeToFormat(state.bookType);
    await loadDashboardTrends(state.gender);
    mountDashboardHome();
  });

  document.getElementById('yhStyleGroup')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-writing-style]');
    if (!button) return;
    state.writingStyle = button.dataset.writingStyle;
    mountDashboardHome();
  });

  document.getElementById('btnRefreshTags')?.addEventListener('click', async () => {
    await loadDashboardTrends(state.gender);
    mountDashboardHome();
  });
  document.getElementById('btnRefreshRecs')?.addEventListener('click', async () => {
    await loadDashboardTrends(state.gender);
    mountDashboardHome();
  });
  document.getElementById('btnRefreshTrending')?.addEventListener('click', async () => {
    await loadDashboardTrends(state.gender);
    mountDashboardHome();
  });

  document.getElementById('yhUserCard')?.addEventListener('click', async () => {
    if (dashboardState.user) return;
    try {
      await devLoginDashboard();
      await loadDashboardProjects();
      mountDashboardHome();
      showToast('已通过开发通道登录');
    } catch (error) {
      setHomeError(error?.message || '开发登录失败，请确认后端服务已启动。');
    }
  });
}

export function mountDashboardHome() {
  mountSidebar();
  mountHome();
  mountRightPanel();
  wireHome();
  document.body.dataset.yhRoute = document.body.dataset.yhRoute || 'home';
}

export async function refreshDashboardHome() {
  await Promise.all([
    loadDashboardUser(),
    loadDashboardProjects(),
    loadDashboardTrends(state.gender || 'female')
  ]);
  mountDashboardHome();
}

document.addEventListener('studio-layout-ready', () => {
  window.setTimeout(() => {
    mountDashboardHome();
    refreshDashboardHome();
  }, 0);
});

document.addEventListener('DOMContentLoaded', () => {
  window.setTimeout(() => {
    mountDashboardHome();
    refreshDashboardHome();
  }, 350);
});
