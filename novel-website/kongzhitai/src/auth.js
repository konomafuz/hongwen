/* ==========================================================================
   萤火写作 · Auth & Settings Services (ES Module)
   ========================================================================== */

import * as apiClient from './services/api.js';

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
    <div id="authPopoverCard" style="width:min(400px, 94vw); background:rgba(255, 255, 255, 0.96); backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px); border-radius:20px; border:1px solid var(--border-color); box-shadow:0 20px 60px rgba(0,0,0,0.12); padding:24px; display:flex; flex-direction:column; gap:16px;">
      <div style="display:flex; align-items:center; justify-content:space-between;">
        <h3 id="authPopoverTitle" style="margin:0; font-size:1.15rem; font-weight:800; color:var(--text-main);">登录账号</h3>
        <button id="authPopoverCloseBtn" type="button" style="border:none; background:transparent; font-size:24px; line-height:1; cursor:pointer; color:var(--text-muted); padding:0; display:flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:50%; transition:var(--transition-smooth);">&times;</button>
      </div>
      
      <!-- 极简模式切换 Tabs -->
      <div style="display:flex; border-bottom:1px solid var(--border-color); padding-bottom:2px; gap:16px;">
        <button id="authModeLoginBtn" type="button" data-mode="login" style="border:none; background:transparent; color:var(--primary); font-size:0.9rem; font-weight:700; padding:6px 0; cursor:pointer; transition:var(--transition-smooth); outline:none; border-bottom:2px solid var(--primary);">登录</button>
        <button id="authModeRegisterBtn" type="button" data-mode="register" style="border:none; background:transparent; color:var(--text-muted); font-size:0.9rem; font-weight:700; padding:6px 0; cursor:pointer; transition:var(--transition-smooth); outline:none; border-bottom:2px solid transparent;">注册</button>
      </div>

      <form id="authPopoverForm" style="display:flex; flex-direction:column; gap:12px;">
        <input id="authEmailInput" type="email" required placeholder="邮箱" style="border:1px solid var(--border-color); background:rgba(139, 94, 60, 0.02); border-radius:12px; padding:11px 14px; font-size:0.85rem; color:var(--text-main); outline:none; transition:var(--transition-smooth);">
        <input id="authPasswordInput" type="password" required minlength="6" placeholder="密码（至少6位）" style="border:1px solid var(--border-color); background:rgba(139, 94, 60, 0.02); border-radius:12px; padding:11px 14px; font-size:0.85rem; color:var(--text-main); outline:none; transition:var(--transition-smooth);">
        <input id="authNicknameInput" type="text" placeholder="昵称（注册时可填）" style="display:none; border:1px solid var(--border-color); background:rgba(139, 94, 60, 0.02); border-radius:12px; padding:11px 14px; font-size:0.85rem; color:var(--text-main); outline:none; transition:var(--transition-smooth);">
        <button id="authSubmitBtn" type="submit" style="margin-top:4px; border:none; background:var(--grad-active); color:#fff; border-radius:12px; padding:12px; cursor:pointer; font-weight:700; font-size:0.88rem; box-shadow:var(--shadow-sm); transition:var(--transition-bounce);">立即登录</button>
      </form>

      <div style="display:flex; align-items:center; text-align:center; color:var(--text-muted); font-size:0.75rem; margin:4px 0;">
        <span style="flex:1; border-bottom:1px solid var(--border-color); margin-right:12px;"></span>或<span style="flex:1; border-bottom:1px solid var(--border-color); margin-left:12px;"></span>
      </div>

      <button id="authDevLoginBtn" type="button" style="width:100%; border:1px solid var(--primary); background:transparent; color:var(--primary); border-radius:12px; padding:11px; cursor:pointer; font-weight:700; font-size:0.85rem; display:flex; align-items:center; justify-content:center; transition:var(--transition-smooth);">
        一键测试登录 (开发通道)
      </button>
      <p id="authPopoverHint" style="margin:0; font-size:0.75rem; color:var(--text-muted);">还没有账号？切换到注册即可创建。</p>
    </div>
  `;

  document.body.appendChild(backdrop);

  const card = document.getElementById('authPopoverCard');
  const closeBtn = document.getElementById('authPopoverCloseBtn');
  const loginBtn = document.getElementById('authModeLoginBtn');
  const registerBtn = document.getElementById('authModeRegisterBtn');
  const form = document.getElementById('authPopoverForm');
  const submitBtn = document.getElementById('authSubmitBtn');
  const emailInput = document.getElementById('authEmailInput');
  const passwordInput = document.getElementById('authPasswordInput');
  const nicknameInput = document.getElementById('authNicknameInput');
  const devLoginBtn = document.getElementById('authDevLoginBtn');

  const close = () => {
    backdrop.style.display = 'none';
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (card) {
    card.addEventListener('click', (e) => e.stopPropagation());
  }
  if (loginBtn) {
    loginBtn.addEventListener('click', () => syncAuthPopoverMode(backdrop, 'login'));
  }
  if (registerBtn) {
    registerBtn.addEventListener('click', () => syncAuthPopoverMode(backdrop, 'register'));
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const mode = backdrop.dataset.mode || 'login';
      const email = emailInput.value.trim();
      const password = passwordInput.value.trim();
      const nickname = nicknameInput.value.trim();
      if (!email || !password) {
        showToast('请输入邮箱和密码');
        return;
      }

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
  }

  if (devLoginBtn) {
    devLoginBtn.addEventListener('click', async () => {
      const originalText = devLoginBtn.textContent;
      devLoginBtn.disabled = true;
      devLoginBtn.textContent = '登录中...';
      try {
        const user = await apiClient.devLogin();
        close();
        showToast(`欢迎，${user.nickname || user.email} (测试通道)`);
        await onLoginSuccess(user);
      } catch (err) {
        showToast(err?.message || '一键登录失败，请确保后台已启动');
      } finally {
        devLoginBtn.disabled = false;
        devLoginBtn.textContent = originalText;
      }
    });
  }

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
  const title = document.getElementById('authPopoverTitle');
  const hint = document.getElementById('authPopoverHint');
  const loginBtn = document.getElementById('authModeLoginBtn');
  const registerBtn = document.getElementById('authModeRegisterBtn');
  const nicknameInput = document.getElementById('authNicknameInput');
  const submitBtn = document.getElementById('authSubmitBtn');

  const isRegister = mode === 'register';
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
  const nickname = (user.nickname || '').trim();
  if (nickname) return nickname;
  const email = (user.email || '').trim();
  if (!email) return '已登录用户';
  return email.split('@')[0] || email;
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
    .map(tag => tag.textContent.replace('×', '').trim())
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
  const sidebarAvatar = document.getElementById('sidebarAvatar');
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
    const roleNames = {
      'free': '普通用户',
      'basic': '基础版',
      'pro': '专业版',
      'premium': '旗舰版'
    };
    const roleColors = {
      'free': '#64748b',
      'basic': '#2a9d8f',
      'pro': 'var(--primary, #c77a8e)',
      'premium': '#eab364'
    };
    userBadgeEl.textContent = roleNames[currentUser.role] || '普通用户';
    userBadgeEl.style.backgroundColor = roleColors[currentUser.role] || '#64748b';
    userBadgeEl.style.color = '#ffffff';
    userBadgeEl.style.padding = '2px 6px';
    userBadgeEl.style.borderRadius = '4px';
    
    if (sidebarAvatar && !sidebarAvatar.getAttribute('src')) {
      sidebarAvatar.setAttribute('src', 'assets/images/avatar.png');
    }
    if (btnFooterSettings) btnFooterSettings.title = '设置';
  }

  renderUserCard();

  if (sidebarUserCard) {
    sidebarUserCard.addEventListener('click', (e) => {
      if (e.target.closest('#btnFooterSettings')) return;
      if (!currentUser) authPopover.open('login');
    });
  }

  // Workspace Settings Modal Controls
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
        showToast('设置已保存并同步到后台');
      } catch (err) {
        console.error('Failed to save project settings:', err);
        showToast(err?.message || '设定保存失败，请稍后重试');
      } finally {
        if (btnSaveSettings) {
          btnSaveSettings.disabled = false;
          btnSaveSettings.textContent = originalText;
        }
      }
    };

    if (btnWorkspaceSettings) btnWorkspaceSettings.addEventListener('click', openSettings);
    if (btnFooterSettings) btnFooterSettings.addEventListener('click', openSettings);
    if (btnSettingsClose) {
      btnSettingsClose.addEventListener('click', () => {
        workspaceSettingsModal.classList.remove('active');
      });
    }
    if (btnSaveSettings) btnSaveSettings.addEventListener('click', saveSettings);

    // Close modal on click outside card
    workspaceSettingsModal.addEventListener('click', (e) => {
      if (e.target === workspaceSettingsModal) {
        workspaceSettingsModal.classList.remove('active');
      }
    });
  }

  // Slider input indicators
  const sliders = [
    { sliderId: 'sliderWritingStyle', valId: 'valWritingStyle' },
    { sliderId: 'sliderEmotional', valId: 'valEmotional' },
    { sliderId: 'sliderPacing', valId: 'valPacing' },
    { sliderId: 'sliderDescription', valId: 'valDescription' },
    { sliderId: 'sliderDialogue', valId: 'valDialogue' }
  ];

  sliders.forEach(item => {
    const slider = document.getElementById(item.sliderId);
    const valLabel = document.getElementById(item.valId);
    if (slider && valLabel) {
      slider.addEventListener('input', () => {
        valLabel.textContent = `${slider.value}%`;
      });
    }
  });

  // Keywords Tags Add/Delete Controller
  const btnModalAddKeyword = document.getElementById('btnModalAddKeyword');
  const modalKeywordsList = document.getElementById('modalKeywordsList');

  if (btnModalAddKeyword && modalKeywordsList) {
    btnModalAddKeyword.addEventListener('click', () => {
      const tagText = prompt('请输入新关键词（如：废土、大女主）：');
      if (tagText) {
        const cleanTag = tagText.trim();
        if (cleanTag === '') return;

        const span = document.createElement('span');
        span.className = 'keyword-tag';
        span.innerHTML = `${cleanTag} <span class="tag-remove">×</span>`;

        btnModalAddKeyword.parentNode.insertBefore(span, btnModalAddKeyword);

        span.querySelector('.tag-remove').addEventListener('click', () => {
          span.remove();
          showToast(`已删除关键词标签：${cleanTag}`);
        });

        showToast(`已添加新关键词：${cleanTag}`);
      }
    });
  }

  document.querySelectorAll('.keyword-tag').forEach(tag => {
    const removeBtn = tag.querySelector('.tag-remove');
    if (removeBtn) {
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tagName = tag.textContent.replace('×', '').trim();
        tag.remove();
        showToast(`已删除关键词标签：${tagName}`);
      });
    }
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
