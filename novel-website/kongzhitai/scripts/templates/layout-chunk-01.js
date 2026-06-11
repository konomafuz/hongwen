(function(SS){
  SS.layoutChunks = SS.layoutChunks || [];
  SS.layoutChunks.push(String.raw`<div class="studio-layout">
    <!-- 1. LEFT SIDEBAR (左侧导航与大纲树) -->
    <aside class="sidebar-left">
      <!-- Header Menu logo & brand info (screenshot 1) -->
      <div class="sidebar-header">
        <div class="brand-logo-area">
          <div class="brand-avatar-wrapper">
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path><path d="M2 12h20"></path></svg>
          </div>
          <div class="brand-text-group">
            <span class="brand-name">萤火写作</span>
            <span class="brand-slogan">你的故事，由你主导</span>
          </div>
        </div>
        <!-- Sidebar toggle button -->
        <button class="sidebar-toggle" id="sidebarToggle" aria-label="收起/展开侧边栏">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
      </div>

      <!-- New Project Action Box (screenshot 2) -->
      <!-- 新书起笔 & 导入 不对称双按钮 -->
      <div class="new-project-box" style="display: flex; gap: 8px; padding: 0 16px; margin-bottom: 8px; width: 100%; box-sizing: border-box;">
        <button class="btn-new-project" id="btnNewBook" style="flex: 2.2; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px; background: var(--grad-active, var(--primary)); color: #fff; border: none; border-radius: 10px; font-weight: 700; font-size: 0.82rem; cursor: pointer; transition: all 0.2s ease; box-shadow: var(--shadow-sm);">
          <span class="plus-icon" style="font-size: 1.1rem; line-height: 1;">+</span>新书起笔
        </button>
        <button class="btn-import-project" id="btnImportBook" style="flex: 1; display: flex; align-items: center; justify-content: center; gap: 4px; padding: 10px; border: 1px dashed var(--border-color); background: rgba(255, 255, 255, 0.4); border-radius: 10px; font-size: 0.76rem; font-weight: 600; color: var(--text-muted); cursor: pointer; transition: all 0.2s ease;">
          <span>📥</span>导入
        </button>
      </div>

      <!-- Left sidebar Homepage view (screenshot 2 list) -->
      <div class="sidebar-scroll-content" id="sidebarLeftHome" style="width: 100%;">
        <nav class="nav-menu">
          <button class="nav-menu-item active" data-route="home" aria-label="首页">
            <svg class="nav-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
            <span class="nav-text">首页</span>
          </button>
          <button class="nav-menu-item" data-route="inspiration" aria-label="灵感库">
            <svg class="nav-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
            <span class="nav-text">灵感库</span>
          </button>
          <button class="nav-menu-item" data-route="workflow" aria-label="工作流">
            <svg class="nav-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
            <span class="nav-text">工作流</span>
          </button>
          <button class="nav-menu-item" data-route="automation" aria-label="自动化">
            <svg class="nav-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect></svg>
            <span class="nav-text">自动化</span>
          </button>
          <button class="nav-menu-item" data-route="trash" aria-label="回收站">
            <svg class="nav-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            <span class="nav-text">回收站</span>
          </button>
        </nav>

        <!-- Recent Projects in Left Sidebar -->
        <div class="nav-section recent-projects-sidebar" style="margin-top: 20px;">
          <h4 class="nav-section-title" style="margin-bottom: 8px;">最近项目</h4>
          <div class="stories-list-sidebar" id="sidebarStoriesList" style="display: flex; flex-direction: column; gap: 8px;">
            <!-- Project 1 -->
            <button class="story-card active" data-project="romance" style="display: flex; gap: 10px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 10px; cursor: pointer; transition: var(--transition-bounce); text-align: left; width: 100%;">
              <div class="story-cover-wrapper" style="width: 32px; height: 42px; border-radius: 4px; overflow: hidden; background-color: #e2e8f0; flex-shrink: 0; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);">
                <img src="/assets/rebirth-BSrnRgNl.png" alt="项目封面" class="story-cover" style="width: 100%; height: 100%; object-fit: cover;">
              </div>
              <div class="story-info" style="display: flex; flex-direction: column; justify-content: center; gap: 2px; min-width: 0;">
                <span class="story-name" style="font-size: 0.78rem; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">她重生后，决定毁灭最爱她的人</span>
                <span class="story-progress" style="font-size: 0.62rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">已写 2.1k 字 · 5分钟前</span>
              </div>
            </button>
            <!-- Project 2 -->
            <button class="story-card" data-project="scifi" style="display: flex; gap: 10px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 10px; cursor: pointer; transition: var(--transition-bounce); text-align: left; width: 100%;">
              <div class="story-cover-wrapper" style="width: 32px; height: 42px; border-radius: 4px; overflow: hidden; background-color: #e2e8f0; flex-shrink: 0; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);">
                <img src="/assets/doomsday-pBeWyMAg.png" alt="项目封面" class="story-cover" style="width: 100%; height: 100%; object-fit: cover;">
              </div>
              <div class="story-info" style="display: flex; flex-direction: column; justify-content: center; gap: 2px; min-width: 0;">
                <span class="story-name" style="font-size: 0.78rem; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">废土拾荒：我的属性无限爆</span>
                <span class="story-progress" style="font-size: 0.62rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">已写 12.4k 字 · 1小时前</span>
              </div>
            </button>
            <!-- Project 3 -->
            <button class="story-card" data-project="forbidden" style="display: flex; gap: 10px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 10px; cursor: pointer; transition: var(--transition-bounce); text-align: left; width: 100%;">
              <div class="story-cover-wrapper" style="width: 32px; height: 42px; border-radius: 4px; overflow: hidden; background-color: #e2e8f0; flex-shrink: 0; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);">
                <img src="/assets/forbidden-tSsbEIPZ.png" alt="项目封面" class="story-cover" style="width: 100%; height: 100%; object-fit: cover;">
              </div>
              <div class="story-info" style="display: flex; flex-direction: column; justify-content: center; gap: 2px; min-width: 0;">
                <span class="story-name" style="font-size: 0.78rem; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">赛博重装：铁血指挥官的咸鱼日常</span>
                <span class="story-progress" style="font-size: 0.62rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">未开始 · 2天前</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- Removed sidebarLeftStudio - story settings moved to outline sidebar -->

      <!-- Sidebar Footer User Profile & Upgrade (screenshot 3) -->
      <div class="sidebar-footer">
        <!-- Upgrade Card -->
        <div class="upgrade-pro-card">
          <div class="upgrade-pro-header">
            <div class="upgrade-pro-crown"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg></div>
            <div class="upgrade-pro-text">
              <span class="upgrade-pro-title">升级专业版</span>
              <span class="upgrade-pro-desc">解锁更多宇宙与高级功能</span>
            </div>
          </div>
          <button class="btn-upgrade-action">升级</button>
        </div>

        <!-- User Profile Card -->
        <div class="sidebar-user-card">
          <img src="/assets/avatar-Ds5iO16c.png" alt="User Avatar" class="user-avatar" id="sidebarAvatar">
          <div class="user-info">
            <span class="user-name">林深不知处</span>
            <span class="user-badge">专业版</span>
          </div>
          <button class="btn-settings-gear" id="btnFooterSettings" aria-label="设置">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
          </button>
        </div>
      </div>
    </aside>

    <!-- 2. OUTLINE SIDEBAR (左侧第二栏 - 大纲栏) -->
    <aside class="sidebar-outline studio-only" id="sidebarOutline">
      <div class="outline-header">
        <h3 class="outline-title">大纲结构</h3>
      </div>
      <div class="outline-scroll-content">
        <!-- Section: Story Settings (故事设定) -->
        <div class="nav-section outline-settings-section" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px; margin-bottom: 12px;">
          <h4 class="nav-section-title" style="margin-left: 10px; margin-bottom: 8px;">故事设定</h4>
          <div class="nav-group" style="display: flex; flex-direction: column; gap: 4px; padding: 0 8px;">
            <button class="nav-item-btn" data-route="concept" aria-label="核心概念">
              <svg class="nav-item-icon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"></path></svg>
              <span class="nav-item-text">核心概念</span>
            </button>
            <button class="nav-item-btn" data-route="characters" aria-label="角色设定">
              <svg class="nav-item-icon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"></path><path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z"></path></svg>
              <span class="nav-item-text">角色设定</span>
              <span class="nav-item-badge">6</span>
            </button>
            <button class="nav-item-btn" data-route="worldview" aria-label="世界观设定">
              <svg class="nav-item-icon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2C14.5 4.5 16 7.5 16 12C16 16.5 14.5 19.5 12 22C9.5 19.5 8 16.5 8 12C8 7.5 9.5 4.5 12 2Z"></path></svg>
              <span class="nav-item-text">世界观设定</span>
              <span class="nav-item-badge">12</span>
            </button>
            <button class="nav-item-btn" data-route="conflicts" aria-label="冲突与事件">
              <svg class="nav-item-icon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 2L6 12H14L9.5 22L18 12H10L14.5 2Z"></path></svg>
              <span class="nav-item-text">冲突与事件</span>
              <span class="nav-item-badge">8</span>
            </button>
            <button class="nav-item-btn" data-route="emotions" aria-label="情绪基调">
              <svg class="nav-item-icon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path></svg>
              <span class="nav-item-text">情绪基调</span>
              <span class="nav-item-badge">4</span>
            </button>
          </div>
        </div>
        <div class="outline-tree" role="tree">
          <!-- Vol 1 -->
          <div class="tree-node branch open" role="treeitem" aria-expanded="true">
            <button class="tree-node-header" aria-label="展开/折叠">
              <svg class="tree-arrow" aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
              <span class="tree-node-title">卷一 · 重生之始</span>
            </button>
            <div class="tree-children" role="group">
              <button class="tree-node leaf completed" role="treeitem" aria-selected="false">
                <span class="leaf-dot" aria-hidden="true">✓</span>
                <span class="tree-node-title">第1章 两夜重生</span>
              </button>
              <button class="tree-node leaf active" data-chapter="2" role="treeitem" aria-selected="true">
                <span class="leaf-dot" aria-hidden="true">●</span>
                <span class="tree-node-title">第2章 决意复仇</span>
              </button>
              <button class="tree-node leaf" data-chapter="3" role="treeitem" aria-selected="false">
                <span class="leaf-dot" aria-hidden="true">○</span>
                <span class="tree-node-title">第3章 暗流涌动</span>
              </button>
              <button class="tree-node leaf" data-chapter="4" role="treeitem" aria-selected="false">
                <span class="leaf-dot" aria-hidden="true">○</span>
                <span class="tree-node-title">第4章 初见端倪</span>
              </button>
              <button class="tree-node leaf" data-chapter="5" role="treeitem" aria-selected="false">
                <span class="leaf-dot" aria-hidden="true">○</span>
                <span class="tree-node-title">第5章 试探与反击</span>
              </button>
            </div>
          </div>
          <!-- Vol 2 -->
          <div class="tree-node branch" role="treeitem" aria-expanded="false">
            <button class="tree-node-header" aria-label="展开/折叠">
              <svg class="tree-arrow" aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
              <span class="tree-node-title">卷二 · 迷雾之中</span>
            </button>
          </div>
        </div>
      </div>
    </aside>

    <!-- 3. CENTER WORKSPACE (中间主工作区 - Agent对话) -->
    <main class="main-editor-container" id="main-content">
      <!-- Top Action Toolbar -->
      <header class="editor-header">
        <button class="mobile-menu-toggle" id="btnToggleLeft" aria-label="打开大纲菜单">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <div class="story-title-area">
          <div class="story-title-dropdown">
            <h2 class="story-title-text" id="storyTitle" contenteditable="true" spellcheck="false">她重生后，决定毁灭最爱她的人</h2>
            <svg class="studio-only" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </div>
          <span class="story-save-status studio-only">
            <span class="tick-icon">✓</span> 已自动保存 <span id="saveTime">10:24:31</span>
          </span>
        </div>
        <button class="mobile-trending-toggle" id="btnToggleRight" aria-label="打开全局设定">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>
        </button>

        <div class="editor-header-actions studio-only">
          <button class="text-btn-action" id="btnGoHome" title="返回首页" style="background: rgba(139, 94, 60, 0.08); border-color: rgba(139, 94, 60, 0.2); color: var(--primary); font-weight: 600; padding: 6px 12px; border-radius: 8px; font-size: 0.78rem; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: var(--transition-bounce);">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
            返回首页          `);
})(window.StoryStudio);
