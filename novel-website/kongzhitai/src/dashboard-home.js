import { enterStudioMode, state, showToast, toggleTheme } from './main.js';
import {
  createDashboardProject,
  dashboardState,
  devLoginDashboard,
  getActiveBookType,
  getActiveWritingStyle,
  getDisplayName,
  getRecentProjects,
  loadDashboardProjects,
  loadDashboardTrends,
  loadDashboardUser,
  openDashboardProject
} from './dashboard-store.js';

const logoPath = 'assets/images/app-logo.png';
const penPath = 'assets/images/pen-illustration.png';
const ancientRomanceCovers = [
  new URL('../assets/images/covers/ancient-romance/ancient-romance-01.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-02.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-03.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-04.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-05.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-06.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-07.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-08.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-09.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-10.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-11.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-12.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-13.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-14.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-15.png', import.meta.url).href,
  new URL('../assets/images/covers/ancient-romance/ancient-romance-16.png', import.meta.url).href
];
const modernRomanceCovers = [
  new URL('../assets/images/covers/modern-romance/modern-romance-01.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-02.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-03.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-04.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-05.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-06.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-07.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-08.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-09.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-10.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-11.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-12.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-13.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-14.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-15.png', import.meta.url).href,
  new URL('../assets/images/covers/modern-romance/modern-romance-16.png', import.meta.url).href
];
const suspenseColdCovers = [
  new URL('../assets/images/covers/suspense-cold/suspense-cold-01.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-02.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-03.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-04.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-05.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-06.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-07.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-08.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-09.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-10.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-11.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-12.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-13.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-14.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-15.png', import.meta.url).href,
  new URL('../assets/images/covers/suspense-cold/suspense-cold-16.png', import.meta.url).href
];
const ancientRomanceKeywords = ['古风', '古言', '古代', '宫廷', '权谋', '王府', '侯府', '将军', '公主', '皇子', '世子', '和亲', '重生嫡女'];
const modernRomanceKeywords = ['现言', '现代', '都市', '甜宠', '校园', '豪门', '总裁', '契约', '先婚后爱', '破镜重圆', '娱乐圈', '暗恋'];
const suspenseColdKeywords = ['悬疑', '推理', '刑侦', '密室', '探案', '冷系', '破案', '心理', '秘密', '复仇', '罪案', '惊悚'];

const AUDIENCE_OPTIONS = [
  { value: 'male', label: '男频', mark: '♂' },
  { value: 'female', label: '女频', mark: '♀' }
];

const FORMAT_OPTIONS = [
  { value: 'long', label: '长篇小说' },
  { value: 'short', label: '短篇小说' },
  { value: 'drama', label: '短剧剧本' }
];

let selectedTags = [];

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
    import: '<path d="M12 3v12"/><path d="m8 11 4 4 4-4"/><path d="M5 21h14"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8"/><path d="M9 11h6"/>',
    paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.1.24.18.5.21.78"/>'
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

function activeAudience() {
  return getActiveBookType() === 'male_novel' ? 'male' : 'female';
}

function activeFormat() {
  const bookType = getActiveBookType();
  if (bookType === 'short_story') return 'short';
  if (bookType === 'short_drama') return 'drama';
  return 'long';
}

function resolveBookType(audience = activeAudience(), format = activeFormat()) {
  if (format === 'short') return 'short_story';
  if (format === 'drama') return 'short_drama';
  return audience === 'male' ? 'male_novel' : 'female_novel';
}

function bookTypeToFormat(bookType) {
  if (bookType === 'short_story') return 'short_story';
  if (bookType === 'short_drama') return 'short_drama';
  return 'novel';
}

function bookTypeLabel(bookType) {
  const labels = {
    female_novel: '女频长篇',
    male_novel: '男频长篇',
    short_story: '短篇故事',
    short_drama: '短剧剧本'
  };
  return labels[bookType] || '女频长篇';
}

function displayName() {
  return dashboardState.user ? getDisplayName() : '未登录';
}

function roleLabel() {
  const labels = {
    free: '普通版',
    basic: '基础版',
    pro: '专业版',
    premium: '旗舰版',
    vip: '内测用户'
  };
  return labels[dashboardState.user?.role] || '普通版';
}

function projectSubtitle(project) {
  const statusMap = {
    drafting: '创作中',
    completed: '已完成',
    archived: '已归档',
    draft: '草稿'
  };
  return `${bookTypeLabel(project.book_type)} · ${statusMap[project.status] || '书籍'} · ${formatTime(project.updated_at)}`;
}

function trendTags() {
  const tags = dashboardState.trends?.hot_tags || [];
  return tags.slice(0, 6).map((tag) => (
    typeof tag === 'string' ? tag.replace(/^#\s*/, '') : (tag.name || tag.tag || String(tag))
  ));
}

function trendInspirations() {
  return (dashboardState.trends?.inspirations || []).slice(0, 3);
}

function isAncientRomanceInspiration(item = {}) {
  if (getActiveWritingStyle() === 'ancient_elegant') return true;
  const text = [item.title, item.meta, item.prompt, ...(dashboardState.trends?.hot_tags || [])]
    .map((value) => (typeof value === 'string' ? value : (value?.name || value?.tag || '')))
    .join(' ');
  return ancientRomanceKeywords.some((keyword) => text.includes(keyword));
}

function isModernRomanceInspiration(item = {}) {
  if (getActiveWritingStyle() === 'modern_romance') return true;
  const text = [item.title, item.meta, item.prompt, ...(dashboardState.trends?.hot_tags || [])]
    .map((value) => (typeof value === 'string' ? value : (value?.name || value?.tag || '')))
    .join(' ');
  return modernRomanceKeywords.some((keyword) => text.includes(keyword));
}

function isSuspenseColdInspiration(item = {}) {
  if (getActiveWritingStyle() === 'suspense_cold') return true;
  const text = [item.title, item.meta, item.prompt, ...(dashboardState.trends?.hot_tags || [])]
    .map((value) => (typeof value === 'string' ? value : (value?.name || value?.tag || '')))
    .join(' ');
  return suspenseColdKeywords.some((keyword) => text.includes(keyword));
}

function inspirationCoverStyle(item, index) {
  const covers = isAncientRomanceInspiration(item)
    ? ancientRomanceCovers
    : (isSuspenseColdInspiration(item) ? suspenseColdCovers : (isModernRomanceInspiration(item) ? modernRomanceCovers : null));
  if (!covers) return '';
  const cover = covers[index % covers.length];
  return ` style="background-image: url('${cover}');"`;
}

function rankingItems() {
  const keywords = dashboardState.trends?.hot_keywords || [];
  if (keywords.length > 0) {
    return keywords.slice(0, 10).map((item) => ({
      title: item.word || item.keyword || '',
      heat: item.popularity || `${item.frequency || 1}次提取`
    }));
  }
  const books = dashboardState.trends?.hot_books || dashboardState.trends?.books || [];
  return books.slice(0, 10).map((item, index) => ({
    title: item.title || item.book_title || item.name || `热门作品 ${index + 1}`,
    heat: item.heat || item.pop || item.popularity || `${(98.7 - index * 12.5).toFixed(1)}万热度`
  }));
}


function friendlyErrorMessage(error) {
  if (error?.status === 401) return '登录已过期，请重新登录后再新写书。';
  if (error instanceof TypeError || /fetch/i.test(error?.message || '')) {
    return '后端服务没有连接上。请确认 FastAPI 已启动在 http://localhost:8000，并且前端 API 地址指向 /api。';
  }
  return error?.message || '操作失败，请稍后重试。';
}

function setHomeError(message = '') {
  const error = document.getElementById('yhHomeError');
  if (error) error.textContent = message;
}

function mountSidebar() {
  const sidebar = document.querySelector('.sidebar-left');
  if (!sidebar) return;
  const activeRoute = document.body.dataset.yhRoute || 'home';
  const activeClass = (route) => route === activeRoute ? ' is-active' : '';
  const recent = getRecentProjects();
  const userName = displayName();
  const userBadge = dashboardState.user ? roleLabel() : '点击登录';

  sidebar.innerHTML = `
    <div class="yh-brand">
      <img src="${logoPath}" alt="">
      <div><strong>萤火写作</strong><span>点亮你的灵感</span></div>
    </div>
    <div class="yh-sidebar-actions">
      <button class="yh-button-green" id="btnNewBook" type="button">+ 新写书</button>
    </div>
    <nav class="yh-side-nav" aria-label="控制台导航">
      <button class="yh-nav-item${activeClass('home')}" data-route="home">${icon('home')} 首页</button>
      <button class="yh-nav-item${activeClass('books')}" data-route="books">${icon('book')} 我的书架</button>
      <button class="yh-nav-item${activeClass('inspiration')}" data-route="inspiration">${icon('library')} 灵感库</button>
      <button class="yh-nav-item${activeClass('workflow')}" data-route="workflow">${icon('flow')} 工作流</button>
      <button class="yh-nav-item${activeClass('trash')}" data-route="trash">${icon('trash')} 回收站</button>
    </nav>
    <section class="yh-recent">
      <div class="yh-row-title"><span>最近的书</span><button type="button" data-route="books">查看全部 ></button></div>
      <div class="yh-recent-list" id="yhRecentProjects">
        ${dashboardState.loading.projects ? '<p class="yh-empty-text">正在加载书籍...</p>' : ''}
        ${dashboardState.errors.projects ? `<p class="yh-empty-text">书籍加载失败：${escapeHtml(dashboardState.errors.projects)}</p>` : ''}
        ${!dashboardState.loading.projects && !dashboardState.errors.projects && recent.length === 0 ? `
          <div class="yh-recent-empty">
            <img src="${penPath}" alt="">
            <strong>暂无最近书籍</strong>
            <span>先开始写一本新书吧</span>
          </div>
        ` : ''}
        ${recent.map((project, index) => `
          <button class="yh-recent-card" type="button" data-project-id="${escapeHtml(project.id)}">
            <div class="yh-recent-cover" style="background-image: linear-gradient(145deg, ${index % 2 ? '#d6b989, #173c33' : '#78a79a, #173c33'});"></div>
            <div><strong>${escapeHtml(project.title)}</strong><span>${escapeHtml(projectSubtitle(project))}</span></div>
          </button>
        `).join('')}
      </div>
    </section>
    <section class="yh-user">
      <button class="yh-theme-toggle" id="btnThemeToggle" type="button" aria-label="切换主题">
        ${state.theme === 'nightblue' ? icon('sun') : icon('moon')}
      </button>
      <button class="yh-settings-btn" id="btnHomeSettings" type="button" aria-label="设置">
        ${icon('gear')}
      </button>
    </section>
  `;
}

function mountHome() {
  const home = document.getElementById('viewHomepage');
  if (!home) return;
  const tags = trendTags();
  const inspirations = trendInspirations();
  const userName = displayName();
  const audience = activeAudience();
  const format = activeFormat();

  home.innerHTML = `
    <div class="yh-home">
      <div class="yh-topbar">
        <div class="yh-coins">${icon('coin')} 灵感币 <strong>${dashboardState.user ? (Number(dashboardState.user.credits) || 0) : '登录后同步'}</strong></div>
        <button class="yh-login-pill" id="yhLoginTop" type="button">${icon('user')} ${dashboardState.user ? escapeHtml(userName) : '登录'}</button>
      </div>
      <section class="yh-hero">
        <img class="yh-hero-pen" src="${penPath}" alt="">
        <h1 data-text="嘿，今天想写点什么故事呢？">嘿，今天想写点什么故事呢？</h1>
        <p>我可以帮你构思、创作、完善你的故事。</p>
      </section>
      <section class="yh-prompt-area" aria-label="创作输入">
        <div class="yh-choice-row">
          <span>受众选择</span>
          <div class="yh-chip-list" id="yhAudienceGroup">
            ${AUDIENCE_OPTIONS.map((item) => `<button class="yh-chip yh-audience-chip ${audience === item.value ? 'is-active' : ''}" data-audience="${item.value}" type="button"><b>${item.mark}</b>${item.label}</button>`).join('')}
          </div>
        </div>
        <div class="yh-choice-row">
          <span>创作形式</span>
          <div class="yh-chip-list" id="yhFormatGroup">
            ${FORMAT_OPTIONS.map((item) => `<button class="yh-chip ${format === item.value ? 'is-active' : ''}" data-format="${item.value}" type="button">${item.label}</button>`).join('')}
          </div>
        </div>
        <div class="yh-prompt-box">
          <label class="sr-only" for="inspirationInput">输入你的故事灵感</label>
          <textarea id="inspirationInput" placeholder="比如：“如果反派知道自己只是小说角色？”"></textarea>
          <p class="yh-inline-error" id="yhHomeError" aria-live="polite"></p>
          <div class="yh-prompt-actions">
            <button class="yh-attach-button" type="button" aria-label="添加素材">${icon('paperclip')}</button>
            <button class="yh-mode-button" type="button">${icon('star')} AI 脑洞模式 ${icon('down')}</button>
            <div class="yh-prompt-selected-tags" id="yhPromptSelectedTags"></div>
            <button class="yh-send-button" id="btnSendInspiration" type="button" aria-label="进入写作台">${icon('arrow')}</button>
          </div>
        </div>
      </section>
      <section class="yh-section-row">
        <div class="yh-section-head"><h2>热门标签</h2><button type="button" id="btnRefreshTags">换一批</button></div>
        <div class="yh-tag-list">
          ${dashboardState.loading.trends ? '<span class="yh-empty-text">正在加载趋势...</span>' : ''}
          ${dashboardState.errors.trends ? `<span class="yh-empty-text">趋势加载失败：${escapeHtml(dashboardState.errors.trends)}</span>` : ''}
          ${!dashboardState.loading.trends && !dashboardState.errors.trends && tags.length === 0 ? '<span class="yh-empty-text">暂无真实趋势标签。</span>' : ''}
          ${tags.map((tag) => `<button class="yh-tag" type="button" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join('')}
        </div>
      </section>
      <section class="yh-section-row">
        <div class="yh-section-head"><h2>今日题材灵感精选</h2><button type="button" id="btnRefreshRecs">换一批</button></div>
        <div class="yh-inspiration-grid">
          ${!dashboardState.loading.trends && !dashboardState.errors.trends && inspirations.length === 0 ? '<p class="yh-empty-text">暂无真实题材灵感，请稍后刷新。</p>' : ''}
          ${inspirations.map((item, index) => `
            <button class="yh-inspiration-card" type="button" data-prompt="${escapeHtml(item.prompt || item.title || '')}">
              <div class="yh-inspiration-cover cover-${index}"${inspirationCoverStyle(item, index)}></div>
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
  const rankings = rankingItems();
  right.innerHTML = `
    <aside class="yh-home-right">
      <section class="yh-right-card">
        <div class="yh-card-title"><span>🔥 今日热词榜单</span><button type="button" id="btnRefreshTrending">更多榜单 ></button></div>
        <ol class="yh-ranking-list">
          ${rankings.length ? rankings.map((item, index) => `<li><b>${index + 1}</b><span>${escapeHtml(item.title)}</span><em>${escapeHtml(item.heat)}</em></li>`).join('') : '<p class="yh-empty-text">暂无真实榜单。</p>'}
        </ol>
      </section>
      <section class="yh-right-card">
        <div class="yh-card-title"><span>📣 公告</span><button type="button">更多 ></button></div>
        <p>「萤火写作」网页版更新中，创作更流畅，体验更稳定。</p>
      </section>
    </aside>
  `;
}

async function startNewProjectFromInput() {
  const input = document.getElementById('inspirationInput');
  const rawText = input?.value.trim() || '新的萤火故事';
  const tagsPrefix = selectedTags.length ? `[标签: ${selectedTags.map((tag) => `#${tag}`).join(' ')}]\n` : '';
  const prompt = `${tagsPrefix}${rawText}`;
  const button = document.getElementById('btnSendInspiration');
  const bookType = getActiveBookType();

  setHomeError('');
  if (button) button.disabled = true;
  try {
    await createDashboardProject({
      title: rawText.length > 18 ? `${rawText.slice(0, 18)}...` : rawText,
      bookType,
      format: bookTypeToFormat(bookType),
      writingStyle: getActiveWritingStyle(),
      seed: { source: 'home_prompt', prompt }
    });
    if (input) input.value = '';
    selectedTags = [];
    showToast('已创建新书，正在进入写作台。');
    enterStudioMode(rawText);
    await refreshDashboardHome();
  } catch (error) {
    const message = friendlyErrorMessage(error);
    setHomeError(message);
    showToast(message);
  } finally {
    if (button) button.disabled = false;
  }
}

function renderSelectedTags() {
  const container = document.getElementById('yhPromptSelectedTags');
  if (!container) return;
  container.innerHTML = selectedTags.map((tag) => `
    <span class="yh-prompt-tag-capsule" data-tag="${escapeHtml(tag)}">
      #${escapeHtml(tag)}
      <button class="yh-prompt-tag-remove" type="button" aria-label="移除标签">×</button>
    </span>
  `).join('');

  container.querySelectorAll('.yh-prompt-tag-remove').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const tag = button.closest('.yh-prompt-tag-capsule')?.dataset.tag;
      selectedTags = selectedTags.filter((item) => item !== tag);
      renderSelectedTags();
    });
  });

  document.querySelectorAll('.yh-tag').forEach((button) => {
    const tag = button.dataset.tag || button.textContent.trim();
    button.classList.toggle('is-selected', selectedTags.includes(tag));
  });
}

function wireHome() {
  const input = document.getElementById('inspirationInput');
  const loginAction = async () => {
    if (dashboardState.user) return;
    try {
      await devLoginDashboard();
      await loadDashboardProjects();
      mountDashboardHome();
      showToast('已通过开发通道登录。');
    } catch (error) {
      setHomeError(friendlyErrorMessage(error));
    }
  };

  document.getElementById('btnNewBook')?.addEventListener('click', startNewProjectFromInput);
  document.getElementById('btnSendInspiration')?.addEventListener('click', startNewProjectFromInput);
  document.getElementById('yhLoginTop')?.addEventListener('click', loginAction);
  document.getElementById('btnThemeToggle')?.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleTheme(state.theme === 'nightblue' ? 'purewhite' : 'nightblue');
    mountDashboardHome();
  });
  document.getElementById('btnHomeSettings')?.addEventListener('click', async (event) => {
    event.stopPropagation();
    const mod = await import('./settings-drawer.js');
    mod.openSettingsDrawer();
  });
  input?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      startNewProjectFromInput();
    }
  });

  document.querySelectorAll('[data-route]').forEach((button) => {
    button.addEventListener('click', () => {
      document.body.dataset.yhRoute = button.dataset.route || 'home';
      document.dispatchEvent(new CustomEvent('dashboard-route-change', { detail: { route: document.body.dataset.yhRoute } }));
    });
  });

  document.querySelectorAll('.yh-recent-card[data-project-id]').forEach((card) => {
    card.addEventListener('click', async () => {
      setHomeError('');
      try {
        await openDashboardProject(card.dataset.projectId);
        enterStudioMode('');
      } catch (error) {
        setHomeError(friendlyErrorMessage(error));
      }
    });
  });

  document.querySelectorAll('.yh-tag').forEach((button) => {
    button.addEventListener('click', () => {
      const tag = button.dataset.tag || button.textContent.trim();
      selectedTags = selectedTags.includes(tag)
        ? selectedTags.filter((item) => item !== tag)
        : selectedTags.concat(tag).slice(0, 5);
      renderSelectedTags();
    });
  });

  document.querySelectorAll('.yh-inspiration-card[data-prompt]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!input) return;
      input.value = button.dataset.prompt || `围绕“${button.textContent.trim()}”生成一个有反转、有情绪张力的故事开头。`;
      input.focus();
    });
  });

  const updateBookTypeChoice = async () => {
    const audience = document.querySelector('#yhAudienceGroup .is-active')?.dataset.audience || activeAudience();
    const format = document.querySelector('#yhFormatGroup .is-active')?.dataset.format || activeFormat();
    state.bookType = resolveBookType(audience, format);
    state.gender = state.bookType === 'male_novel' ? 'male' : 'female';
    state.format = bookTypeToFormat(state.bookType);
    await loadDashboardTrends(state.gender);
    mountDashboardHome();
  };

  document.getElementById('yhAudienceGroup')?.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-audience]');
    if (!button) return;
    document.querySelectorAll('#yhAudienceGroup .yh-chip').forEach((item) => item.classList.remove('is-active'));
    button.classList.add('is-active');
    await updateBookTypeChoice();
  });

  document.getElementById('yhFormatGroup')?.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-format]');
    if (!button) return;
    document.querySelectorAll('#yhFormatGroup .yh-chip').forEach((item) => item.classList.remove('is-active'));
    button.classList.add('is-active');
    await updateBookTypeChoice();
  });

  ['btnRefreshTags', 'btnRefreshRecs', 'btnRefreshTrending'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', async () => {
      await loadDashboardTrends(state.gender || 'female');
      mountDashboardHome();
    });
  });

  renderSelectedTags();
}

export function mountDashboardHome() {
  document.body.dataset.yhRoute = document.body.dataset.yhRoute || 'home';
  mountSidebar();
  mountHome();
  mountRightPanel();
  wireHome();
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
