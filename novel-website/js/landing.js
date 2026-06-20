import * as apiClient from '../kongzhitai/src/services/api.js';

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map((link) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        return document.querySelector(href);
      }
      return null;
    })
    .filter(Boolean);

  const setHeaderState = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 16);
  };

  const activateNav = () => {
    const current = sections.findLast((section) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= 160;
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('is-active', current && href === `#${current.id}`);
    });
  };

  setHeaderState();
  activateNav();
  window.addEventListener('scroll', () => {
    setHeaderState();
    activateNav();
  }, { passive: true });

  const tabs = Array.from(document.querySelectorAll('.feature-tab'));
  const showcase = document.querySelector('.feature-showcase');
  const copyTitle = showcase?.querySelector('.feature-copy h2');
  const pill = showcase?.querySelector('.feature-copy .pill');
  const points = showcase?.querySelectorAll('.feature-points li');
  const editorTitle = showcase?.querySelector('.editor-preview article h3');
  const editorParagraphs = showcase?.querySelectorAll('.editor-preview article p');

  const tabContent = {
    long: {
      pill: '深度长篇辅助',
      title: '长篇写作',
      points: [
        ['总纲章节管理', '章节内容全局管控，科学梳理故事大纲，确保主线明确、剧情逻辑严密清晰。'],
        ['人物角色管理', '立体化角色属性与关系卡片映射，避免人物设定冲突和关系链混乱。'],
        ['AI 精细节优化', '基于高阶语料库进行深层自审、润色、续写与情节补全。'],
      ],
      editorTitle: '第一卷 · 傲世长歌',
      editor: [
        '狂风卷着黄沙，直直扑向这座破落的边境古道。沈无双紧了紧身上的黑色披风，嘴角溢出一丝冷笑。',
        '“既然来了，何必跟逃呢？”他低声道，四周静得可怕，只有马蹄下的细沙被不时踏出流走。',
      ],
    },
    short: {
      pill: '短篇灵感成稿',
      title: '短篇写作',
      points: [
        ['灵感快速扩写', '把一句梗概拆成开场、冲突、反转与收束，快速形成完整短篇骨架。'],
        ['情绪节奏校准', '针对爽点、泪点、反转点给出节奏建议，避免短篇中段松散。'],
        ['多版本标题简介', '自动生成平台友好的标题、简介和推荐语，方便快速测试方向。'],
      ],
      editorTitle: '短篇 · 雨夜来信',
      editor: [
        '她拆开那封迟到十年的信，纸页边缘已经泛黄。窗外的雨忽然停了，像有人替她按下了世界的静音键。',
        '信里没有解释，只有一句话：如果你还记得海棠树下的约定，今晚十二点，请回头。',
      ],
    },
    script: {
      pill: '剧本分场推演',
      title: '剧本创作',
      points: [
        ['分场结构生成', '围绕人物目标拆出场景、冲突和转场，让剧本节奏更适合短视频表达。'],
        ['对白口语优化', '把说明性文字转成更自然的角色对白，并保留人物的语气差异。'],
        ['拍摄提示整理', '自动补充场景、动作和情绪提示，方便后续分镜与拍摄沟通。'],
      ],
      editorTitle: '短剧 · 第 8 场',
      editor: [
        '内景，旧书店，傍晚。女主推门而入，铃铛声响起。男主抬头，手里的旧照片滑落在桌面。',
        '女主压低声音：“你早就知道我会来？”男主没有回答，只把那张照片推到灯下。',
      ],
    },
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.featureTab;
      const content = tabContent[key];
      if (!content) return;

      tabs.forEach((item) => {
        item.classList.toggle('is-active', item === tab);
        item.setAttribute('aria-selected', item === tab ? 'true' : 'false');
      });

      if (pill) pill.textContent = content.pill;
      if (copyTitle) copyTitle.textContent = content.title;
      points?.forEach((item, index) => {
        const [label, body] = content.points[index];
        item.innerHTML = `<strong>${label}：</strong>${body}`;
      });
      if (editorTitle) editorTitle.textContent = content.editorTitle;
      editorParagraphs?.forEach((item, index) => {
        item.textContent = content.editor[index];
      });
    });
  });

  // ==========================================
  // 登录与注册弹窗及导航栏状态维护逻辑
  // ==========================================
  const showToast = (message, duration = 3000) => {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>✧</span> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('removing');
      toast.addEventListener('animationend', () => toast.remove());
    }, duration);
  };

  const backdrop = document.getElementById('auth-backdrop');
  const closeBtn = document.getElementById('auth-close-btn');
  const tabLogin = document.getElementById('auth-tab-login');
  const tabRegister = document.getElementById('auth-tab-register');
  const form = document.getElementById('auth-form');
  const nicknameGroup = document.getElementById('auth-nickname-group');
  const submitBtn = document.getElementById('auth-submit-btn');
  const devBtn = document.getElementById('auth-dev-btn');
  const titleEl = document.getElementById('auth-title');

  let currentMode = 'login';
  let currentUser = null;

  const openAuthModal = (mode = 'login') => {
    currentMode = mode;
    switchMode(mode);
    backdrop?.classList.add('active');
  };

  const closeAuthModal = () => {
    backdrop?.classList.remove('active');
    form?.reset();
  };

  const switchMode = (mode) => {
    currentMode = mode;
    const nicknameInput = document.getElementById('auth-nickname');
    if (mode === 'login') {
      tabLogin?.classList.add('active');
      tabRegister?.classList.remove('active');
      if (nicknameGroup) nicknameGroup.style.display = 'none';
      if (submitBtn) submitBtn.textContent = '立即登录';
      if (titleEl) titleEl.textContent = '登录账号';
      nicknameInput?.removeAttribute('required');
    } else {
      tabRegister?.classList.add('active');
      tabLogin?.classList.remove('active');
      if (nicknameGroup) nicknameGroup.style.display = 'block';
      if (submitBtn) submitBtn.textContent = '立即注册';
      if (titleEl) titleEl.textContent = '注册账号';
      nicknameInput?.setAttribute('required', 'required');
    }
  };

  // 绑定弹窗控制事件
  closeBtn?.addEventListener('click', closeAuthModal);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeAuthModal();
  });
  tabLogin?.addEventListener('click', () => switchMode('login'));
  tabRegister?.addEventListener('click', () => switchMode('register'));

  // 渲染已登录的导航栏
  const renderNavUser = (user) => {
    const container = document.getElementById('nav-auth-container');
    if (!container) return;
    const nickname = user.nickname || user.email.split('@')[0];
    const avatarSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23FFD066"><circle cx="12" cy="8" r="4"/><path d="M12 14c-6.1 0-8 4-8 4v2h16v-2s-1.9-4-8-4z"/></svg>`;

    container.innerHTML = `
      <div class="nav-user-menu" id="nav-user-menu">
        <button class="nav-user-trigger" id="nav-user-trigger">
          <img class="nav-user-avatar" src="${avatarSvg}" alt="用户头像">
          <span class="nav-user-name">${nickname}</span>
          <span class="nav-user-arrow">▼</span>
        </button>
        <div class="nav-user-dropdown">
          <a href="/kongzhitai/" class="dropdown-item">进入工作台</a>
          <button class="dropdown-item logout" id="logout-btn">退出登录</button>
        </div>
      </div>
    `;

    document.getElementById('logout-btn')?.addEventListener('click', () => {
      localStorage.removeItem('hongwen-access-token');
      currentUser = null;
      renderNavLoginBtn();
      showToast('已安全退出登录');
    });
  };

  // 渲染未登录的导航栏登录按钮
  const renderNavLoginBtn = () => {
    const container = document.getElementById('nav-auth-container');
    if (!container) return;
    container.innerHTML = `
      <a class="login-link" href="#login" aria-label="登录" id="login-trigger-btn">
        <span class="user-dot" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="8" r="3.25"></circle>
            <path d="M5.75 19c.7-3.1 3-5 6.25-5s5.55 1.9 6.25 5"></path>
          </svg>
        </span>
        登录
      </a>
    `;
    document.getElementById('login-trigger-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      openAuthModal('login');
    });
  };

  // 校验登录状态
  const checkLoginState = async () => {
    const token = localStorage.getItem('hongwen-access-token');
    if (!token) {
      renderNavLoginBtn();
      return;
    }
    try {
      const user = await apiClient.getCurrentUser();
      if (user) {
        currentUser = user;
        renderNavUser(user);
      } else {
        renderNavLoginBtn();
      }
    } catch (e) {
      localStorage.removeItem('hongwen-access-token');
      renderNavLoginBtn();
    }
  };

  // 提交登录/注册表单
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value.trim();
    const nickname = document.getElementById('auth-nickname')?.value.trim();

    if (!email || !password) {
      showToast('请输入电子邮箱和密码');
      return;
    }

    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = currentMode === 'login' ? '登录中...' : '注册中...';

    try {
      let user;
      if (currentMode === 'login') {
        user = await apiClient.login(email, password);
        showToast(`欢迎回来，${user.nickname || email.split('@')[0]}！`);
      } else {
        user = await apiClient.register(email, password, nickname || email.split('@')[0]);
        showToast(`账号注册成功！已为您自动登录。`);
      }
      currentUser = user;
      renderNavUser(user);
      closeAuthModal();
    } catch (err) {
      showToast(err.message || '登录失败，请检查邮箱或密码');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });

  // 开发者一键登录
  devBtn?.addEventListener('click', async () => {
    const originalText = devBtn.innerHTML;
    devBtn.disabled = true;
    devBtn.innerHTML = '<span>⚡</span> 正在测试通道登录...';

    try {
      const user = await apiClient.devLogin('vip');
      currentUser = user;
      renderNavUser(user);
      showToast(`开发通道一键登录成功！已模拟 VIP 权限。`);
      closeAuthModal();
    } catch (err) {
      showToast(err.message || '测试登录失败，请确认后端服务已启动');
    } finally {
      devBtn.disabled = false;
      devBtn.innerHTML = originalText;
    }
  });

  // 监听 localStorage 的主题改变，实时同步
  window.addEventListener('storage', (e) => {
    if (e.key === 'hw-theme') {
      if (e.newValue === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    }
  });

  // 页面加载时初始化登录态
  checkLoginState();
});
