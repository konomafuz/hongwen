(function(SS){
  SS.legacyChunks = SS.legacyChunks || [];
  SS.legacyChunks.push(String.raw`      const conflict = "85%";
      
      const choices = [
        {
          letter: 'A',
          title: '得寸进尺',
          desc: '林晚趁其恍惚，索要林氏旗下核心分公司的全套转让批文。',
          eff: ['商业主导 +35%', '冲突爆发度 +20%']
        },
        {
          letter: 'B',
          title: '离场装死',
          desc: '林晚收回气势，佯装头痛体弱离场，留顾沉一人暗暗反思。',
          eff: ['神秘防备度 +20%', '情感张力 +15%']
        },
        {
          letter: 'C',
          title: '诱使互咬',
          desc: '悄悄将顾临风的野心动作说给顾沉听，借刀杀人诱导内乱。',
          eff: ['信任值 +20%', '顾氏内耗 +30%']
        }
      ];
      
      appendAgentMessage(storyResponse, choices);
      
      // Update top focus box
      document.getElementById('focusTextContent').textContent = focusText;
      document.getElementById('focusMoodBadge').textContent = mood;
      document.getElementById('focusConflictBadge').textContent = conflict;
      
      showToast('🧠 AI 协同创作已融入自定义灵感！');
    }, 1200);
  }

  if (btnSendMessage) {
    btnSendMessage.addEventListener('click', sendCustomInstruction);
  }
  if (chatInput) {
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendCustomInstruction();
      }
    });
  }

  /* ==========================================================================
     11. Sidebar Drawer Toggle Controller for Mobile Devices (移动端折叠抽屉菜单)
     ========================================================================== */
  if (btnToggleLeft) {
    btnToggleLeft.addEventListener('click', () => {
      sidebarLeft.classList.add('active');
      sidebarBackdrop.classList.add('active');
    });
  }

  if (btnToggleRight) {
    btnToggleRight.addEventListener('click', () => {
      sidebarRight.classList.add('active');
      sidebarBackdrop.classList.add('active');
    });
  }

  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', () => {
      sidebarLeft.classList.remove('active');
      sidebarRight.classList.remove('active');
      sidebarBackdrop.classList.remove('active');
    });
  }

  /* ==========================================================================
     12. Toast notifications controller
     ========================================================================== */
  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = \`<span>🔔</span> <span class="toast-message">\${message}</span>\`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.add('removing');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, 3000);
  }

  /* ==========================================================================
     13. HOMEPAGE PORTING (第一阶段首页对话框专有交互逻辑)
     ========================================================================== */
  
  // Render Homepage tags
  const renderHomepageTags = (gender) => {
    if (!tagsList) return;
    const pool = gender === 'female' ? femaleTagsPool : maleTagsPool;
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 6);
    
    tagsList.innerHTML = '';
    selected.forEach(tag => {
      const btn = document.createElement('button');
      btn.className = 'tag-item';
      btn.style.cssText = \`
        padding: 6px 12px;
        background-color: var(--tag-bg);
        border: 1px solid var(--border-color);
        border-radius: 20px;
        color: var(--primary);
        font-size: 0.72rem;
        font-weight: 600;
        cursor: pointer;
        transition: var(--transition-bounce);
      \`;
      btn.textContent = tag;
      
      // Hover bindings in JS for dynamic styles
      btn.addEventListener('mouseenter', () => {
        btn.style.backgroundColor = 'var(--primary)';
        btn.style.color = '#ffffff';
        btn.style.transform = 'translateY(-1px)';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.backgroundColor = 'var(--tag-bg)';
        btn.style.color = 'var(--primary)';
        btn.style.transform = 'none';
      });
      
      // Click pre-fills dialog box!
      btn.addEventListener('click', () => {
        fillHomepageInput(tag);
      });
      
      tagsList.appendChild(btn);
    });
  };

  // Render Homepage Recommendation Cards
  const renderHomepageCards = (gender) => {
    if (!recGrid) return;
    const list = homepageRecs[gender] || homepageRecs['female'];
    
    recGrid.innerHTML = '';
    list.forEach(item => {
      const card = document.createElement('div');
      card.className = \`rec-card \${item.colorClass}\`;
      card.style.cssText = \`
        border-radius: 12px;
        padding: 14px;
        cursor: pointer;
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 120px;
        border: 1px solid var(--border-color);
        transition: var(--transition-bounce);
        overflow: hidden;
      \`;
      
      // Insert specific gender backgrounds using theme CSS vars
      card.style.background = gender === 'female' ? 'var(--rec-card-bg-female)' : 'var(--rec-card-bg-male)';

      card.innerHTML = \`
        <h5 class="rec-card-title" style="font-size: 0.78rem; font-weight: 700; color: var(--text-main); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">\${item.title}</h5>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top: auto;">
          <span style="font-size: 0.65rem; color: var(--accent); font-weight: 600;">\${item.meta}</span>
          <span style="font-size: 0.65rem; color: var(--text-muted);">\${item.popularity}</span>
        </div>
      \`;
      
      card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-3px)';
        card.style.borderColor = 'var(--primary)';
        card.style.boxShadow = 'var(--shadow-sm)';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'none';
        card.style.borderColor = 'var(--border-color)';
        card.style.boxShadow = 'none';
      });

      card.addEventListener('click', () => {
        fillHomepageInput(item.prompt);
      });
      
      recGrid.appendChild(card);
    });
  };

  // Render Homepage Trending Search Ranking List
  const renderTrendingList = (gender) => {
    if (!trendingList) return;
    const list = trendingItemsData[gender] || trendingItemsData['female'];
    
    trendingList.innerHTML = '';
    list.forEach(item => {
      const isTopThree = item.rank <= 3;
      const itemDiv = document.createElement('div');
      itemDiv.className = \`trending-item \${isTopThree ? 'top-three' : ''}\`;
      itemDiv.style.cssText = \`
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        background-color: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: 8px;
        cursor: pointer;
        transition: var(--transition-bounce);
      \`;
      
      itemDiv.innerHTML = \`
        <div class="trending-rank rank-\${item.rank}" style="font-size: 0.85rem; font-weight: 800; color: \${isTopThree ? '#fff' : 'var(--text-muted)'}; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: \${isTopThree ? 'var(--grad-active)' : 'transparent'}; flex-shrink: 0;">\${item.rank}</div>
        <div style="flex-grow: 1; display: flex; flex-direction: column; gap: 1px; min-width: 0;">
          <div class="trending-item-title" style="font-size: 0.78rem; font-weight: 600; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">\${item.title}</div>
          <div style="font-size: 0.65rem; color: var(--text-muted); display:flex; gap:6px;">
            <span>\${item.pop}</span>
            <span style="color: var(--accent); font-weight: 700;">\${item.badge || ''}</span>
          </div>
        </div>
      \`;
      
      itemDiv.addEventListener('mouseenter', () => {
        itemDiv.style.transform = 'translateX(2px)';
        itemDiv.style.borderColor = 'var(--primary)';
      });
      itemDiv.addEventListener('mouseleave', () => {
        itemDiv.style.transform = 'none';
        itemDiv.style.borderColor = 'var(--border-color)';
      });

      itemDiv.addEventListener('click', () => {
        fillHomepageInput(item.prompt);
      });
      
      trendingList.appendChild(itemDiv);
    });
  };

  const fillHomepageInput = (text) => {
    if (!inspirationInput) return;
    inspirationInput.value = text;
    inspirationInput.focus();
    showToast('✨ 已自动填充灵感脑洞！');
  };

  function getGenreTitle(genre) {
    switch(genre) {
      case 'romance_revenge':
        return '她重生后，决定毁灭最爱她的人';
      case 'scifi_wasteland':
        return '废土拾荒：我的属性无限爆';
      case 'xianxia_system':
        return '全宗门读我心声后，人设集体崩塌了';
      case 'suspense_folk':
        return '中式怪谈：纸嫁衣下的秘密';
      default:
        return '萤火写作 新项目';
    }
  }

  function toggleTheme(mode) {
    try {
      currentTheme = mode;
      const body = document.body;

      // Remove all theme classes
      body.classList.remove('theme-light', 'theme-dark', 'theme-purewhite', 'theme-nightblue', 'theme-eyecare');
      // Add new theme class
      body.classList.add('theme-' + mode);

      // Update capsule slider position
      if (themeSelectGroup) {
        const buttons = themeSelectGroup.querySelectorAll('.theme-btn');
        buttons.forEach((b, i) => {
          b.classList.toggle('active', b.getAttribute('data-theme') === mode);
          if (b.getAttribute('data-theme') === mode) {
            const slider = themeSelectGroup.querySelector('.capsule-slider');
            if (slider) slider.style.transform = \`translateX(\${i * 67}px)\`;
          }
        });
      }

      // Persist theme preference
      try { localStorage.setItem('story-studio-theme', mode); } catch (e) {}

      const themeNames = {
        light: '📄 纸张质感主题',
        purewhite: '✨ 纯白萤火主题',
        nightblue: '🌙 蓝黑夜间主题',
        eyecare: '👁 护眼绿色主题'
      };
      showToast('已切换至' + (themeNames[mode] || mode + '主题'));
    } catch (globalErr) {
      console.error("Error in toggleTheme:", globalErr);
    }
  }

  function toggleGender(gender) {
    try {
      currentGender = gender;

      // Update capsule UI
      if (genderToggleCapsule) {
        // Set data-active attribute for CSS styling
        genderToggleCapsule.setAttribute('data-active', gender);
        
        const buttons = genderToggleCapsule.querySelectorAll('.gender-btn');
        buttons.forEach((b, i) => {
          b.classList.toggle('active', b.getAttribute('data-gender') === gender);
          if (b.getAttribute('data-gender') === gender) {
            const slider = genderToggleCapsule.querySelector('.capsule-slider');
            if (slider) slider.style.transform = i === 0 ? 'translateX(0px)' : 'translateX(64px)';
          }
        });
      }

      // Re-render homepage content based on gender
      try { renderHomepageCards(gender); } catch (err) { console.error("Error in renderHomepageCards:", err); }
      try { renderTrendingList(gender); } catch (err) { console.error("Error in renderTrendingList:", err); }
      try { renderHomepageTags(gender); } catch (err) { console.error("Error in renderHomepageTags:", err); }

      // Also update workspace content based on gender
      try { updateSidebarTree(gender === 'male' ? 'scifi' : 'romance'); } catch (err) { console.error("Error in updateSidebarTree:", err); }
      try { refreshActiveContent(); } catch (err) { console.error("Error in refreshActiveContent:", err); }
      try { renderCharacters(); } catch (err) { console.error("Error in renderCharacters:", err); }
      try { renderWorldview(); } catch (err) { console.error("Error in renderWorldview:", err); }
      try { renderConflicts(); } catch (err) { console.error("Error in renderConflicts:", err); }
      try { renderEmotions(); } catch (err) { console.error("Error in renderEmotions:", err); }
    } catch (globalErr) {
      console.error("Error in toggleGender:", globalErr);
    }
  }

  function checkThemeChange() {
    if (!storyGenreSelect || !storyAudienceSelect) return;
    const genre = storyGenreSelect.value;
    const audience = storyAudienceSelect.value;
    
    const shouldBeMale = (genre === 'scifi_wasteland' || genre === 'xianxia_system' || genre === 'suspense_folk' || audience === 'male_16_30');
    
    toggleGender(shouldBeMale ? 'male' : 'female');
    const storyTitleEl = document.getElementById('storyTitle');
    if (storyTitleEl) {
      storyTitleEl.textContent = getGenreTitle(genre);
    }
  }

  if (storyGenreSelect) storyGenreSelect.addEventListener('change', checkThemeChange);
  if (storyAudienceSelect) storyAudienceSelect.addEventListener('change', checkThemeChange);

  // Switch App modes
  const enterStudioMode = (inspirationText = '', isDemoProject = false, projectType = 'romance') => {
    // 1. Exit homepage view with smooth animation (left sidebar stays visible)
    const homepageView = document.getElementById('viewHomepage');
    if (homepageView && homepageView.classList.contains('active')) {
      homepageView.classList.remove('active');
      homepageView.classList.add('exit');
    }

    // 2. Brief delay for exit animation, then show content-area loader
    setTimeout(() => {
      if (homepageView) homepageView.classList.remove('exit');

      // 3. Show constrained loader (now inside .editor-scroll-view, sidebar stays visible)
      if (cinematicLoader) {
        cinematicLoader.classList.add('active');
        if (isDemoProject) {
          morphLoaderText.textContent = 'AI 正在载入历史手稿...';
        } else {
          morphLoaderText.textContent = 'AI 正在深度解析故事脑洞...';
        }
      }

      setTimeout(() => {`);
})(window.StoryStudio);
