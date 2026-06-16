import { enterStudioMode } from './main.js';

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

function mountSidebar() {
  const sidebar = document.querySelector('.sidebar-left');
  if (!sidebar) return;
  const activeRoute = document.body.dataset.yhRoute || 'home';
  const activeClass = (route) => route === activeRoute ? ' is-active' : '';

  sidebar.innerHTML = `
    <div class="yh-brand">
      <img src="${logoPath}" alt="">
      <div><strong>萤火写作</strong><span>你的故事，由你主导</span></div>
    </div>
    <div class="yh-sidebar-actions">
      <button class="yh-button-green" id="btnNewBook">＋ 新建工作流</button>
      <button class="yh-button-light" id="btnImportBook">♙ 导入工作流</button>
    </div>
    <nav class="yh-side-nav" aria-label="控制台导航">
      <button class="yh-nav-item${activeClass('home')}" data-route="home">${icon('home')} 首页</button>
      <button class="yh-nav-item${activeClass('inspiration')}" data-route="inspiration">${icon('library')} 灵感库</button>
      <button class="yh-nav-item${activeClass('workflow')}" data-route="workflow">${icon('flow')} 工作流</button>
      <button class="yh-nav-item${activeClass('automation')}" data-route="automation">${icon('grid')} 自动化</button>
      <button class="yh-nav-item${activeClass('trash')}" data-route="trash">${icon('trash')} 回收站</button>
    </nav>
    <section class="yh-recent">
      <div class="yh-row-title"><span>最近运行</span><button type="button">查看全部 ›</button></div>
      <div class="yh-recent-list">
        ${[
          ['长篇大纲体验', '已完成 · 2 分钟前'],
          ['章节去AI味工作流', '已完成 · 1 小时前'],
          ['人物一致性检查', '已完成 · 3 小时前'],
          ['爆款拆书工作流', '已完成 · 昨天 22:10'],
        ].map((item, index) => `
          <article class="yh-recent-card">
            <div class="yh-recent-cover" style="background-image: linear-gradient(145deg, ${index % 2 ? '#d6b989, #173c33' : '#9dbdc0, #173c33'});"></div>
            <div><strong>${item[0]}</strong><span>${item[1]}</span></div>
          </article>
        `).join('')}
      </div>
    </section>
    <section class="yh-upgrade">
      <h3>♛ 升级专业版</h3>
      <p>解锁更多工作流与高级功能</p>
      <button type="button">立即升级</button>
    </section>
    <section class="yh-user">
      <div class="yh-user-avatar"></div>
      <div><strong>未登录</strong><span>点击登录</span></div>
      <button type="button" aria-label="设置">⚙</button>
    </section>
  `;
}

function mountHome() {
  const home = document.getElementById('viewHomepage');
  if (!home) return;

  home.innerHTML = `
    <div class="yh-home">
      <div class="yh-topbar">
        <div class="yh-coins">✪ 灵感币 <strong>12,568</strong></div>
        <span class="yh-top-icon">${icon('bell')}</span>
        <span class="yh-top-icon">${icon('book')}</span>
        <span class="yh-top-icon">${icon('user')}</span>
      </div>
      <section class="yh-hero">
        <h1>嘿，今天想写点什么故事呢？</h1>
        <p>我可以帮你构思、创作、完善你的故事。</p>
        <div class="yh-divider"></div>
      </section>
      <section class="yh-prompt-area" aria-label="创作输入">
        <div class="yh-choice-row">
          <span>受众选择</span>
          <div class="yh-chip-list">
            <button class="yh-chip">☻ 全部</button>
            <button class="yh-chip is-active">◎ 男频</button>
          </div>
        </div>
        <div class="yh-choice-row">
          <span>创作形式</span>
          <div class="yh-chip-list">
            <button class="yh-chip">长篇小说</button>
            <button class="yh-chip">短篇小说</button>
            <button class="yh-chip">短剧剧本</button>
            <button class="yh-chip">漫画脚本</button>
            <button class="yh-chip">互动故事</button>
          </div>
        </div>
        <div class="yh-prompt-box">
          <label class="sr-only" for="inspirationInput">输入你的故事灵感</label>
          <textarea id="inspirationInput" placeholder="比如：“如果反派知道自己只是小说角色？”"></textarea>
          <div class="yh-prompt-actions">
            <button class="yh-mode-button" type="button">✧ AI 语润模式⌄</button>
            <button class="yh-send-button" id="btnSendInspiration" type="button" aria-label="开始生成">→</button>
          </div>
        </div>
      </section>
      <section class="yh-section-row">
        <div class="yh-section-head"><h2>🔥 热门标签</h2><button type="button">⟳ 换一批</button></div>
        <div class="yh-tag-list">
          ${['反转剧情', '高能爽点', '强设定', '成长逆袭', '悬疑推理', '群像故事'].map((tag) => `<button class="yh-tag">${tag}</button>`).join('')}
        </div>
      </section>
      <section class="yh-section-row">
        <div class="yh-section-head"><h2>⭐ 今日题材灵感精选</h2><button type="button">⟳ 换一批</button></div>
        <div class="yh-inspiration-grid">
          ${[
            ['时间循环：第七次重启', '主角被困在同一天，不断重启，十次失败后真相浮出水面。'],
            ['赛博修仙：数据成道', '在科技与修真并存的未来，数据即功法，代码即飞升。'],
            ['末世下的温柔法则', '世界崩塌，秩序消失，唯有温柔比武力更拥有力量。'],
          ].map((item) => `
            <article class="yh-inspiration-card">
              <div class="yh-inspiration-cover"></div>
              <div><h3>${item[0]}</h3><p>${item[1]}</p></div>
            </article>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

function mountRightPanel() {
  const right = document.getElementById('sidebarRightHome');
  if (!right) return;

  right.innerHTML = `
    <div class="yh-right">
      <section class="yh-event-card">
        <span class="pill">🔥 热门活动</span>
        <h3>AI 写作训练营 · 第一期</h3>
        <p>手把手教你用萤火写作创作百万字爆款小说，优秀学员将获签约机会！</p>
        <a href="#">立即报名</a>
      </section>
      <section class="yh-news-card">
        <header><h3>🔥 今日热门创作指引</h3><button type="button">⟳ 换一批　<span>实时更新</span></button></header>
        <article class="yh-news-item"><span class="yh-news-icon">💡</span><div><strong>如果主角获得了“预知梦”，却无法改变梦中的结局？</strong><p>1.2k 人在讨论　327 个延展梗图</p></div></article>
      </section>
      ${[
        ['🔔', '系统公告', '“萤火写作”网页版更新优化完成，创作更流畅。', '2 小时前'],
        ['🎁', '创作活动', '参与“夏日故事挑战赛”，赢取限定周边！', '1 天前'],
        ['🛡', '系统状态', '当前服务运行正常，写作体验稳定流畅。', '3 小时前'],
      ].map((item) => `
        <section class="yh-news-card">
          <article class="yh-news-item">
            <span class="yh-news-icon">${item[0]}</span>
            <div><strong>${item[1]} <small>${item[3]}</small></strong><p>${item[2]}</p></div>
            <span>›</span>
          </article>
        </section>
      `).join('')}
    </div>
  `;
}

function wireHome() {
  const input = document.getElementById('inspirationInput');
  document.getElementById('btnNewBook')?.addEventListener('click', () => input?.focus());
  document.getElementById('btnSendInspiration')?.addEventListener('click', () => {
    if (!input) return;
    const text = input.value.trim() || '如果反派知道自己只是小说角色？';
    input.value = '';
    enterStudioMode(text);
  });
  document.querySelectorAll('.yh-chip, .yh-tag').forEach((button) => {
    button.addEventListener('click', () => {
      if (!input) return;
      const text = button.textContent.replace(/[☻◎]/g, '').trim();
      input.value = `围绕“${text}”生成一个有反转、有情绪张力的故事开端。`;
      input.focus();
    });
  });
}

function mountDashboardHome() {
  mountSidebar();
  mountHome();
  mountRightPanel();
  wireHome();
  document.body.dataset.yhRoute = document.body.dataset.yhRoute || 'home';
}

document.addEventListener('studio-layout-ready', () => {
  window.setTimeout(mountDashboardHome, 0);
});

document.addEventListener('DOMContentLoaded', () => {
  window.setTimeout(mountDashboardHome, 350);
});
