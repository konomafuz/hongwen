// 设置抽屉：账号 / 外观 / 数据分析 / 系统 四个 tab
import { dashboardState } from './dashboard-store.js';
import { state, toggleTheme } from './main.js';
import { mountDashboardHome } from './dashboard-home.js';
import * as apiClient from './services/api.js';
import { renderAnalyticsCards } from './dashboard-pages.js';
import { getPrefs, setPref } from './services/preferences.js';

const FONT_SIZES = [
  { value: 's', label: '小' },
  { value: 'm', label: '中' },
  { value: 'l', label: '大' }
];

let activeDrawer = null;

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function roleLabel(role) {
  switch (role) {
    case 'premium': return '至尊会员';
    case 'vip': return 'VIP 会员';
    case 'free':
    default: return '免费会员';
  }
}

function dailyCreditCap(role) {
  switch (role) {
    case 'premium': return 200;
    case 'vip': return 50;
    case 'free':
    default: return 5;
  }
}

function drawerHtml(tab) {
  const user = dashboardState.user || {};
  const prefs = getPrefs();
  return `
    <div class="yh-settings-overlay" data-open="false">
      <aside class="yh-settings-drawer" role="dialog" aria-label="设置">
        <header class="yh-settings-header">
          <h2>设置</h2>
          <button class="yh-settings-close" type="button" aria-label="关闭">×</button>
        </header>
        <nav class="yh-settings-tabs">
          <button data-tab="account" class="${tab === 'account' ? 'is-active' : ''}">账号</button>
          <button data-tab="appearance" class="${tab === 'appearance' ? 'is-active' : ''}">外观</button>
          <button data-tab="analytics" class="${tab === 'analytics' ? 'is-active' : ''}">数据分析</button>
          <button data-tab="system" class="${tab === 'system' ? 'is-active' : ''}">系统</button>
        </nav>
        <section class="yh-settings-body">
          <div class="yh-settings-panel" data-panel="account" ${tab === 'account' ? '' : 'hidden'}>
            ${renderAccountPanel(user)}
          </div>
          <div class="yh-settings-panel" data-panel="appearance" ${tab === 'appearance' ? '' : 'hidden'}>
            ${renderAppearancePanel(prefs)}
          </div>
          <div class="yh-settings-panel yh-settings-analytics" data-panel="analytics" ${tab === 'analytics' ? '' : 'hidden'}>
            <div class="yh-analytics-host"></div>
          </div>
          <div class="yh-settings-panel" data-panel="system" ${tab === 'system' ? '' : 'hidden'}>
            ${renderSystemPanel()}
          </div>
        </section>
      </aside>
    </div>
  `;
}

function renderAccountPanel(user) {
  if (!user || !user.id) {
    return `<p class="yh-settings-empty">尚未登录。请先在顶部 "登录" 按钮处登录。</p>`;
  }
  const credits = Number(user.credits ?? 0);
  const cap = dailyCreditCap(user.role);
  return `
    <div class="yh-settings-row yh-settings-row-avatar">
      <div class="yh-settings-avatar" aria-hidden="true">${escapeHtml((user.nickname || 'YH').slice(0, 1))}</div>
      <span class="yh-settings-hint">头像上传 · 即将开放</span>
    </div>
    <label class="yh-settings-field">
      <span>昵称</span>
      <div class="yh-settings-inline">
        <input id="yhSettingsNickname" type="text" maxlength="50" value="${escapeHtml(user.nickname || '')}">
        <button type="button" id="yhSaveNickname">保存</button>
      </div>
      <small class="yh-settings-feedback" id="yhNicknameFeedback"></small>
    </label>
    <div class="yh-settings-field">
      <span>邮箱</span>
      <div class="yh-settings-readonly">${escapeHtml(user.email || '—')}</div>
    </div>
    <div class="yh-settings-field">
      <span>会员等级</span>
      <div class="yh-settings-readonly">${escapeHtml(roleLabel(user.role))}</div>
    </div>
    <div class="yh-settings-field">
      <span>灵感币</span>
      <div class="yh-settings-readonly">${credits} <small>明日 0 点重置至 ${cap}</small></div>
    </div>
    <div class="yh-settings-field">
      <span>密码</span>
      <button type="button" class="yh-settings-disabled" disabled>修改密码 · 暂未开放</button>
    </div>
  `;
}

function renderAppearancePanel(prefs) {
  return `
    <div class="yh-settings-field">
      <span>主题</span>
      <div class="yh-settings-theme-grid">
        <button type="button" data-theme="purewhite" class="${state.theme !== 'nightblue' ? 'is-active' : ''}">
          <span class="yh-theme-swatch yh-theme-light"></span>
          点亮模式
        </button>
        <button type="button" data-theme="nightblue" class="${state.theme === 'nightblue' ? 'is-active' : ''}">
          <span class="yh-theme-swatch yh-theme-night"></span>
          暗夜模式
        </button>
      </div>
    </div>
    <div class="yh-settings-field">
      <span>字号</span>
      <div class="yh-settings-segment" data-pref="fontSize">
        ${FONT_SIZES.map((opt) => `
          <button type="button" data-value="${opt.value}" class="${prefs.fontSize === opt.value ? 'is-active' : ''}">${opt.label}</button>
        `).join('')}
      </div>
    </div>
    <div class="yh-settings-field">
      <span>对比度</span>
      <div class="yh-settings-segment" data-pref="contrast">
        <button type="button" data-value="normal" class="${prefs.contrast === 'normal' ? 'is-active' : ''}">普通</button>
        <button type="button" data-value="high" class="${prefs.contrast === 'high' ? 'is-active' : ''}">高对比</button>
      </div>
    </div>
    <div class="yh-settings-field">
      <span>动效</span>
      <label class="yh-settings-switch">
        <input type="checkbox" id="yhMotionToggle" ${prefs.motion === 'on' ? 'checked' : ''}>
        <span>启用 Hero 扫光 / 输入框流动光</span>
      </label>
    </div>
  `;
}

function renderSystemPanel() {
  return `
    <div class="yh-settings-field">
      <span>语言</span>
      <div class="yh-settings-readonly">简体中文</div>
    </div>
    <div class="yh-settings-field">
      <span>数据导出</span>
      <button type="button" class="yh-settings-disabled" disabled>导出我的数据 · 即将开放</button>
    </div>
    <div class="yh-settings-field">
      <button type="button" class="yh-settings-danger" id="yhLogoutBtn">退出登录</button>
    </div>
  `;
}

export function openSettingsDrawer(tab = 'account') {
  if (activeDrawer) {
    switchTab(tab);
    return;
  }
  const host = document.createElement('div');
  host.className = 'yh-settings-host';
  host.innerHTML = drawerHtml(tab);
  document.body.appendChild(host);
  activeDrawer = host;
  document.body.style.overflow = 'hidden';

  requestAnimationFrame(() => {
    host.querySelector('.yh-settings-overlay')?.setAttribute('data-open', 'true');
  });

  bindDrawerEvents(host);
  if (tab === 'analytics') {
    void renderAnalyticsCards(host.querySelector('.yh-analytics-host'), { compact: true });
  }
}

export function closeSettingsDrawer() {
  if (!activeDrawer) return;
  const host = activeDrawer;
  activeDrawer = null;
  document.body.style.overflow = '';
  host.querySelector('.yh-settings-overlay')?.setAttribute('data-open', 'false');
  setTimeout(() => host.remove(), 220);
}

function switchTab(tab) {
  if (!activeDrawer) return;
  activeDrawer.querySelectorAll('.yh-settings-tabs button').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === tab);
  });
  activeDrawer.querySelectorAll('.yh-settings-panel').forEach((panel) => {
    panel.hidden = panel.dataset.panel !== tab;
  });
  if (tab === 'analytics') {
    void renderAnalyticsCards(activeDrawer.querySelector('.yh-analytics-host'), { compact: true });
  }
}

function bindDrawerEvents(host) {
  const overlay = host.querySelector('.yh-settings-overlay');
  host.querySelector('.yh-settings-close')?.addEventListener('click', closeSettingsDrawer);
  overlay?.addEventListener('click', (event) => {
    if (event.target === overlay) closeSettingsDrawer();
  });
  document.addEventListener('keydown', escListener);

  host.querySelectorAll('.yh-settings-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // 账号 tab
  host.querySelector('#yhSaveNickname')?.addEventListener('click', async () => {
    const input = host.querySelector('#yhSettingsNickname');
    const feedback = host.querySelector('#yhNicknameFeedback');
    const nickname = (input?.value || '').trim();
    if (!nickname) {
      if (feedback) {
        feedback.textContent = '昵称不能为空';
        feedback.dataset.kind = 'error';
      }
      return;
    }
    try {
      const updated = await apiClient.updateProfile({ nickname });
      if (dashboardState.user) {
        dashboardState.user = { ...dashboardState.user, ...updated };
      }
      if (feedback) {
        feedback.textContent = '已保存';
        feedback.dataset.kind = 'ok';
      }
      mountDashboardHome();
    } catch (error) {
      if (feedback) {
        feedback.textContent = `保存失败：${error?.message || '请稍后再试'}`;
        feedback.dataset.kind = 'error';
      }
    }
  });

  // 外观 tab
  host.querySelectorAll('[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.theme;
      if (state.theme === theme) return;
      toggleTheme(theme);
      host.querySelectorAll('[data-theme]').forEach((b) => b.classList.toggle('is-active', b.dataset.theme === theme));
    });
  });
  host.querySelectorAll('.yh-settings-segment').forEach((group) => {
    const prefKey = group.dataset.pref;
    group.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        setPref(prefKey, btn.dataset.value);
        group.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });
  });
  host.querySelector('#yhMotionToggle')?.addEventListener('change', (event) => {
    setPref('motion', event.target.checked ? 'on' : 'off');
  });

  // 系统 tab
  host.querySelector('#yhLogoutBtn')?.addEventListener('click', () => {
    apiClient.logout();
    dashboardState.user = null;
    closeSettingsDrawer();
    mountDashboardHome();
  });
}

function escListener(event) {
  if (event.key === 'Escape') closeSettingsDrawer();
}
