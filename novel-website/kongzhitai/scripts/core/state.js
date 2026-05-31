(function(SS){
  SS.layoutChunks = SS.layoutChunks || [];
  SS.legacyChunks = SS.legacyChunks || [];

  // ==================== 应用状态管理 ====================
  
  SS.state = {
    // 认证状态
    auth: {
      isLoggedIn: false,
      user: null,
      token: null
    },

    // 当前项目状态
    currentProject: null,
    currentVolume: null,
    currentChapter: null,

    // 数据缓存
    projects: [],
    volumes: [],
    chapters: [],

    // UI状态
    isLoading: false,
    toasts: [],
    activeModal: null
  };

  // ==================== 状态更新器 ====================

  // 初始化认证状态
  SS.initAuthState = function() {
    if (SS.authAPI) {
      SS.state.auth.isLoggedIn = SS.authAPI.isLoggedIn();
      SS.state.auth.user = SS.authAPI.getCurrentUser();
      SS.state.auth.token = SS.authAPI.getToken();
    }
  };

  // 设置登录状态
  SS.setLoggedIn = function(token, user) {
    SS.state.auth.isLoggedIn = true;
    SS.state.auth.user = user;
    SS.state.auth.token = token;
    SS.apiUtils.setToken(token);
    SS.apiUtils.setCurrentUser(user);
    SS.emitEvent('auth:login', { user });
  };

  // 登出
  SS.logout = function() {
    SS.state.auth.isLoggedIn = false;
    SS.state.auth.user = null;
    SS.state.auth.token = null;
    SS.state.projects = [];
    SS.state.currentProject = null;
    SS.authAPI.logout();
    SS.emitEvent('auth:logout');
  };

  // 设置当前项目
  SS.setCurrentProject = function(project) {
    SS.state.currentProject = project;
    SS.emitEvent('project:select', { project });
  };

  // 设置当前卷
  SS.setCurrentVolume = function(volume) {
    SS.state.currentVolume = volume;
    SS.emitEvent('volume:select', { volume });
  };

  // 设置当前章节
  SS.setCurrentChapter = function(chapter) {
    SS.state.currentChapter = chapter;
    SS.emitEvent('chapter:select', { chapter });
  };

  // 设置项目列表
  SS.setProjects = function(projects) {
    SS.state.projects = projects;
    SS.emitEvent('projects:update', { projects });
  };

  // 设置卷列表
  SS.setVolumes = function(volumes) {
    SS.state.volumes = volumes;
    SS.emitEvent('volumes:update', { volumes });
  };

  // 设置章节列表
  SS.setChapters = function(chapters) {
    SS.state.chapters = chapters;
    SS.emitEvent('chapters:update', { chapters });
  };

  // ==================== 事件系统 ====================

  SS._eventListeners = {};

  // 监听事件
  SS.on = function(event, callback) {
    if (!SS._eventListeners[event]) {
      SS._eventListeners[event] = [];
    }
    SS._eventListeners[event].push(callback);
  };

  // 取消监听
  SS.off = function(event, callback) {
    if (!SS._eventListeners[event]) return;
    if (callback) {
      SS._eventListeners[event] = SS._eventListeners[event].filter(cb => cb !== callback);
    } else {
      delete SS._eventListeners[event];
    }
  };

  // 触发事件
  SS.emitEvent = function(event, data) {
    if (!SS._eventListeners[event]) return;
    SS._eventListeners[event].forEach(callback => {
      try {
        callback(data);
      } catch (e) {
        console.error('Event callback error:', e);
      }
    });
  };

  // ==================== Toast 提示 ====================

  SS.showToast = function(message, type = 'info') {
    const toast = {
      id: Date.now(),
      message,
      type
    };
    SS.state.toasts.push(toast);
    SS.renderToast(toast);
    
    // 3秒后自动移除
    setTimeout(() => {
      SS.removeToast(toast.id);
    }, 3000);
  };

  SS.renderToast = function(toast) {
    const container = document.getElementById('toastContainer');
    if (!container) {
      // 创建 toast 容器
      const div = document.createElement('div');
      div.id = 'toastContainer';
      div.style.cssText = 'position:fixed;top:20px;right:20px;z-index:10000;display:flex;flex-direction:column;gap:10px;';
      document.body.appendChild(div);
    }

    const toastEl = document.createElement('div');
    toastEl.id = `toast-${toast.id}`;
    toastEl.style.cssText = `
      padding:14px 20px;
      background:${toast.type === 'error' ? '#ef4444' : toast.type === 'success' ? '#22c55e' : '#3b82f6'};
      color:white;
      border-radius:8px;
      box-shadow:0 4px 12px rgba(0,0,0,0.15);
      font-size:14px;
      animation:slideIn 0.3s ease;
    `;
    toastEl.textContent = toast.message;
    document.getElementById('toastContainer').appendChild(toastEl);
  };

  SS.removeToast = function(toastId) {
    const toastEl = document.getElementById(`toast-${toastId}`);
    if (toastEl) {
      toastEl.style.animation = 'slideOut 0.3s ease forwards';
      setTimeout(() => toastEl.remove(), 300);
    }
    SS.state.toasts = SS.state.toasts.filter(t => t.id !== toastId);
  };

  // 添加简单的动画样式
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  // 初始化
  SS.initAuthState();

  console.log('✅ 状态管理已加载');
})(window.StoryStudio);
