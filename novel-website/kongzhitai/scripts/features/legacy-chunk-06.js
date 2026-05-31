(function(SS){
  SS.legacyChunks = SS.legacyChunks || [];
  SS.legacyChunks.push(String.raw`      const gender = btn.getAttribute('data-gender');
      toggleGender(gender);
    });
  }

  // Bind Go Home button inside workspace
  if (btnGoHome) {
    btnGoHome.addEventListener('click', () => {
      enterHomepageMode();
    });
  }

  // Bind Login reg placeholder
  if (btnLoginRegister) {
    btnLoginRegister.addEventListener('click', () => {
      showToast('👤 登录/注册模块目前为Demo演示，暂未接入真实后台。');
    });
  }

  // Bind Left Sidebar Navigation Routes
  const sidebarNavItems = document.querySelectorAll('.nav-menu-item');
  sidebarNavItems.forEach(item => {
    item.addEventListener('click', () => {
      sidebarNavItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const route = item.getAttribute('data-route');
      showToast(\`导航跳转至：\${item.querySelector('.nav-text').textContent}\`);
    });
  });

  // Workspace Settings Modal Controls
  const workspaceSettingsModal = document.getElementById('workspaceSettingsModal');
  const btnWorkspaceSettings = document.getElementById('btnWorkspaceSettings');
  const btnFooterSettings = document.getElementById('btnFooterSettings');
  const btnSettingsClose = document.getElementById('btnSettingsClose');
  const btnSaveSettings = document.getElementById('btnSaveSettings');

  if (workspaceSettingsModal) {
    const openSettings = () => {
      workspaceSettingsModal.classList.add('active');
    };
    const closeSettings = () => {
      workspaceSettingsModal.classList.remove('active');
      showToast('⚙️ 项目全局创作设定已保存并应用！');
    };
    
    if (btnWorkspaceSettings) btnWorkspaceSettings.addEventListener('click', openSettings);
    if (btnFooterSettings) btnFooterSettings.addEventListener('click', openSettings);
    if (btnSettingsClose) btnSettingsClose.addEventListener('click', () => {
      workspaceSettingsModal.classList.remove('active');
    });
    if (btnSaveSettings) btnSaveSettings.addEventListener('click', closeSettings);
    
    // Close modal on click outside card
    workspaceSettingsModal.addEventListener('click', (e) => {
      if (e.target === workspaceSettingsModal) {
        workspaceSettingsModal.classList.remove('active');
      }
    });
  }

  /* ==========================================================================
     11. Tab Toggle Pane Controller (右侧栏选项卡切换)
     ========================================================================== */
  const tabBtns = document.querySelectorAll('.right-tabs .tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const tabName = btn.getAttribute('data-tab');
      const paneOutline = document.getElementById('paneOutlineSource');
      const paneBody = document.getElementById('paneBodySource');
      
      if (paneOutline && paneBody) {
        paneOutline.classList.toggle('active', tabName === 'outline-source');
        paneOutline.style.display = (tabName === 'outline-source') ? 'flex' : 'none';
        paneBody.classList.toggle('active', tabName === 'body-source');
        paneBody.style.display = (tabName === 'body-source') ? 'flex' : 'none';
      }
    });
  });

  /* ==========================================================================
     12. Slider input indicators (写作风格滑块监听)
     ========================================================================== */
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
        valLabel.textContent = \`\${slider.value}%\`;
      });
    }
  });

  /* ==========================================================================
     13. Keywords Tags Add/Delete Controller (关键词动态操作)
     ========================================================================== */
  const btnModalAddKeyword = document.getElementById('btnModalAddKeyword');
  const modalKeywordsList = document.getElementById('modalKeywordsList');
  
  if (btnModalAddKeyword && modalKeywordsList) {
    btnModalAddKeyword.addEventListener('click', () => {
      const tagText = prompt('请输入新关键词脑洞标签（如：废土、大女主）：');
      if (tagText) {
        const cleanTag = tagText.trim();
        if (cleanTag === '') return;
        
        const span = document.createElement('span');
        span.className = 'keyword-tag';
        span.innerHTML = \`\${cleanTag} <span class="tag-remove">×</span>\`;
        
        btnModalAddKeyword.parentNode.insertBefore(span, btnModalAddKeyword);
        
        span.querySelector('.tag-remove').addEventListener('click', () => {
          span.remove();
          showToast(\`已删除关键词标签：\${cleanTag}\`);
        });
        
        showToast(\`已添加新关键词：\${cleanTag}\`);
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
        showToast(\`已删除关键词标签：\${tagName}\`);
      });
    }
  });

  /* ==========================================================================
     14. Dynamic Render Functions (补全缺失的渲染器)
     ========================================================================== */
  function renderCharacters() {
    const grid = document.getElementById('charactersGrid');
    if (!grid) return;
    grid.innerHTML = '';
    
    const isSciFi = currentGender === 'male';
    const key = isSciFi ? 'scifi' : 'romance';
    const list = charactersData[key] || [];
    
    list.forEach(c => {
      const card = document.createElement('div');
      card.className = 'character-card';
      card.style.cssText = \`
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: 16px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        transition: var(--transition-bounce);
      \`;
      card.innerHTML = \`
        <div style="display:flex; align-items:center; gap:10px;">
          <div style="width:40px; height:40px; border-radius:50%; background:var(--hover-bg-medium); display:flex; align-items:center; justify-content:center; font-size:1.4rem;">\${c.avatar}</div>
          <div style="display:flex; flex-direction:column;">
            <span style="font-size:0.88rem; font-weight:800; color:var(--text-main);">\${c.name}</span>
            <span style="font-size:0.7rem; color:var(--accent); font-weight:600;">\${c.role}</span>
          </div>
        </div>
        <p style="font-size:0.78rem; line-height:1.5; color:var(--text-muted);">\${c.desc}</p>
        <div style="font-size:0.7rem; font-weight:700; color:var(--primary); background:var(--badge-bg); padding:4px 8px; border-radius:6px; align-self:flex-start;">\${c.status}</div>
      \`;
      grid.appendChild(card);
    });
  }

  function renderWorldview() {
    const factionsContainer = document.getElementById('viewFactionsContainer');
    const rulesContainer = document.getElementById('viewRulesContainer');
    
    const isSciFi = currentGender === 'male';
    const key = isSciFi ? 'scifi' : 'romance';
    const data = worldviewData[key] || { factions: [], rules: [] };
    
    if (factionsContainer) {
      factionsContainer.innerHTML = '';
      data.factions.forEach(f => {
        const item = document.createElement('div');
        item.style.cssText = \`
          padding: 12px;
          background: var(--card-bg-alt);
          border: 1px dashed var(--border-color);
          border-radius: 12px;
          margin-bottom: 8px;
        \`;
        item.innerHTML = \`
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <strong style="font-size:0.82rem; color:var(--text-main);">\${f.name}</strong>
            <span style="font-size:0.7rem; color:var(--primary); font-weight:700;">\${f.role}</span>
          </div>
          <p style="font-size:0.75rem; color:var(--text-muted); line-height:1.4;">\${f.desc}</p>
        \`;
        factionsContainer.appendChild(item);
      });
    }
    
    if (rulesContainer) {
      rulesContainer.innerHTML = '';
      data.rules.forEach(r => {
        const li = document.createElement('li');
        li.style.cssText = \`
          font-size: 0.78rem;
          color: var(--text-muted);
          line-height: 1.5;
          margin-bottom: 8px;
          list-style: none;
          position: relative;
          padding-left: 14px;
        \`;
        li.innerHTML = \`<span style="position:absolute; left:0; color:var(--accent);">•</span> \${r}\`;
        rulesContainer.appendChild(li);
      });
    }
  }

  function renderConflicts() {
    const container = document.getElementById('conflictsContainer');
    if (!container) return;
    container.innerHTML = '';
    
    const isSciFi = currentGender === 'male';
    const key = isSciFi ? 'scifi' : 'romance';
    const list = conflictsData[key] || [];
    
    list.forEach(c => {
      const item = document.createElement('div');
      item.style.cssText = \`
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: 16px;
        padding: 16px;
        margin-bottom: 12px;
      \`;
      item.innerHTML = \`
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <h4 style="font-size:0.88rem; font-weight:800; color:var(--text-main);">\${c.title}</h4>
          <span style="font-size:0.68rem; padding:2px 8px; border-radius:10px; background:\${c.status === '进行中' ? 'rgba(16,185,129,0.1)' : 'rgba(107,114,128,0.1)'}; color:\${c.status === '进行中' ? '#10b981' : '#6b7280'}; font-weight:700;">\${c.status}</span>
        </div>
        <p style="font-size:0.78rem; line-height:1.5; color:var(--text-muted); margin-bottom:10px;">\${c.desc}</p>
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:0.7rem; color:var(--text-muted); font-weight:600;">冲突强度:</span>
          <div style="width:100px; height:6px; background:var(--border-color); border-radius:3px; overflow:hidden; flex-grow:0;">
            <div style="width:\${c.intensity}%; height:100%; background:var(--grad-primary);"></div>
          </div>
          <span style="font-size:0.7rem; font-weight:700; color:var(--accent);">\${c.intensity}%</span>
        </div>
      \`;
      container.appendChild(item);
    });
  }

  function renderEmotions() {
    const container = document.getElementById('emotionsContainer');
    if (!container) return;
    container.innerHTML = '';
    
    const isSciFi = currentGender === 'male';
    const key = isSciFi ? 'scifi' : 'romance';
    const list = emotionsData[key] || [];
    
    list.forEach(e => {
      const item = document.createElement('div');
      item.style.cssText = \`
        margin-bottom: 16px;
      \`;
      item.innerHTML = \`
        <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700; margin-bottom:6px; color:var(--text-main);">
          <span>\${e.name}</span>
          <span style="color:var(--primary);">\${e.value}%</span>
        </div>
        <div style="width:100%; height:8px; background:var(--border-color); border-radius:4px; overflow:hidden;">
          <div style="width:\${e.value}%; height:100%; background:var(--grad-active); border-radius:4px;"></div>
        </div>
      \`;
      container.appendChild(item);
    });
  }

  /* ==========================================================================
     15. Initialize App and Mock Data Render (启动应用)
     ========================================================================== */
  // Initialize: restore saved theme from localStorage, default to female
  const savedTheme = (function() { try { return localStorage.getItem('story-studio-theme'); } catch(e) { return null; } })() || 'light';
  toggleTheme(savedTheme);
  toggleGender('female');

  // Pre-load default right reader texts on load
  const initialOutlineContent = document.getElementById('outlineSourceContent');
  const initialBodyContent = document.getElementById('bodySourceContent');
  if (initialOutlineContent) initialOutlineContent.textContent = outlineSourceTexts["romance_2"];
  if (initialBodyContent) initialBodyContent.textContent = bodySourceTexts["romance_2.1"];

  // Bind initial branch choices cards click event
  bindChoiceCards();

  console.log("萤火写作 workbench with Homepage successfully initialized.");
});
`);
})(window.StoryStudio);
