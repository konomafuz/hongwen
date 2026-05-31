(function(SS){
  SS.legacyChunks = SS.legacyChunks || [];
  SS.legacyChunks.push(String.raw`        // 4. Hide loader
        if (cinematicLoader) {
          cinematicLoader.classList.remove('active');
        }

        // 5. Set layout class on body
        body.classList.remove('layout-mode-home');
        body.classList.add('layout-mode-studio');
        // 5.1 Enable writing mode - collapse sidebar by default
        body.classList.add('layout-mode-writing');
        // 5.2 Collapse body sidebar by default for clean writing space
        body.classList.add('body-sidebar-collapsed');

        // 6. Activate Studio default Workspace View
        switchView('viewWorkspace');

        // 7. Active section 2.1 by default in Left Sidebar Tree
        document.querySelectorAll('.body-node').forEach(n => n.classList.remove('active'));
        const defaultNode = document.querySelector('.body-node[data-section="2.1"]');
        if (defaultNode) defaultNode.classList.add('active');
      
      // If clicking a demo project card
      if (isDemoProject) {
        if (projectType === 'scifi') {
          // Switch to SciFi project content
          toggleGender('male');
          if (storyGenreSelect) storyGenreSelect.value = 'scifi_wasteland';
          if (storyAudienceSelect) storyAudienceSelect.value = 'male_16_30';
          document.getElementById('storyTitle').textContent = '废土拾荒：我的属性无限爆';
          
          document.getElementById('focusChapterName').textContent = '卷一 · 废土重整 · 1.1 属性拾荒者';
          document.getElementById('focusTextContent').textContent = '林凡在废墟中翻找着过往文明的遗物，突然他的视线内蹦出了一个白色的光团，上面漂浮着属性加成的字样。';
          document.getElementById('focusMoodBadge').textContent = '冷酷、探求';
          document.getElementById('focusConflictBadge').textContent = '65%';
          
          // Rebuild initial chat for SciFi
          document.getElementById('chatThread').innerHTML = \`
            <div class="chat-bubble agent-message">
              <div class="message-avatar agent">🤖</div>
              <div class="message-body">
                <p class="message-text">欢迎加载废土题材小说《废土拾荒：我的属性无限爆》协同创作工作台。接下来您的第一步行动是什么？</p>
                <span class="message-time">12:30</span>
                <div class="branch-choices-grid">
                  <div class="branch-choice-card" data-choice="A">
                    <div class="choice-letter">A</div>
                    <h4 class="choice-title">吸收光团</h4>
                    <p class="choice-desc">林凡上前直接碰触吸收光团，当即完成属性觉醒，获得机体源力。</p>
                    <div class="choice-effects">
                      <span class="effect-header">可能影响:</span>
                      <ul>
                        <li>能力觉醒 +15%</li>
                        <li>危险指数 +10%</li>
                      </ul>
                    </div>
                  </div>
                  <div class="branch-choice-card" data-choice="B">
                    <div class="choice-letter">B</div>
                    <h4 class="choice-title">潜伏观察</h4>
                    <p class="choice-desc">怀疑是高辐射变异陷阱，林凡选择潜伏在一块钛合金板后进行观察。</p>
                    <div class="choice-effects">
                      <span class="effect-header">可能影响:</span>
                      <ul>
                        <li>稳健程度 +20%</li>
                        <li>计划节奏 -10%</li>
                      </ul>
                    </div>
                  </div>
                  <div class="branch-choice-card" data-choice="C">
                    <div class="choice-letter">C</div>
                    <h4 class="choice-title">用作诱饵</h4>
                    <p class="choice-desc">正好有一只荒原黑鬣蜥经过，试图将其驱赶至光团处进行物理试探。</p>
                    <div class="choice-effects">
                      <span class="effect-header">可能影响:</span>
                      <ul>
                        <li>智斗值 +25%</li>
                        <li>遭遇战爆发率 +30%</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          \`;
          bindChoiceCards();
        } else {
          // Switch back to default Romance
          toggleGender('female');
          if (storyGenreSelect) storyGenreSelect.value = 'romance_revenge';
          if (storyAudienceSelect) storyAudienceSelect.value = 'female_18_35';
          document.getElementById('storyTitle').textContent = '她重生后，决定毁灭最爱她的人';
          
          document.getElementById('focusChapterName').textContent = '第2章 决意复仇 · 2.1 夜色中的对话';
          document.getElementById('focusTextContent').textContent = '林晚在雨夜与顾沉再次相遇，她的眼神里藏着恨意，却仍无法掩饰那一丝动摇。';
          document.getElementById('focusMoodBadge').textContent = '压抑、挣扎';
          document.getElementById('focusConflictBadge').textContent = '72%';
          
          // Rebuild initial chat
          document.getElementById('chatThread').innerHTML = \`
            <div class="chat-bubble agent-message">
              <div class="message-avatar agent">🤖</div>
              <div class="message-body">
                <p class="message-text">基于当前故事进展，我建议接下来的情节走向可以从以下三个方向发展，您更倾向于哪一个？</p>
                <span class="message-time">10:24</span>
                <div class="branch-choices-grid">
                  <div class="branch-choice-card" data-choice="A">
                    <div class="choice-letter">A</div>
                    <h4 class="choice-title">情感试探</h4>
                    <p class="choice-desc">林晚试图探底过去的态度，试图从他的反应中找到复仇的突破口。</p>
                    <div class="choice-effects">
                      <span class="effect-header">可能影响:</span>
                      <ul>
                        <li>关系张力 ↑</li>
                        <li>复仇计划推进 +20%</li>
                        <li>情感动摇风险 +15%</li>
                      </ul>
                    </div>
                  </div>
                  <div class="branch-choice-card" data-choice="B">
                    <div class="choice-letter">B</div>
                    <h4 class="choice-title">直接施压</h4>
                    <p class="choice-desc">林晚直接揭露过去的真相，给顾沉造成强烈的心理冲击。</p>
                    <div class="choice-effects">
                      <span class="effect-header">可能影响:</span>
                      <ul>
                        <li>冲突强度 ↑↑</li>
                        <li>关系破裂风险 +30%</li>
                        <li>复仇计划推进 +35%</li>
                      </ul>
                    </div>
                  </div>
                  <div class="branch-choice-card" data-choice="C">
                    <div class="choice-letter">C</div>
                    <h4 class="choice-title">暂时退让</h4>
                    <p class="choice-desc">林晚选择暂时隐藏真实意图，以退为进，等待更好的时机。</p>
                    <div class="choice-effects">
                      <span class="effect-header">可能影响:</span>
                      <ul>
                        <li>复仇计划推进 +10%</li>
                        <li>情感动摇风险 -10%</li>
                        <li>后续爆发力 ↑</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          \`;
          bindChoiceCards();
        }
      }
      
      // If entering through input box custom text
      if (inspirationText !== '') {
        // Build initial chat custom
        const generatedIntro = \`基于您的核心灵感【\${inspirationText}】，AI已自动生成了这一章的基础情节走向规划。\`;
        document.getElementById('focusChapterName').textContent = '新章节 · 创作灵感导入';
        document.getElementById('focusTextContent').textContent = \`林晚决定开启全新篇章：\${inspirationText}。在这场较量中，她的计划开始发芽。\`;
        
        document.getElementById('chatThread').innerHTML = \`
          <div class="chat-bubble agent-message">
            <div class="message-avatar agent">🤖</div>
            <div class="message-body">
              <p class="message-text">\${generatedIntro}<br><br>为您推荐接下来的演绎支点卡片：</p>
              <span class="message-time">刚刚</span>
              <div class="branch-choices-grid">
                <div class="branch-choice-card" data-choice="A">
                  <div class="choice-letter">A</div>
                  <h4 class="choice-title">商战交锋</h4>
                  <p class="choice-desc">围绕这一举措直接展开集团会议室博弈，强硬压制反对元老。</p>
                  <div class="choice-effects">
                    <span class="effect-header">可能影响:</span>
                    <ul>
                      <li>商业掌控度 +35%</li>
                      <li>节奏速度 +20%</li>
                    </ul>
                  </div>
                </div>
                <div class="branch-choice-card" data-choice="B">
                  <div class="choice-letter">B</div>
                  <h4 class="choice-title">私人晚宴</h4>
                  <p class="choice-desc">在接下来的高规格私人晚宴上实施你的战术，营造意外。</p>
                  <div class="choice-effects">
                    <span class="effect-header">可能影响:</span>
                    <ul>
                      <li>人物冲突 ↑</li>
                      <li>危险指数 +25%</li>
                    </ul>
                  </div>
                </div>
                <div class="branch-choice-card" data-choice="C">
                  <div class="choice-letter">C</div>
                  <h4 class="choice-title">情感突破</h4>
                  <p class="choice-desc">通过顾沉对你的偏执，使他在该指令上不得不签字放行。</p>
                  <div class="choice-effects">
                    <span class="effect-header">可能影响:</span>
                    <ul>
                      <li>情感张力 +30%</li>
                      <li>防备度 -40%</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        \`;
        bindChoiceCards();
      }
      
      showToast('🔮 已成功进入 Agent 智能创作协同空间！');
      stateStack = []; // Clear stack for new session
      if (btnUndo) btnUndo.disabled = true;
      if (btnRedo) btnRedo.disabled = true;
    }, 1000);
    }, 220);
  };

  const enterHomepageMode = () => {
    body.classList.remove('layout-mode-studio');
    body.classList.remove('layout-mode-writing');
    body.classList.remove('body-sidebar-collapsed');
    body.classList.add('layout-mode-home');
    switchView('viewHomepage');
    showToast('已返回故事创作首页列表！');
  };
  
  // Sidebar toggle functionality
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      body.classList.toggle('layout-mode-writing');
    });
  }
  
  // Body sidebar toggle functionality
  const toggleBodySidebar = () => {
    body.classList.toggle('body-sidebar-collapsed');
  };
  
  if (bodySidebarToggle) {
    bodySidebarToggle.addEventListener('click', toggleBodySidebar);
  }
  
  if (bodySidebarCollapsedTrigger) {
    bodySidebarCollapsedTrigger.addEventListener('click', toggleBodySidebar);
  }

  // Bind homepage buttons
  if (btnSendInspiration) {
    btnSendInspiration.addEventListener('click', () => {
      const text = inspirationInput.value.trim();
      if (text === '') {
        showToast('⚠️ 请输入您的故事开头脑洞！');
        return;
      }
      enterStudioMode(text);
      inspirationInput.value = '';
    });
  }

  if (inspirationInput) {
    inspirationInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        btnSendInspiration.click();
      }
    });
  }

  const animateRefreshButton = (button) => {
    const icon = button.querySelector('.refresh-icon');
    if (!icon) return;

    icon.style.transform = 'rotate(360deg)';
    icon.style.transition = 'transform 0.5s ease';
    setTimeout(() => {
      icon.style.transform = 'none';
      icon.style.transition = 'none';
    }, 500);
  };

  if (btnRefreshTags) {
    btnRefreshTags.addEventListener('click', () => {
      animateRefreshButton(btnRefreshTags);
      renderHomepageTags(currentGender);
      showToast('🔄 已重新换一批灵感热搜词！');
    });
  }

  if (btnRefreshRecs) {
    btnRefreshRecs.addEventListener('click', () => {
      animateRefreshButton(btnRefreshRecs);
      renderHomepageCards(currentGender);
      showToast('🔄 已刷新今日题材灵感精选！');
    });
  }

  if (btnRefreshTrending) {
    btnRefreshTrending.addEventListener('click', () => {
      animateRefreshButton(btnRefreshTrending);
      renderTrendingList(currentGender);
      showToast('🔄 已刷新今日热门创作脑洞！');
    });
  }

  // Bind project cards in left sidebar
  const sidebarStoriesList = document.getElementById('sidebarStoriesList');
  if (sidebarStoriesList) {
    sidebarStoriesList.querySelectorAll('.story-card').forEach(card => {
      card.addEventListener('click', () => {
        sidebarStoriesList.querySelectorAll('.story-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        
        const project = card.getAttribute('data-project');
        enterStudioMode('', true, project);
      });
    });
  }

  // Automatic square image carousel logic
  const carouselTrack = document.querySelector('.square-carousel .carousel-track');
  const carouselDots = document.querySelectorAll('.square-carousel .indicator-dot');
  if (carouselTrack && carouselDots.length > 0) {
    let carouselIdx = 0;
    setInterval(() => {
      carouselIdx = (carouselIdx + 1) % 3;
      carouselTrack.style.transform = \`translateX(-\${carouselIdx * 33.333}%)\`;
      carouselDots.forEach((dot, idx) => {
        if (idx === carouselIdx) {
          dot.classList.add('active');
          dot.style.width = '16px';
          dot.style.borderRadius = '2px';
          dot.style.background = 'rgba(255, 255, 255, 0.9)';
        } else {
          dot.classList.remove('active');
          dot.style.width = '6px';
          dot.style.borderRadius = '50%';
          dot.style.background = 'rgba(255, 255, 255, 0.4)';
        }
      });
    }, 4000);
  }

  // Bind format switcher on homepage
  if (formatSelectGroup) {
    formatSelectGroup.querySelectorAll('.format-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        formatSelectGroup.querySelectorAll('.format-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const format = btn.getAttribute('data-format');
        currentFormat = format;
        
        let placeholder = '输入一句灵感，AI 帮你开启故事世界...';
        if (format === 'short') {
          placeholder = '输入故事脑洞大纲，AI 帮你开启精干短篇小说世界...';
        } else if (format === 'script') {
          placeholder = '输入一句话冲突与人设，AI 帮你开启高爽度打脸短剧剧本...';
        }
        inspirationInput.placeholder = placeholder;
        showToast(\`📝 创作格式变更为：\${btn.textContent}\`);
      });
    });
  }

  // Bind theme switch capsule on homepage
  if (themeSelectGroup) {
    themeSelectGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.theme-btn');
      if (!btn || btn.classList.contains('active')) return;

      const mode = btn.getAttribute('data-theme');
      toggleTheme(mode);
    });
  }

  // Bind gender switch capsule on homepage
  if (genderToggleCapsule) {
    genderToggleCapsule.addEventListener('click', (e) => {
      const btn = e.target.closest('.gender-btn');
      if (!btn || btn.classList.contains('active')) return;
`);
})(window.StoryStudio);
