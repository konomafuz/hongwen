(function(SS){
  SS.legacyChunks = SS.legacyChunks || [];
  var integrationCode = `
    // ==================== 认证模块 ====================
    (function(SS) {
      function createAuthModal() {
        var modalHTML = '<div id="authModal" class="auth-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;">' +
          '<div class="auth-modal-content" style="background:white;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.3);width:90%;max-width:450px;overflow:hidden;">' +
            '<div style="padding:30px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">' +
                '<h2 id="authModalTitle" style="margin:0;font-size:24px;font-weight:600;color:#1e293b;">登录</h2>' +
                '<button id="closeAuthModal" style="background:none;border:none;font-size:24px;cursor:pointer;color:#64748b;">×</button>' +
              '</div>' +
              '<div style="display:flex;border-bottom:2px solid #e2e8f0;margin-bottom:24px;">' +
                '<button id="loginTab" class="auth-tab active" style="flex:1;padding:12px;background:none;border:none;cursor:pointer;font-size:16px;color:#6366f1;border-bottom:2px solid #6366f1;margin-bottom:-2px;">登录</button>' +
                '<button id="registerTab" class="auth-tab" style="flex:1;padding:12px;background:none;border:none;cursor:pointer;font-size:16px;color:#64748b;border-bottom:2px solid transparent;margin-bottom:-2px;">注册</button>' +
              '</div>' +
              '<form id="loginForm" style="display:flex;flex-direction:column;gap:16px;">' +
                '<div><label style="display:block;font-size:14px;color:#475569;margin-bottom:6px;">邮箱</label><input type="email" id="loginEmail" required placeholder="请输入邮箱" style="width:100%;padding:12px 14px;border:2px solid #e2e8f0;border-radius:8px;font-size:15px;box-sizing:border-box;"></div>' +
                '<div><label style="display:block;font-size:14px;color:#475569;margin-bottom:6px;">密码</label><input type="password" id="loginPassword" required placeholder="请输入密码" style="width:100%;padding:12px 14px;border:2px solid #e2e8f0;border-radius:8px;font-size:15px;box-sizing:border-box;"></div>' +
                '<button type="submit" id="loginBtn" style="width:100%;padding:14px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;border:none;border-radius:8px;font-size:16px;font-weight:500;cursor:pointer;">登录</button>' +
              '</form>' +
              '<form id="registerForm" style="display:none;flex-direction:column;gap:16px;">' +
                '<div><label style="display:block;font-size:14px;color:#475569;margin-bottom:6px;">昵称</label><input type="text" id="registerNickname" required placeholder="请输入昵称" style="width:100%;padding:12px 14px;border:2px solid #e2e8f0;border-radius:8px;font-size:15px;box-sizing:border-box;"></div>' +
                '<div><label style="display:block;font-size:14px;color:#475569;margin-bottom:6px;">邮箱</label><input type="email" id="registerEmail" required placeholder="请输入邮箱" style="width:100%;padding:12px 14px;border:2px solid #e2e8f0;border-radius:8px;font-size:15px;box-sizing:border-box;"></div>' +
                '<div><label style="display:block;font-size:14px;color:#475569;margin-bottom:6px;">密码</label><input type="password" id="registerPassword" required placeholder="至少6位密码" style="width:100%;padding:12px 14px;border:2px solid #e2e8f0;border-radius:8px;font-size:15px;box-sizing:border-box;"></div>' +
                '<button type="submit" id="registerBtn" style="width:100%;padding:14px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;border:none;border-radius:8px;font-size:16px;font-weight:500;cursor:pointer;">注册</button>' +
              '</form>' +
            '</div>' +
          '</div>' +
        '</div>';
        var wrapper = document.createElement('div');
        wrapper.innerHTML = modalHTML;
        document.body.appendChild(wrapper.firstElementChild);
        bindAuthEvents();
      }

      function bindAuthEvents() {
        var modal = document.getElementById('authModal');
        var closeBtn = document.getElementById('closeAuthModal');
        var loginTab = document.getElementById('loginTab');
        var registerTab = document.getElementById('registerTab');
        var loginForm = document.getElementById('loginForm');
        var registerForm = document.getElementById('registerForm');
        var authModalTitle = document.getElementById('authModalTitle');

        closeBtn.addEventListener('click', function() { modal.style.display = 'none'; });
        modal.addEventListener('click', function(e) { if (e.target === modal) modal.style.display = 'none'; });

        loginTab.addEventListener('click', function() {
          loginTab.classList.add('active');
          registerTab.classList.remove('active');
          loginForm.style.display = 'flex';
          registerForm.style.display = 'none';
          authModalTitle.textContent = '登录';
          loginTab.style.borderBottom = '2px solid #6366f1';
          loginTab.style.color = '#6366f1';
          registerTab.style.borderBottom = '2px solid transparent';
          registerTab.style.color = '#64748b';
        });

        registerTab.addEventListener('click', function() {
          registerTab.classList.add('active');
          loginTab.classList.remove('active');
          registerForm.style.display = 'flex';
          loginForm.style.display = 'none';
          authModalTitle.textContent = '注册';
          registerTab.style.borderBottom = '2px solid #6366f1';
          registerTab.style.color = '#6366f1';
          loginTab.style.borderBottom = '2px solid transparent';
          loginTab.style.color = '#64748b';
        });

        loginForm.addEventListener('submit', async function(e) {
          e.preventDefault();
          var email = document.getElementById('loginEmail').value;
          var password = document.getElementById('loginPassword').value;
          var btn = document.getElementById('loginBtn');
          btn.disabled = true;
          btn.textContent = '登录中...';
          var result = await SS.authAPI.login(email, password);
          if (result.success) {
            SS.setLoggedIn(result.data.access_token, result.data.user);
            SS.showToast('登录成功！', 'success');
            modal.style.display = 'none';
            updateUIForAuthState();
            SS.loadProjects && SS.loadProjects();
          } else {
            SS.showToast(result.error || '登录失败', 'error');
          }
          btn.disabled = false;
          btn.textContent = '登录';
        });

        registerForm.addEventListener('submit', async function(e) {
          e.preventDefault();
          var nickname = document.getElementById('registerNickname').value;
          var email = document.getElementById('registerEmail').value;
          var password = document.getElementById('registerPassword').value;
          var btn = document.getElementById('registerBtn');
          btn.disabled = true;
          btn.textContent = '注册中...';
          var result = await SS.authAPI.register(email, password, nickname);
          if (result.success) {
            SS.setLoggedIn(result.data.access_token, result.data.user);
            SS.showToast('注册成功！', 'success');
            modal.style.display = 'none';
            updateUIForAuthState();
            SS.loadProjects && SS.loadProjects();
          } else {
            SS.showToast(result.error || '注册失败', 'error');
          }
          btn.disabled = false;
          btn.textContent = '注册';
        });
      }

      SS.openAuthModal = function(tab) {
        var modal = document.getElementById('authModal');
        if (!modal) {
          createAuthModal();
          SS.openAuthModal(tab);
          return;
        }
        modal.style.display = 'flex';
        if (tab === 'register') {
          document.getElementById('registerTab').click();
        } else {
          document.getElementById('loginTab').click();
        }
      };

      function updateUIForAuthState() {
        var isLoggedIn = SS.state.auth.isLoggedIn;
        var user = SS.state.auth.user;
        var userNameEl = document.querySelector('.user-name');
        if (userNameEl && user) {
          userNameEl.textContent = user.nickname;
        }
      }

      SS.openUserMenu = function() {
        var menu = document.createElement('div');
        menu.id = 'userMenuDropdown';
        menu.style.cssText = 'position:absolute;top:60px;right:20px;background:white;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,0.15);padding:8px;z-index:10000;min-width:180px;';
        menu.innerHTML = '<div style="padding:12px 16px;border-bottom:1px solid #e2e8f0;margin-bottom:4px;">' +
          '<div style="font-weight:600;color:#1e293b;">' + SS.state.auth.user.nickname + '</div>' +
          '<div style="font-size:13px;color:#64748b;">' + SS.state.auth.user.email + '</div>' +
          '</div>' +
          '<button id="userMenuLogout" style="width:100%;text-align:left;padding:10px 16px;background:none;border:none;cursor:pointer;border-radius:8px;color:#ef4444;font-size:14px;">退出登录</button>';
        document.body.appendChild(menu);
        document.getElementById('userMenuLogout').onclick = function() {
          SS.logout();
          menu.remove();
          updateUIForAuthState();
          SS.showToast('已退出登录', 'info');
          SS.renderProjectsList && SS.renderProjectsList([]);
        };
        setTimeout(function() {
          document.addEventListener('click', function closeMenu(e) {
            if (!menu.contains(e.target) && !e.target.closest('.sidebar-user-card')) {
              menu.remove();
              document.removeEventListener('click', closeMenu);
            }
          });
        }, 0);
      };

      document.addEventListener('DOMContentLoaded', function() {
        updateUIForAuthState();
        var userCard = document.querySelector('.sidebar-user-card');
        if (userCard) {
          userCard.style.cursor = 'pointer';
          userCard.addEventListener('click', function() {
            if (SS.state.auth.isLoggedIn) {
              SS.openUserMenu();
            } else {
              SS.openAuthModal('login');
            }
          });
        }
      });

      SS.updateUIForAuthState = updateUIForAuthState;
    })(SS);

    // ==================== 项目管理模块 ====================
    (function(SS) {
      SS.loadProjects = async function() {
        if (!SS.state.auth.isLoggedIn) {
          SS.renderProjectsList([]);
          return;
        }
        var result = await SS.projectAPI.list();
        if (result.success) {
          SS.setProjects(result.data);
          SS.renderProjectsList(result.data);
        } else {
          SS.showToast('加载项目失败', 'error');
        }
      };

      SS.renderProjectsList = function(projects) {
        var container = document.getElementById('sidebarStoriesList');
        if (!container) return;
        if (projects.length === 0) {
          container.innerHTML = '<div style="text-align:center;padding:20px;color:#64748b;font-size:13px;">还没有项目</div>';
          return;
        }
        container.innerHTML = projects.map(function(project) {
          var isActive = SS.state.currentProject && SS.state.currentProject.id === project.id;
          return '<button class="story-card ' + (isActive ? 'active' : '') + '" data-project-id="' + project.id + '" style="display:flex;gap:10px;background:var(--bg-card);border:1px solid var(--border-color);border-radius:12px;padding:10px;cursor:pointer;transition:var(--transition-bounce);text-align:left;width:100%;">' +
            '<div class="story-cover-wrapper" style="width:32px;height:42px;border-radius:4px;overflow:hidden;background:linear-gradient(135deg,#6366f1,#8b5cf6);flex-shrink:0;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;">' + project.title.charAt(0) + '</div>' +
            '<div class="story-info" style="display:flex;flex-direction:column;justify-content:center;gap:2px;min-width:0;flex:1;">' +
              '<span class="story-name" style="font-size:0.78rem;font-weight:700;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + project.title + '</span>' +
              '<span class="story-progress" style="font-size:0.62rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + project.word_count + ' 字</span>' +
            '</div>' +
          '</button>';
        }).join('');
        container.querySelectorAll('.story-card').forEach(function(card) {
          card.addEventListener('click', function() {
            var projectId = parseInt(card.dataset.projectId);
            var project = projects.find(function(p) { return p.id === projectId; });
            if (project) SS.selectProject(project);
          });
        });
      };

      SS.selectProject = async function(project) {
        var storyTitle = document.getElementById('storyTitle');
        if (storyTitle) storyTitle.textContent = project.title;
        SS.setCurrentProject(project);
        SS.renderProjectsList(SS.state.projects);
        SS.showToast('已打开：' + project.title, 'info');
        await SS.loadChapters(project.id);
      };

      SS.createProject = async function(title) {
        var result = await SS.projectAPI.create(title);
        if (result.success) {
          SS.showToast('项目创建成功！', 'success');
          await SS.loadProjects();
          SS.selectProject(result.data);
        } else {
          SS.showToast(result.error || '创建失败', 'error');
        }
      };

      function openCreateProjectModal() {
        var modal = document.createElement('div');
        modal.id = 'createProjectModal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;';
        modal.innerHTML = '<div style="background:white;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.3);width:90%;max-width:400px;padding:30px;">' +
          '<h2 style="margin:0 0 20px 0;font-size:20px;">创建新项目</h2>' +
          '<input type="text" id="newProjectTitle" placeholder="输入项目名称" style="width:100%;padding:12px 14px;border:2px solid #e2e8f0;border-radius:8px;font-size:15px;box-sizing:border-box;margin-bottom:16px;">' +
          '<div style="display:flex;gap:10px;">' +
            '<button id="cancelCreateProject" style="flex:1;padding:12px;background:#e2e8f0;border:none;border-radius:8px;cursor:pointer;">取消</button>' +
            '<button id="confirmCreateProject" style="flex:1;padding:12px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;border:none;border-radius:8px;cursor:pointer;">创建</button>' +
          '</div>' +
        '</div>';
        document.body.appendChild(modal);
        document.getElementById('cancelCreateProject').onclick = function() { modal.remove(); };
        modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
        document.getElementById('confirmCreateProject').onclick = async function() {
          var title = document.getElementById('newProjectTitle').value.trim();
          if (!title) {
            SS.showToast('请输入项目名称', 'error');
            return;
          }
          modal.remove();
          await SS.createProject(title);
        };
        document.getElementById('newProjectTitle').focus();
      }

      document.addEventListener('DOMContentLoaded', function() {
        var addBtn = document.querySelector('.btn-new-project');
        if (addBtn) {
          addBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (!SS.state.auth.isLoggedIn) {
              SS.openAuthModal('login');
            } else {
              openCreateProjectModal();
            }
          });
        }
      });

      SS.openCreateProjectModal = openCreateProjectModal;
    })(SS);

    // ==================== 章节管理模块 ====================
    (function(SS) {
      SS.loadChapters = async function(projectId) {
        if (!projectId) return;
        var result = await SS.chapterAPI.list(projectId);
        if (result.success) {
          SS.setChapters(result.data);
          SS.renderChaptersList(result.data);
        } else {
          SS.showToast('加载章节失败', 'error');
        }
      };

      SS.renderChaptersList = function(chapters) {
        var container = document.querySelector('.outline-tree');
        if (!container) return;
        if (chapters.length === 0) {
          container.innerHTML = '<div class="tree-node branch open" role="treeitem" aria-expanded="true" style="padding:10px 0;">' +
            '<div class="tree-node-header" style="display:flex;align-items:center;gap:8px;padding:8px 12px;font-weight:600;color:#374151;"><span>📚</span><span>卷一 · 正文</span></div>' +
            '<div style="padding:20px;text-align:center;color:#64748b;font-size:14px;">还没有章节</div>' +
          '</div>';
          return;
        }
        var chaptersHTML = chapters.map(function(chapter) {
          var isActive = SS.state.currentChapter && SS.state.currentChapter.id === chapter.id;
          return '<button class="tree-node leaf ' + (isActive ? 'active' : '') + '" role="treeitem" aria-selected="' + isActive + '" data-chapter-id="' + chapter.id + '" style="padding:10px 12px 10px 36px;cursor:pointer;border-radius:8px;margin:4px 8px;background:transparent;border:none;width:100%;text-align:left;">' +
            '<span class="leaf-dot" aria-hidden="true" style="display:inline-block;margin-right:8px;width:8px;height:8px;border-radius:50%;background:' + (isActive ? '#6366f1' : '#d1d5db') + '"></span>' +
            '<span class="tree-node-title" style="font-size:14px;color:' + (isActive ? '#6366f1' : '#374151') + ';">第' + chapter.chapter_number + '章 · ' + chapter.title + '</span>' +
          '</button>';
        }).join('');
        container.innerHTML = '<div class="tree-node branch open" role="treeitem" aria-expanded="true" style="padding:10px 0;">' +
          '<div class="tree-node-header" style="display:flex;align-items:center;gap:8px;padding:8px 12px;font-weight:600;color:#374151;">' +
            '<svg class="tree-arrow" aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
            '<span>📚</span><span>卷一 · 正文</span><span style="margin-left:auto;color:#64748b;font-size:13px;">' + chapters.length + ' 章</span>' +
          '</div>' +
          '<div class="tree-children" role="group">' + chaptersHTML + '</div>' +
        '</div>';
        container.querySelectorAll('.tree-node.leaf').forEach(function(node) {
          node.addEventListener('click', function() {
            var chapterId = parseInt(node.dataset.chapterId);
            var chapter = chapters.find(function(c) { return c.id === chapterId; });
            if (chapter) SS.selectChapter(chapter);
          });
        });
      };

      SS.selectChapter = function(chapter) {
        SS.setCurrentChapter(chapter);
        SS.renderChaptersList(SS.state.chapters);
        SS.renderChapterContent(chapter);
      };

      SS.renderChapterContent = function(chapter) {
        var contentArea = document.getElementById('focusTextContent');
        var titleArea = document.getElementById('focusChapterName');
        if (titleArea) titleArea.textContent = '第' + chapter.chapter_number + '章 · ' + chapter.title;
        if (contentArea) contentArea.innerHTML = chapter.content || chapter.outline || '<div style="color:#64748b;">点击开始写作或AI生成</div>';
        var bodyChapterTitle = document.getElementById('bodyChapterTitle');
        var outlineSource = document.getElementById('outlineSourceContent');
        var bodySource = document.getElementById('bodySourceContent');
        if (bodyChapterTitle) bodyChapterTitle.textContent = '第' + chapter.chapter_number + '章 · ' + chapter.title;
        if (outlineSource) outlineSource.textContent = chapter.outline || '暂无大纲';
        if (bodySource) bodySource.textContent = chapter.content || '暂无内容';
      };
    })(SS);

    console.log('✅ 业务功能模块已加载');
  `;
  SS.legacyChunks.push(integrationCode);
})(window.StoryStudio);
