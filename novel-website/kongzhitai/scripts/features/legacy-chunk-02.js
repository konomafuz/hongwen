(function(SS){
  SS.legacyChunks = SS.legacyChunks || [];
  SS.legacyChunks.push(String.raw`      updateSectionContent(sectionNum, title);
    } else if (activeLeaf) {
      const chapterNum = activeLeaf.getAttribute('data-chapter') || '1';
      const title = activeLeaf.querySelector('.tree-node-title').textContent;
      updateChapterContent(chapterNum, title);
    }
  }

  // 4. Update Chapter View (切换大纲章节数据)
  function updateChapterContent(chapterNum, title) {
    const nameLabel = document.getElementById('focusChapterName');
    const focusText = document.getElementById('focusTextContent');
    const moodBadge = document.getElementById('focusMoodBadge');
    const conflictBadge = document.getElementById('focusConflictBadge');

    const outlineTitle = document.getElementById('outlineSourceTitle');
    const outlineContent = document.getElementById('outlineSourceContent');
    const bodyTitle = document.getElementById('bodySourceTitle');
    const bodyContent = document.getElementById('bodySourceContent');
    
    const isSciFi = currentGender === 'male';
    
    if (isSciFi) {
      if (chapterNum === '1') {
        nameLabel.textContent = \`第1章 属性拾荒 · 1.1 属性拾荒者\`;
        focusText.textContent = \`林凡在废墟中翻找着过往文明的遗物，突然他的视线内蹦出了一个白色的光团，上面漂浮着属性加成的字样。\`;
        moodBadge.textContent = \`冷酷、探求\`;
        conflictBadge.textContent = \`65%\`;

        if (outlineTitle) outlineTitle.textContent = \`第一章：属性拾荒 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["scifi_1"] || '';
        if (bodyTitle) bodyTitle.textContent = \`1.1 属性拾荒者 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = bodySourceTexts["scifi_1.1"] || '';
      } else if (chapterNum === '2') {
        nameLabel.textContent = \`第2章 废土猎杀 · 大纲章节\`;
        focusText.textContent = \`林凡利用身法深入废墟地带，遭遇鬣蜥群合围，基因觉醒击退蜥群夺取水源。\`;
        moodBadge.textContent = \`紧张、热血\`;
        conflictBadge.textContent = \`80%\`;

        if (outlineTitle) outlineTitle.textContent = \`第二章：废土猎杀 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["scifi_2"] || '';
        if (bodyTitle) bodyTitle.textContent = \`废土猎杀 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = \`### ...废土猎杀 · 正文手稿原文\n\n（正文生成中，大纲已更新。）\`;
      } else if (chapterNum === '3') {
        nameLabel.textContent = \`第3章 聚居地风云 · 大纲章节\`;
        focusText.textContent = \`林凡深入钢骨聚居地交易所，与地头蛇“独眼”爆发商业与利益冲突，实力碾压获赞。\`;
        moodBadge.textContent = \`爽快、打脸\`;
        conflictBadge.textContent = \`75%\`;

        if (outlineTitle) outlineTitle.textContent = \`第三章：聚居地风云 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["scifi_3"] || '';
        if (bodyTitle) bodyTitle.textContent = \`聚居地风云 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = \`### ...聚居地风云 · 正文手稿原文\n\n（正文生成中，大纲已更新。）\`;
      } else if (chapterNum === '4') {
        nameLabel.textContent = \`第4章 遗迹探秘 · 大纲章节\`;
        focusText.textContent = \`林凡进入地下防空洞遗迹，击退古代机械防卫兵，发掘前世核心科技模块。\`;
        moodBadge.textContent = \`神秘、探索\`;
        conflictBadge.textContent = \`82%\`;

        if (outlineTitle) outlineTitle.textContent = \`第四章：遗迹探秘 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["scifi_4"] || '';
        if (bodyTitle) bodyTitle.textContent = \`遗迹探秘 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = \`### ...遗迹探秘 · 正文手稿原文\n\n（正文生成中，大纲已更新。）\`;
      } else {
        nameLabel.textContent = \`第5章 机械狂潮 · 大纲章节\`;
        focusText.textContent = \`警报拉响，林凡率领钢骨聚居地防守小队在前线死守，平息机械狂潮。\`;
        moodBadge.textContent = \`悲壮、高潮\`;
        conflictBadge.textContent = \`95%\`;

        if (outlineTitle) outlineTitle.textContent = \`第五章：机械狂潮 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["scifi_5"] || '';
        if (bodyTitle) bodyTitle.textContent = \`防守前哨 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = \`### ...防守前哨 · 正文手稿原文\n\n（正文生成中，大纲已更新。）\`;
      }
    } else {
      // Default Romance
      if (chapterNum === '1') {
        nameLabel.textContent = \`第1章 两夜重生 · 大纲章节\`;
        focusText.textContent = \`林晚重生回三年前，面对即将到来的联姻，她下定决心布下复仇之局。\`;
        moodBadge.textContent = \`暗冷、决意\`;
        conflictBadge.textContent = \`60%\`;

        if (outlineTitle) outlineTitle.textContent = \`第一章：两夜重生 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = \`### 第一章：两夜重生 · 设定大纲原文\n\n【核心情节】林晚从前世梦魇中醒来，回到三年前顾氏清算林氏的前夕。\`;
        if (bodyTitle) bodyTitle.textContent = \`两夜重生 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = \`### 1.1 两夜重生 · 正文手稿原文\n\n（正文生成中，大纲已更新。）\`;
      } else if (chapterNum === '2') {
        nameLabel.textContent = \`第2章 决意复仇 · 2.1 夜色中的对话\`;
        focusText.textContent = \`林晚在雨夜与顾沉再次相遇，她的眼神里藏着恨意，却仍无法掩饰那一丝动摇。\`;
        moodBadge.textContent = \`压抑、挣扎\`;
        conflictBadge.textContent = \`72%\`;

        if (outlineTitle) outlineTitle.textContent = \`第二章：决意复仇 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["romance_2"] || '';
        if (bodyTitle) bodyTitle.textContent = \`2.1 夜色中的对话 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = bodySourceTexts["romance_2.1"] || '';
      } else if (chapterNum === '3') {
        nameLabel.textContent = \`第3章 暗流涌动 · 3.1 联姻续约\`;
        focusText.textContent = \`顾沉抛出数额巨大的注资协议，逼迫林家继续联姻。林晚在协议书前，暗自布下反向吞噬的商战陷阱。\`;
        moodBadge.textContent = \`冷酷、紧绷\`;
        conflictBadge.textContent = \`80%\`;

        if (outlineTitle) outlineTitle.textContent = \`第三章：暗流涌动 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["romance_3"] || '';
        if (bodyTitle) bodyTitle.textContent = \`3.1 联姻续约 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = \`### 3.1 联姻续约 · 正文手稿原文\n\n（正文生成中，大纲已更新。点击下方卡片AI协助生成正文。）\`;
      } else if (chapterNum === '4') {
        nameLabel.textContent = \`第4章 初见端倪 · 4.1 陆医生的情报\`;
        focusText.textContent = \`陆子修将一份顾氏医疗项目的绝密材料交予林晚，揭示了顾沉私下秘密搜寻她母亲车祸线索的行为。\`;
        moodBadge.textContent = \`疑惑、追查\`;
        conflictBadge.textContent = \`65%\`;

        if (outlineTitle) outlineTitle.textContent = \`第四章：初见端倪 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["romance_4"] || '';
        if (bodyTitle) bodyTitle.textContent = \`4.1 陆医生的情报 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = \`### 4.1 陆医生的情报 · 正文手稿原文\n\n（正文生成中，大纲已更新。）\`;
      } else {
        nameLabel.textContent = \`第5章 试探与反击 · 5.1 宴会风波\`;
        focusText.textContent = \`林欣然设计给林晚下药。林晚以退为进，诱骗顾沉出面当场封杀林欣然，借刀杀人手法初显锋芒。\`;
        moodBadge.textContent = \`反杀、爽快\`;
        conflictBadge.textContent = \`88%\`;

        if (outlineTitle) outlineTitle.textContent = \`第五章：试探与反击 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["romance_5"] || '';
        if (bodyTitle) bodyTitle.textContent = \`5.1 宴会风波 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = \`### 5.1 宴会风波 · 正文手稿原文\n\n（正文生成中，大纲已更新。）\`;
      }
    }
  }

  // 5. Update Section View (切换正文小节数据)
  function updateSectionContent(sectionNum, title) {
    const nameLabel = document.getElementById('focusChapterName');
    const focusText = document.getElementById('focusTextContent');
    const moodBadge = document.getElementById('focusMoodBadge');
    const conflictBadge = document.getElementById('focusConflictBadge');

    const outlineTitle = document.getElementById('outlineSourceTitle');
    const outlineContent = document.getElementById('outlineSourceContent');
    const bodyTitle = document.getElementById('bodySourceTitle');
    const bodyContent = document.getElementById('bodySourceContent');
    
    const isSciFi = currentGender === 'male';
    
    if (isSciFi) {
      if (sectionNum.endsWith('.1')) {
        nameLabel.textContent = \`卷一 · 废土生存 · 1.1 属性拾荒者\`;
        focusText.textContent = \`林凡在废墟中翻找着过往文明的遗物，突然他的视线内蹦出了一个白色的光团，上面漂浮着属性加成。\`;
        moodBadge.textContent = \`冷酷、探求\`;
        conflictBadge.textContent = \`65%\`;

        if (outlineTitle) outlineTitle.textContent = \`第一章：属性拾荒 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["scifi_1"] || '';
        if (bodyTitle) bodyTitle.textContent = \`1.1 属性拾荒者 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = bodySourceTexts["scifi_1.1"] || '';
      } else if (sectionNum.endsWith('.2')) {
        nameLabel.textContent = \`卷一 · 废土生存 · 1.2 基因锁开启\`;
        focusText.textContent = \`林凡感受到一股热流流过全身，身体机能大幅度提高，基因锁的第一道锁链悄量断裂。\`;
        moodBadge.textContent = \`紧张、突破\`;
        conflictBadge.textContent = \`76%\`;

        if (outlineTitle) outlineTitle.textContent = \`第一章：属性拾荒 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["scifi_1"] || '';
        if (bodyTitle) bodyTitle.textContent = \`1.2 基因锁开启 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = bodySourceTexts["scifi_1.2"] || '';
      } else if (sectionNum.endsWith('.3')) {
        nameLabel.textContent = \`卷一 · 废土生存 · 1.3 鬣蜥肉汤的滋味\`;
        focusText.textContent = \`在一只变异荒原鬣蜥被击杀后，林凡将其炖成一锅热汤，不仅补充了水分与能量，还提升了微量抗毒性。\`;
        moodBadge.textContent = \`求生、安宁\`;
        conflictBadge.textContent = \`82%\`;

        if (outlineTitle) outlineTitle.textContent = \`第一章：属性拾荒 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["scifi_1"] || '';
        if (bodyTitle) bodyTitle.textContent = \`1.3 鬣蜥肉汤的滋味 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = bodySourceTexts["scifi_1.3"] || '';
      }
    } else {
      // Default Romance
      if (sectionNum.endsWith('.1')) {
        nameLabel.textContent = \`第2章 决意复仇 · 2.1 夜色中的对话\`;
        focusText.textContent = \`林晚在雨夜与顾沉再次相遇，她的眼神里藏着恨意，却仍无法掩饰那一丝动摇。\`;
        moodBadge.textContent = \`压抑、挣扎\`;
        conflictBadge.textContent = \`72%\`;

        if (outlineTitle) outlineTitle.textContent = \`第二章：决意复仇 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["romance_2"] || '';
        if (bodyTitle) bodyTitle.textContent = \`2.1 夜色中的对话 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = bodySourceTexts["romance_2.1"] || '';
      } else if (sectionNum.endsWith('.2')) {
        nameLabel.textContent = \`第2章 决意复仇 · 2.2 决定的代价\`;
        focusText.textContent = \`林晚做出妥协，表示愿意和好，引诱顾沉签下股权转让的辅助代持协议。\`;
        moodBadge.textContent = \`伪装、诱导\`;
        conflictBadge.textContent = \`76%\`;

        if (outlineTitle) outlineTitle.textContent = \`第二章：决意复仇 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["romance_2"] || '';
        if (bodyTitle) bodyTitle.textContent = \`2.2 决定的代价 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = bodySourceTexts["romance_2.2"] || '';
      } else if (sectionNum.endsWith('.3')) {
        nameLabel.textContent = \`第2章 决意复仇 · 2.3 计划的第一步\`;
        focusText.textContent = \`林晚借力顾沉的资源，成功安插心腹重回林氏核心采购部门，为后续供应链危机埋下暗子。\`;
        moodBadge.textContent = \`深谋、布局\`;
        conflictBadge.textContent = \`82%\`;

        if (outlineTitle) outlineTitle.textContent = \`第二章：决意复仇 · 大纲原文\`;
        if (outlineContent) outlineContent.textContent = outlineSourceTexts["romance_2"] || '';
        if (bodyTitle) bodyTitle.textContent = \`2.3 计划的第一步 · 正文原文\`;
        if (bodyContent) bodyContent.textContent = bodySourceTexts["romance_2.3"] || '';
      }
    }
  }

  // 7. Show Story Concept Popover View (显示核心概念设定面板)
  function showConceptView() {
    const focusCard = document.querySelector('.focus-card');
    const chatThread = document.getElementById('chatThread');
    const inputArea = document.querySelector('.editor-input-area');
    
    let conceptDiv = document.getElementById('dynamicConceptDiv');
    if (!conceptDiv) {
      conceptDiv = document.createElement('div');
      conceptDiv.id = 'dynamicConceptDiv';
      conceptDiv.style.cssText = \`
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: 16px;
        padding: 20px;
        margin-bottom: 20px;
        display: none;
      \`;
      
      const isSciFi = currentGender === 'male';
      const desc = isSciFi ? conceptData.scifi.desc : conceptData.romance.desc;
      
      conceptDiv.innerHTML = \`
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
          <div class="focus-title">
            <span class="focus-lbl">故事核心设定</span>
            <span class="focus-val"><svg aria-hidden=\"true\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"display:inline-block; vertical-align:middle; margin-right:6px;\"><polygon points=\"12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2\"></polygon></svg>核心概念与灵感</span>
          </div>
          <button class="btn-edit-focus" id="btnCloseConcept" style="display:flex; align-items:center; gap:6px;">
            <span><svg aria-hidden=\"true\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"display:inline-block; vertical-align:middle;\"><line x1=\"18\" y1=\"6\" x2=\"6\" y2=\"18\"></line><line x1=\"6\" y1=\"6\" x2=\"18\" y2=\"18\"></line></svg></span> <span class=\"btn-edit-text\">关闭</span>
          </button>
        </div>
        <div class="focus-text-wrapper" style="margin-top: 10px;">
          <p class="focus-text-content" style="font-size: 0.92rem; line-height: 1.7;">\${desc}</p>
        </div>
      \`;
      const workspace = document.getElementById('viewWorkspace');
      workspace.insertBefore(conceptDiv, workspace.firstChild);
      
      document.getElementById('btnCloseConcept').addEventListener('click', () => {
        conceptDiv.style.display = 'none';
        focusCard.style.display = 'block';
        chatThread.style.display = 'flex';
        inputArea.style.display = 'block';
        
        // Return active state to body section 2.1 or 1.1
        const activeNode = document.querySelector('.body-node.active') || document.querySelector('.outline-tree .tree-node.leaf.active');
        if (activeNode) activeNode.classList.add('active');
      });
    } else {
      // Update description text based on current theme
      const isSciFi = currentGender === 'male';
      const desc = isSciFi ? conceptData.scifi.desc : conceptData.romance.desc;
      conceptDiv.querySelector('.focus-text-content').textContent = desc;
    }
    
    focusCard.style.display = 'none';
    chatThread.style.display = 'none';
    inputArea.style.display = 'none';
    conceptDiv.style.display = 'block';
    
    showToast('💡 已载入项目核心概念与背景设定！');
  }

  function restoreChapterView() {
    const focusCard = document.querySelector('.focus-card');
    const chatThread = document.getElementById('chatThread');
    const inputArea = document.querySelector('.editor-input-area');
    const conceptDiv = document.getElementById('dynamicConceptDiv');
    
    if (conceptDiv) {
      conceptDiv.style.display = 'none';
    }
    focusCard.style.display = 'block';
    chatThread.style.display = 'flex';
    inputArea.style.display = 'block';
    
    switchView('viewWorkspace');
    scrollToBottom();
  }

  // 8. Bind Left Settings Navigation Routes (绑定设定导航点击事件)
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      // Clear active states of other buttons and tree nodes
      navItems.forEach(i => i.classList.remove('active'));
      document.querySelectorAll('.body-node').forEach(n => n.classList.remove('active'));
      document.querySelectorAll('.outline-tree .tree-node.leaf').forEach(l => l.classList.remove('active'));
      
      item.classList.add('active');
      const route = item.getAttribute('data-route');
      
      if (route === 'concept') {
        showConceptView();
      } else if (route === 'characters') {
        switchView('viewCharacters');
        renderCharacters();
        showToast('👥 已载入角色设定面板！');
      } else if (route === 'worldview') {
        switchView('viewWorldview');
        renderWorldview();
        showToast('🌍 已载入世界观背景设定！');
      } else if (route === 'conflicts') {
        switchView('viewConflicts');
        renderConflicts();
        showToast('⚡ 已载入故事冲突曲线及事件表！');
      } else if (route === 'emotions') {
        switchView('viewEmotions');
        renderEmotions();
        showToast('🎭 已载入角色情绪与张力指标！');
      } else {
        showToast(\`🛠️ 设定项【\${item.textContent.trim()}】目前为 Demo 演示\`);
      }
      
      if (window.innerWidth <= 1024) {
        sidebarLeft.classList.remove('active');
        sidebarBackdrop.classList.remove('active');
      }
    });
  });

  /* ==========================================================================
     9. Chapter Outline & Sections link (大纲与正文列表路由)
     ========================================================================== */
  const treeBranches = document.querySelectorAll('.tree-node.branch > .tree-node-header');
  treeBranches.forEach(header => {
    header.addEventListener('click', (e) => {
      e.stopPropagation();
      const parentNode = header.parentNode;
      parentNode.classList.toggle('open');
      
      const arrow = header.querySelector('.tree-arrow');
      if (arrow) {
        if (parentNode.classList.contains('open')) {
          arrow.style.transform = 'rotate(0deg)';
        } else {
          arrow.style.transform = 'rotate(-90deg)';
        }
      }
    });
  });

  const treeLeaves = document.querySelectorAll('.tree-node.leaf');
  treeLeaves.forEach(leaf => {
    leaf.addEventListener('click', () => {
      // Clear settings navs active states
      navItems.forEach(i => i.classList.remove('active'));
      document.querySelectorAll('.body-node').forEach(n => n.classList.remove('active'));
      treeLeaves.forEach(l => l.classList.remove('active'));
      
      leaf.classList.add('active');
      
      const chapterNum = leaf.getAttribute('data-chapter');
      const title = leaf.querySelector('.tree-node-title').textContent;
      
      updateChapterContent(chapterNum, title);
      restoreChapterView();
      
      showToast(\`📖 已切换至大纲章节：\${title}\`);
      
      if (window.innerWidth <= 1024) {
        sidebarLeft.classList.remove('active');
        sidebarBackdrop.classList.remove('active');
      }
    });
  });

  const bodyNodes = document.querySelectorAll('.body-node');`);
})(window.StoryStudio);
