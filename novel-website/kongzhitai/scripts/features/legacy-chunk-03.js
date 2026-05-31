(function(SS){
  SS.legacyChunks = SS.legacyChunks || [];
  SS.legacyChunks.push(String.raw`  bodyNodes.forEach(node => {
    node.addEventListener('click', (e) => {
      e.preventDefault();
      // Clear setting active states
      navItems.forEach(i => i.classList.remove('active'));
      treeLeaves.forEach(l => l.classList.remove('active'));
      bodyNodes.forEach(n => n.classList.remove('active'));
      
      node.classList.add('active');
      
      const sectionNum = node.getAttribute('data-section');
      const title = node.textContent;
      
      updateSectionContent(sectionNum, title);
      restoreChapterView();
      
      showToast(\`📝 已载入正文小节：\${title}\`);
      
      if (window.innerWidth <= 1024) {
        sidebarLeft.classList.remove('active');
        sidebarBackdrop.classList.remove('active');
      }
    });
  });



  /* ==========================================================================
     7. State Rollback Stack (剧情历史回滚/重做控制器)
     ========================================================================== */
  function saveState() {
    const chatHtml = document.getElementById('chatThread').innerHTML;
    const focusText = document.getElementById('focusTextContent').textContent;
    const focusTitle = document.getElementById('focusChapterName').textContent;
    const moodBadge = document.getElementById('focusMoodBadge').textContent;
    const conflictBadge = document.getElementById('focusConflictBadge').textContent;
    
    stateStack.push({
      chatHtml,
      focusText,
      focusTitle,
      moodBadge,
      conflictBadge
    });
    
    if (btnUndo) btnUndo.disabled = false;
    redoStack = []; // Reset redo stack when a new path is committed
    if (btnRedo) btnRedo.disabled = true;
  }

  if (btnUndo) {
    btnUndo.disabled = true;
    btnUndo.addEventListener('click', () => {
      if (stateStack.length === 0) {
        showToast('⚠️ 没有可供回滚的剧情历史！');
        return;
      }
      
      const chatHtml = document.getElementById('chatThread').innerHTML;
      const focusText = document.getElementById('focusTextContent').textContent;
      const focusTitle = document.getElementById('focusChapterName').textContent;
      const moodBadge = document.getElementById('focusMoodBadge').textContent;
      const conflictBadge = document.getElementById('focusConflictBadge').textContent;
      
      redoStack.push({
        chatHtml,
        focusText,
        focusTitle,
        moodBadge,
        conflictBadge
      });
      
      const prevState = stateStack.pop();
      
      document.getElementById('chatThread').innerHTML = prevState.chatHtml;
      document.getElementById('focusTextContent').textContent = prevState.focusText;
      document.getElementById('focusChapterName').textContent = prevState.focusTitle;
      document.getElementById('focusMoodBadge').textContent = prevState.moodBadge;
      document.getElementById('focusConflictBadge').textContent = prevState.conflictBadge;
      
      bindChoiceCards();
      
      btnUndo.disabled = stateStack.length === 0;
      if (btnRedo) btnRedo.disabled = false;
      
      showToast('🔄 已成功回滚到上一步情节分支！');
    });
  }

  if (btnRedo) {
    btnRedo.disabled = true;
    btnRedo.addEventListener('click', () => {
      if (redoStack.length === 0) {
        showToast('⚠️ 已经是最新进度，无法重做！');
        return;
      }
      
      const chatHtml = document.getElementById('chatThread').innerHTML;
      const focusText = document.getElementById('focusTextContent').textContent;
      const focusTitle = document.getElementById('focusChapterName').textContent;
      const moodBadge = document.getElementById('focusMoodBadge').textContent;
      const conflictBadge = document.getElementById('focusConflictBadge').textContent;
      
      stateStack.push({
        chatHtml,
        focusText,
        focusTitle,
        moodBadge,
        conflictBadge
      });
      
      const nextState = redoStack.pop();
      
      document.getElementById('chatThread').innerHTML = nextState.chatHtml;
      document.getElementById('focusTextContent').textContent = nextState.focusText;
      document.getElementById('focusChapterName').textContent = nextState.focusTitle;
      document.getElementById('focusMoodBadge').textContent = nextState.moodBadge;
      document.getElementById('focusConflictBadge').textContent = nextState.conflictBadge;
      
      bindChoiceCards();
      
      if (btnUndo) btnUndo.disabled = false;
      btnRedo.disabled = redoStack.length === 0;
      
      showToast('➡️ 已重做至下一步情节分支！');
    });
  }

  /* ==========================================================================
     8. Focus text manual edit/save controller (焦点正文手工修改逻辑)
     ========================================================================== */
  if (btnEditFocus) {
    btnEditFocus.addEventListener('click', () => {
      if (focusTextTextarea.style.display === 'none') {
        // Toggle Edit Mode
        focusTextTextarea.value = focusTextContent.textContent;
        focusTextContent.style.display = 'none';
        focusTextTextarea.style.display = 'block';
        if (btnEditText) btnEditText.textContent = '保存';
        btnEditFocus.querySelector('.btn-edit-icon').textContent = '💾';
        focusTextTextarea.focus();
      } else {
        // Toggle Save
        const val = focusTextTextarea.value.trim();
        if (val !== '') {
          saveState(); // Commit state before overwrite
          focusTextContent.textContent = val;
          showToast('💾 当前章节焦点正文已手动更新并保存！');
        }
        focusTextContent.style.display = 'block';
        focusTextTextarea.style.display = 'none';
        if (btnEditText) btnEditText.textContent = '编辑';
        btnEditFocus.querySelector('.btn-edit-icon').textContent = '✏️';
      }
    });
  }

  /* ==========================================================================
     9. AI Conversation co-writing branch card progression (AI 续写与卡片分支互动)
     ========================================================================== */
  function bindChoiceCards() {
    const cards = document.querySelectorAll('.branch-choice-card');
    cards.forEach(card => {
      const newCard = card.cloneNode(true);
      card.parentNode.replaceChild(newCard, card);
      
      newCard.addEventListener('click', () => {
        const choice = newCard.getAttribute('data-choice');
        const title = newCard.querySelector('.choice-title').textContent;
        const desc = newCard.querySelector('.choice-desc').textContent;
        
        handleBranchSelection(choice, title, desc);
      });
    });
  }

  function handleBranchSelection(choice, title, desc) {
    saveState();
    
    // Grey out existing choice options in thread
    const existingCards = document.querySelectorAll('.branch-choice-card');
    existingCards.forEach(c => {
      c.style.pointerEvents = 'none';
      c.style.opacity = '0.6';
    });
    
    // Add user bubble
    appendUserMessage(\`我选择情节走向分支 \${choice} · \${title}\`);
    
    // Show loading indicator
    showAiTypingLoader();
    
    // Timeout to simulate generation
    setTimeout(() => {
      removeAiTypingLoader();
      
      const result = generateNextStep(choice);
      appendAgentMessage(result.story, result.choices);
      
      // Update top focus box
      document.getElementById('focusTextContent').textContent = result.focusText;
      document.getElementById('focusMoodBadge').textContent = result.mood;
      document.getElementById('focusConflictBadge').textContent = result.conflict;
      
      showToast(\`📝 AI 协同续写成功生成！\`);
    }, 1200);
  }

  function generateNextStep(choice) {
    currentStepIndex++;
    
    const selectedModel = document.getElementById('modelSelect').value;
    const moodRating = document.getElementById('sliderEmotional').value;
    const pacingRating = document.getElementById('sliderPacing').value;
    
    let dynamicStory = "";
    let focusText = "";
    let mood = "";
    let conflict = "";
    let nextA = {}, nextB = {}, nextC = {};
    
    if (choice === 'A') {
      dynamicStory = \`您选择了分支A **[试探与对峙]**。AI写作助理 (\${selectedModel}) 正在基于当前情感强度(\${moodRating}%) and 写作节奏(\${pacingRating}%)续写情节：\n\n林晚的探询如针一般刺痛。顾沉的面容隐匿在忽明忽灭的走廊灯光下，他上前一步，将林晚逼得贴在冰冷的墙面上。他指尖掠过她的发梢，温热而又克制地开口：‘晚晚，如果你想要真相，我会告诉你。但现在，还不是时候。’你感觉心跳如雷，明知道他的占有欲能毁掉一切，但这一次，你占据了绝对的上风。\`;
      focusText = "林晚在与顾沉的情感对弈中逐步抢占主导地位，顾沉被迫退让保护前世火灾背后的核心机密。";
      mood = "拉扯、惊疑";
      conflict = "78%";
      
      nextA = { title: "商业做空", desc: "联合堂弟顾临风，做空顾氏旗下一家空壳子公司，强迫顾沉妥协。", eff: ["计划进度 +25%", "商业掌控力 +30%"] };
      nextB = { title: "求婚海滩", desc: "约他前往前世被求婚的海滩，利用其内疚套取当年绑架细节。", eff: ["关系张力 ↑↑", "情感动摇风险 +20%"] };
      nextC = { title: "匿名举报", desc: "把顾氏的某项税务流转底单寄送给审计机构，引来上层调查。", eff: ["冲突强度 +35%", "顾沉狂怒值 +15%"] };
    } else if (choice === 'B') {
      dynamicStory = \`您选择了分支B **[正面抗击]**。AI写作助理 (\${selectedModel}) 正在基于当前情感强度(\${moodRating}%) and 写作节奏(\${pacingRating}%)续写情节：\n\n强硬的股份账单被摔在顾沉跟前。顾沉猛地握紧双手，指骨捏得发白，随即他自嘲地冷笑，那双布满血丝的桃花眼中燃起疯狂的占有欲：‘晚晚，你既然知道我是个恶魔，你还敢带着这些废纸回来见我？如果你想要我破产，我可以把股权拱手相让，但你只能留在我身边！’他用力抓紧你的手，绝望而偏执。\`;
      focusText = "林晚正面撕毁温顺的面纱挑衅顾沉，顾沉偏执爆表，表示宁可被其吞噬也绝不放手。";
      mood = "偏执、毁灭";
      conflict = "94%";
      
      nextA = { title: "商业摊牌", desc: "林晚冷笑直视其目光，挑衅地宣告：‘即使你死，我也会踩着你的废墟前行。’", eff: ["情感动摇度 -15%", "冲突强度 ↑↑"] };
      nextB = { title: "商业拒签", desc: "正式拒绝顾氏的注资协议，将林氏拉向退市边缘，拉他共沉沦。", eff: ["商业争端 +40%", "计划进度 +20%"] };
      nextC = { title: "出走别院", desc: "当即收拾行李住进男二陆子修安排的私人公寓，彻底斩断联系。", eff: ["修罗场爆发 ↑", "外力介入 +40%"] };
    } else {
      dynamicStory = \`您选择了分支C **[隐忍退让]**。AI写作助理 (\${selectedModel}) 正在基于当前情感强度(\${moodRating}%) and 写作节奏(\${pacingRating}%)续写情节：\n\n伪装如面具般覆在林晚脸上。你顺从地低下头，微闭着眼，声音染上了无助的疲态：‘顾沉，我不问了。我只是好累，我想回顾家别墅，我不想再吵了。’看着林晚那微颤的睫毛，顾沉浑身的戾气刹那退散。他荒张而疼惜地抱住你，用身上的大衣紧紧包裹你：‘好，晚晚，我们再也不吵，我带你回家。’\`;
      focusText = "林晚以退为进扮演顺从金丝雀，成功使顾沉卸下绝大部分心防，暗度陈仓套取贴身设备秘匙。";
      mood = "腹黑、伪装";
      conflict = "58%";
      
      nextA = { title: "深夜盗匙", desc: "借口在别墅书房帮他泡咖啡，暗中拷取其笔记本的商业底案。", eff: ["计划进度 +35%", "危险指数 +20%"] };
      nextB = { title: "借刀杀人", desc: "在顾沉耳边吹枕边风，借其手去清扫林欣然与顾临风的外围党羽。", eff: ["顾氏内耗 +45%", "敌军清扫 +30%"] };
      nextC = { title: "名分争端", desc: "顺理成章插手两家世纪订婚宴的流程设计，拉拢顾氏的元老人物。", eff: ["商业掌控力 +25%", "计划进度 +20%"] };
    }
    
    return {
      story: dynamicStory,
      focusText,
      mood,
      conflict,
      choices: [
        { letter: 'A', ...nextA },
        { letter: 'B', ...nextB },
        { letter: 'C', ...nextC }
      ]
    };
  }

  function appendUserMessage(text) {
    const chatThread = document.getElementById('chatThread');
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-bubble user-message';
    userMsg.innerHTML = \`
      <div class="message-avatar user">🧑‍💻</div>
      <div class="message-body">
        <p class="message-text">\${text}</p>
        <span class="message-time">\${getCurrentTime()}</span>
      </div>
    \`;
    chatThread.appendChild(userMsg);
    scrollToBottom();
  }

  function appendAgentMessage(text, choices) {
    const chatThread = document.getElementById('chatThread');
    const agentMsg = document.createElement('div');
    agentMsg.className = 'chat-bubble agent-message';
    
    let choicesHtml = '';
    if (choices && choices.length > 0) {
      choicesHtml = \`<div class="branch-choices-grid">\`;
      choices.forEach(c => {
        choicesHtml += \`
          <div class="branch-choice-card" data-choice="\${c.letter}">
            <div class="choice-letter">\${c.letter}</div>
            <h4 class="choice-title">\${c.title}</h4>
            <p class="choice-desc">\${c.desc}</p>
            <div class="choice-effects">
              <span class="effect-header">可能影响:</span>
              <ul>
                \${c.eff.map(e => \`<li>\${e}</li>\`).join('')}
              </ul>
            </div>
          </div>
        \`;
      });
      choicesHtml += \`</div>\`;
    }
    
    agentMsg.innerHTML = \`
      <div class="message-avatar agent">🤖</div>
      <div class="message-body">
        <p class="message-text">\${text.replace(/\n/g, '<br>')}</p>
        <span class="message-time">\${getCurrentTime()}</span>
        \${choicesHtml}
        <p class="message-footer-note">您也可以提出新的方向或要求调整设定。</p>
      </div>
    \`;
    
    chatThread.appendChild(agentMsg);
    scrollToBottom();
    bindChoiceCards();
  }

  function showAiTypingLoader() {
    const chatThread = document.getElementById('chatThread');
    const loader = document.createElement('div');
    loader.className = 'loading-bubble';
    loader.id = 'aiTypingLoader';
    loader.innerHTML = \`<span></span><span></span><span></span>\`;
    chatThread.appendChild(loader);
    scrollToBottom();
  }

  function removeAiTypingLoader() {
    const loader = document.getElementById('aiTypingLoader');
    if (loader) {
      loader.remove();
    }
  }

  function getCurrentTime() {
    const now = new Date();
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    return \`\${hrs}:\${mins}\`;
  }

  function scrollToBottom() {
    const container = document.querySelector('.editor-scroll-view');
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }

  /* ==========================================================================
     10. Custom input submission (底部对话框输入与指令生成)
     ========================================================================== */
  function sendCustomInstruction() {
    const text = chatInput.value.trim();
    if (text === '') return;
    
    saveState();
    chatInput.value = '';
    
    // Grey out existing card buttons
    const existingCards = document.querySelectorAll('.branch-choice-card');
    existingCards.forEach(c => {
      c.style.pointerEvents = 'none';
      c.style.opacity = '0.6';
    });
    
    appendUserMessage(text);
    showAiTypingLoader();
    
    setTimeout(() => {
      removeAiTypingLoader();
      
      const selectedModel = document.getElementById('modelSelect').value;
      const moodRating = document.getElementById('sliderEmotional').value;
      const pacingRating = document.getElementById('sliderPacing').value;
      
      const storyResponse = \`收到指令：‘\${text}’。\n\nAI写作助手(\${selectedModel})正在基于当前情感强度(\${moodRating}%)和写作节奏(\${pacingRating}%)，将此动作深度融入主线剧情中：\n\n林晚按照您的剧本大纲行动。她微微昂首，神色冷冽：‘既然你想玩，那我们就玩大一点。’顾沉瞳孔剧颤，黑眸深处翻卷出暴虐的寒潮，但最终却被他强行遏制。他捂着手腕大笑起来，笑声沙哑：‘好，晚晚，我陪你把这出戏唱完。’\`;
      const focusText = \`林晚发起指令【\${text}】，使两人矛盾对弈进入新维度，顾沉被迫深陷陷阱中。\`;
      const mood = "突变、决意";`);
})(window.StoryStudio);
