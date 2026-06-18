import * as apiClient from './services/api.js';

const ENABLE_DEV_LOGIN_UI = String(import.meta.env?.VITE_ENABLE_MOCK_FALLBACK || '').toLowerCase() === 'true';

function ensureAuthPopover(showToast, onLoginSuccess) {
  let backdrop = document.getElementById('authPopoverBackdrop');
  if (backdrop) {
    return {
      open: (mode = 'login') => {
        backdrop.dataset.mode = mode;
        syncAuthPopoverMode(backdrop, mode);
        backdrop.style.display = 'flex';
      },
      close: () => {
        backdrop.style.display = 'none';
      }
    };
  }

  backdrop = document.createElement('div');
  backdrop.id = 'authPopoverBackdrop';
  backdrop.dataset.mode = 'login';
  backdrop.style.cssText = [
    'position:fixed',
    'inset:0',
    'background:rgba(15,23,42,0.42)',
    'display:none',
    'align-items:center',
    'justify-content:center',
    'z-index:9999',
    'padding:16px'
  ].join(';');

  backdrop.innerHTML = `
    <div id="authPopoverCard" style="width:min(400px,94vw);background:rgba(255,255,255,.96);backdrop-filter:blur(20px);border-radius:20px;border:1px solid var(--border-color);box-shadow:0 20px 60px rgba(0,0,0,.12);padding:24px;display:flex;flex-direction:column;gap:16px;">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <h3 id="authPopoverTitle" style="margin:0;font-size:1.15rem;font-weight:800;color:var(--text-main);">登录账号</h3>
        <button id="authPopoverCloseBtn" type="button" style="border:none;background:transparent;font-size:24px;line-height:1;cursor:pointer;color:var(--text-muted);padding:0;width:28px;height:28px;border-radius:50%;">&times;</button>
      </div>
      <div style="display:flex;border-bottom:1px solid var(--border-color);padding-bottom:2px;gap:16px;">
        <button id="authModeLoginBtn" type="button" data-mode="login" style="border:none;background:transparent;color:var(--primary);font-size:.9rem;font-weight:700;padding:6px 0;cursor:pointer;border-bottom:2px solid var(--primary);">登录</button>
        <button id="authModeRegisterBtn" type="button" data-mode="register" style="border:none;background:transparent;color:var(--text-muted);font-size:.9rem;font-weight:700;padding:6px 0;cursor:pointer;border-bottom:2px solid transparent;">注册</button>
      </div>
      <form id="authPopoverForm" style="display:flex;flex-direction:column;gap:12px;">
        <input id="authEmailInput" type="email" required placeholder="邮箱" style="border:1px solid var(--border-color);background:rgba(139,94,60,.02);border-radius:12px;padding:11px 14px;font-size:.85rem;color:var(--text-main);outline:none;">
        <input id="authPasswordInput" type="password" required minlength="6" placeholder="密码（至少 6 位）" style="border:1px solid var(--border-color);background:rgba(139,94,60,.02);border-radius:12px;padding:11px 14px;font-size:.85rem;color:var(--text-main);outline:none;">
        <input id="authNicknameInput" type="text" placeholder="昵称（注册时填写）" style="display:none;border:1px solid var(--border-color);background:rgba(139,94,60,.02);border-radius:12px;padding:11px 14px;font-size:.85rem;color:var(--text-main);outline:none;">
        <button id="authSubmitBtn" type="submit" style="margin-top:4px;border:none;background:var(--grad-active);color:#fff;border-radius:12px;padding:12px;cursor:pointer;font-weight:700;font-size:.88rem;box-shadow:var(--shadow-sm);">立即登录</button>
      </form>
      ${ENABLE_DEV_LOGIN_UI ? '<button id="authDevLoginBtn" type="button" style="width:100%;border:1px solid var(--primary);background:transparent;color:var(--primary);border-radius:12px;padding:11px;cursor:pointer;font-weight:700;font-size:.85rem;">一键测试登录（开发通道）</button>' : ''}
      <p id="authPopoverHint" style="margin:0;font-size:.75rem;color:var(--text-muted);">还没有账号？切换到注册即可创建。</p>
    </div>
  `;

  document.body.appendChild(backdrop);

  const close = () => {
    backdrop.style.display = 'none';
  };
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.getElementById('authPopoverCard')?.addEventListener('click', (e) => e.stopPropagation());
  document.getElementById('authPopoverCloseBtn')?.addEventListener('click', close);
  document.getElementById('authModeLoginBtn')?.addEventListener('click', () => syncAuthPopoverMode(backdrop, 'login'));
  document.getElementById('authModeRegisterBtn')?.addEventListener('click', () => syncAuthPopoverMode(backdrop, 'register'));

  document.getElementById('authPopoverForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const mode = backdrop.dataset.mode || 'login';
    const email = document.getElementById('authEmailInput').value.trim();
    const password = document.getElementById('authPasswordInput').value.trim();
    const nickname = document.getElementById('authNicknameInput').value.trim() || email.split('@')[0];
    if (!email || !password) {
      showToast('请输入邮箱和密码');
      return;
    }
    const submitBtn = document.getElementById('authSubmitBtn');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = mode === 'register' ? '注册中...' : '登录中...';
    try {
      const user = mode === 'register'
        ? await apiClient.register(email, password, nickname)
        : await apiClient.login(email, password);
      close();
      showToast(`欢迎，${user.nickname || user.email}`);
      await onLoginSuccess(user);
    } catch (err) {
      showToast(err?.message || '登录失败，请稍后重试');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });

  document.getElementById('authDevLoginBtn')?.addEventListener('click', async () => {
    try {
      const user = await apiClient.devLogin();
      close();
      showToast(`欢迎，${user.nickname || user.email}（测试通道）`);
      await onLoginSuccess(user);
    } catch (err) {
      showToast(err?.message || '测试登录失败，请确认后端开发通道已开启');
    }
  });

  return {
    open: (mode = 'login') => {
      backdrop.dataset.mode = mode;
      syncAuthPopoverMode(backdrop, mode);
      backdrop.style.display = 'flex';
    },
    close
  };
}

function syncAuthPopoverMode(backdrop, mode) {
  backdrop.dataset.mode = mode;
  const isRegister = mode === 'register';
  const title = document.getElementById('authPopoverTitle');
  const hint = document.getElementById('authPopoverHint');
  const nicknameInput = document.getElementById('authNicknameInput');
  const submitBtn = document.getElementById('authSubmitBtn');
  const loginBtn = document.getElementById('authModeLoginBtn');
  const registerBtn = document.getElementById('authModeRegisterBtn');
  if (title) title.textContent = isRegister ? '注册账号' : '登录账号';
  if (hint) hint.textContent = isRegister ? '已有账号？切换到登录即可。' : '还没有账号？切换到注册即可创建。';
  if (nicknameInput) nicknameInput.style.display = isRegister ? 'block' : 'none';
  if (submitBtn) submitBtn.textContent = isRegister ? '立即注册' : '立即登录';
  if (loginBtn) {
    loginBtn.style.color = isRegister ? 'var(--text-muted)' : 'var(--primary)';
    loginBtn.style.borderBottom = isRegister ? '2px solid transparent' : '2px solid var(--primary)';
  }
  if (registerBtn) {
    registerBtn.style.color = isRegister ? 'var(--primary)' : 'var(--text-muted)';
    registerBtn.style.borderBottom = isRegister ? '2px solid var(--primary)' : '2px solid transparent';
  }
}

function normalizeDisplayName(user) {
  if (!user) return '未登录';
  return (user.nickname || '').trim() || (user.email || '').split('@')[0] || '已登录用户';
}

function collectSettingsPayload() {
  const genre = document.getElementById('storyGenreSelect')?.value || null;
  const pov = document.getElementById('storyPOVSelect')?.value || '';
  const time = document.getElementById('storyTimeSelect')?.value || '';
  const space = document.getElementById('storySpaceSelect')?.value || '';
  const style = document.getElementById('storyStyleSelect')?.value || '';
  const audience = document.getElementById('storyAudienceSelect')?.value || '';
  const coreTheme = document.getElementById('coreThemeText')?.value.trim() || '';
  const globalNotes = document.getElementById('globalNotesText')?.value.trim() || '';
  const keywords = Array.from(document.querySelectorAll('#modalKeywordsList .keyword-tag'))
    .map((tag) => tag.textContent.replace('×', '').trim())
    .filter(Boolean);
  const rawContent = [
    coreTheme ? `## 核心主题\n${coreTheme}` : '',
    keywords.length > 0 ? `## 关键词\n${keywords.join('、')}` : '',
    globalNotes ? `## 全局备注\n${globalNotes}` : ''
  ].filter(Boolean).join('\n\n');
  return {
    genre,
    world_view: JSON.stringify({ pov, time, space, style, audience }),
    raw_content: rawContent
  };
}

export function initAuthAndSettings(showToast, options = {}) {
  const onLoginSuccess = options.onLoginSuccess || (async () => {});
  const getActiveProjectId = options.getActiveProjectId || (() => null);
  const getProjectSettings = options.getProjectSettings || (() => null);
  const onSettingsSaved = options.onSettingsSaved || (() => {});
  let currentUser = options.initialUser || null;

  const sidebarUserCard = document.querySelector('.sidebar-user-card');
  const userNameEl = sidebarUserCard ? sidebarUserCard.querySelector('.user-name') : null;
  const userBadgeEl = sidebarUserCard ? sidebarUserCard.querySelector('.user-badge') : null;
  const btnFooterSettings = document.getElementById('btnFooterSettings');
  const authPopover = ensureAuthPopover(showToast, async (user) => {
    currentUser = user;
    renderUserCard();
    await onLoginSuccess(user);
  });

  function renderUserCard() {
    if (!userNameEl || !userBadgeEl) return;
    if (!currentUser) {
      userNameEl.textContent = '未登录';
      userBadgeEl.textContent = '点击登录';
      if (btnFooterSettings) btnFooterSettings.title = '请先登录';
      return;
    }
    userNameEl.textContent = normalizeDisplayName(currentUser);
    const roleNames = { free: '免费试用', vip: 'VIP 内测', premium: '旗舰版' };
    userBadgeEl.textContent = roleNames[currentUser.role] || '免费试用';
    userBadgeEl.style.backgroundColor = currentUser.role === 'free' ? '#64748b' : '#0f766e';
    userBadgeEl.style.color = '#ffffff';
    userBadgeEl.style.padding = '2px 6px';
    userBadgeEl.style.borderRadius = '4px';
    if (btnFooterSettings) btnFooterSettings.title = '设置';
  }

  renderUserCard();
  sidebarUserCard?.addEventListener('click', (e) => {
    if (e.target.closest('#btnFooterSettings')) return;
    if (!currentUser) authPopover.open('login');
  });

  const workspaceSettingsModal = document.getElementById('workspaceSettingsModal');
  const btnWorkspaceSettings = document.getElementById('btnWorkspaceSettings');
  const btnSettingsClose = document.getElementById('btnSettingsClose');
  const btnSaveSettings = document.getElementById('btnSaveSettings');
  if (workspaceSettingsModal) {
    const openSettings = () => {
      if (!currentUser) {
        authPopover.open('login');
        return;
      }
      workspaceSettingsModal.classList.add('active');
    };
    const saveSettings = async () => {
      const projectId = getActiveProjectId();
      if (!projectId) {
        showToast('请先创建或打开项目后再保存设定');
        return;
      }
      const originalText = btnSaveSettings ? btnSaveSettings.textContent : '';
      if (btnSaveSettings) {
        btnSaveSettings.disabled = true;
        btnSaveSettings.textContent = '保存中...';
      }
      try {
        const existingSettings = getProjectSettings();
        const payload = collectSettingsPayload();
        const saved = existingSettings?.id
          ? await apiClient.updateSettings(projectId, payload)
          : await apiClient.createSettings(projectId, payload);
        onSettingsSaved(saved);
        workspaceSettingsModal.classList.remove('active');
        showToast('设定已保存并同步到后端');
      } catch (err) {
        showToast(err?.message || '设定保存失败，请稍后重试');
      } finally {
        if (btnSaveSettings) {
          btnSaveSettings.disabled = false;
          btnSaveSettings.textContent = originalText;
        }
      }
    };
    btnWorkspaceSettings?.addEventListener('click', openSettings);
    btnFooterSettings?.addEventListener('click', openSettings);
    btnSettingsClose?.addEventListener('click', () => workspaceSettingsModal.classList.remove('active'));
    btnSaveSettings?.addEventListener('click', saveSettings);
    workspaceSettingsModal.addEventListener('click', (e) => {
      if (e.target === workspaceSettingsModal) workspaceSettingsModal.classList.remove('active');
    });
  }

  document.getElementById('btnModalAddKeyword')?.addEventListener('click', () => {
    const tagText = prompt('请输入新关键词，例如：废土、大女主、悬疑反转');
    const cleanTag = (tagText || '').trim();
    const modalKeywordsList = document.getElementById('modalKeywordsList');
    if (!cleanTag || !modalKeywordsList) return;
    const span = document.createElement('span');
    span.className = 'keyword-tag';
    span.innerHTML = `${cleanTag} <span class="tag-remove">×</span>`;
    document.getElementById('btnModalAddKeyword').parentNode.insertBefore(span, document.getElementById('btnModalAddKeyword'));
    span.querySelector('.tag-remove')?.addEventListener('click', () => span.remove());
    showToast(`已添加关键词：${cleanTag}`);
  });

  return {
    setAuthUser(user) {
      currentUser = user || null;
      renderUserCard();
    },
    openAuthModal(mode = 'login') {
      authPopover.open(mode);
    }
  };
}
