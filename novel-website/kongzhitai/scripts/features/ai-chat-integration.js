(function(SS){
  // AI聊天集成 - 不改动UI，只连接功能
  SS.AIChat = SS.AIChat || {};

  // 当前的流式生成控制器
  let currentStream = null;

  // 初始化功能
  SS.AIChat.init = function() {
    console.log('🧠 AI聊天功能初始化中...');
    this.bindHomepageInspiration();
    this.bindStudioChat();
    console.log('✅ AI聊天功能已就绪');
  };

  // 绑定首页灵感输入功能
  SS.AIChat.bindHomepageInspiration = function() {
    const input = document.getElementById('inspirationInput');
    const sendBtn = document.getElementById('btnSendInspiration');

    if (!input || !sendBtn) {
      console.log('首页灵感输入区域还没加载，稍后重试...');
      setTimeout(() => this.bindHomepageInspiration(), 500);
      return;
    }

    // 发送按钮点击
    sendBtn.addEventListener('click', () => this.handleInspirationSend());

    // 输入框回车发送
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.handleInspirationSend();
      }
    });

    console.log('✅ 首页灵感输入已绑定');
  };

  // 处理首页灵感发送
  SS.AIChat.handleInspirationSend = function() {
    const input = document.getElementById('inspirationInput');
    const inspiration = input.value.trim();

    if (!inspiration) {
      SS.showToast && SS.showToast('请先输入你的灵感', 'warning');
      return;
    }

    // 保存灵感到本地存储
    localStorage.setItem('hongwen_inspiration', inspiration);
    
    // 显示加载状态
    this.showLoader('正在分析你的灵感...');

    // 跳转到工作台
    setTimeout(() => {
      // 先切换到工作台视图
      const body = document.body;
      body.classList.remove('layout-mode-home');
      body.classList.add('layout-mode-studio');

      // 隐藏首页视图，显示工作台视图
      const homeView = document.getElementById('viewHomepage');
      const workView = document.getElementById('viewWorkspace');
      if (homeView) homeView.classList.remove('active');
      if (workView) workView.classList.add('active');

      // 隐藏加载状态
      this.hideLoader();

      // 在工作台显示欢迎消息
      setTimeout(() => {
        this.showWelcomeMessage(inspiration);
      }, 300);
    }, 800);
  };

  // 绑定工作台聊天功能
  SS.AIChat.bindStudioChat = function() {
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('btnSendMessage');

    if (!chatInput || !sendBtn) {
      console.log('工作台聊天区域还没加载，稍后重试...');
      setTimeout(() => this.bindStudioChat(), 500);
      return;
    }

    // 发送按钮点击
    sendBtn.addEventListener('click', () => this.handleChatSend());

    // 输入框回车发送
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.handleChatSend();
      }
    });

    console.log('✅ 工作台聊天已绑定');
  };

  // 显示欢迎消息
  SS.AIChat.showWelcomeMessage = function(inspiration) {
    const chatThread = document.getElementById('chatThread');
    if (!chatThread) return;

    // 创建欢迎消息
    const welcomeHtml = `
      <div class="chat-bubble agent-message">
        <div class="message-avatar agent"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="8.5" cy="16.5" r="1.5"></circle><circle cx="15.5" cy="16.5" r="1.5"></circle><path d="M6 7V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"></path><path d="M12 4v3"></path></svg></div>
        <div class="message-body">
          <p class="message-text">✨ 好的！我已经收到你的灵感了：</p>
          <blockquote style="background: rgba(139, 94, 60, 0.08); border-left: 3px solid var(--primary); padding: 12px 16px; margin: 12px 0; border-radius: 8px;">
            ${this.escapeHtml(inspiration)}
          </blockquote>
          <p class="message-text">现在，我们可以开始创作了！你希望我帮你做什么？</p>
          <span class="message-time">刚刚</span>
          <div style="margin-top: 16px; display: flex; gap: 8px; flex-wrap: wrap;">
            <button class="text-btn-action" data-action="outline" style="background: var(--grad-primary); color: white; padding: 10px 20px;">
              📋 生成完整大纲
            </button>
            <button class="text-btn-action" data-action="characters" style="background: rgba(139, 94, 60, 0.1); padding: 10px 20px;">
              👤 设定主要角色
            </button>
            <button class="text-btn-action" data-action="opening" style="background: rgba(139, 94, 60, 0.1); padding: 10px 20px;">
              ✍️ 写开头第一章
            </button>
          </div>
          <p class="message-footer-note">或者直接告诉我你的想法，我会尽力帮你。</p>
        </div>
      </div>
    `;

    // 插入消息
    const insertPoint = chatThread.querySelector('.chat-bubble.agent-message');
    if (insertPoint) {
      insertPoint.insertAdjacentHTML('beforebegin', welcomeHtml);
    } else {
      chatThread.innerHTML = welcomeHtml + chatThread.innerHTML;
    }

    // 绑定快捷按钮
    this.bindQuickActions();
    
    // 滚动到底部
    this.scrollToBottom(chatThread);
  };

  // 绑定快捷动作按钮
  SS.AIChat.bindQuickActions = function() {
    const buttons = document.querySelectorAll('[data-action]');
    buttons.forEach(btn => {
      if (!btn.dataset.bound) {
        btn.dataset.bound = 'true';
        btn.addEventListener('click', (e) => {
          const action = e.currentTarget.dataset.action;
          this.handleQuickAction(action);
        });
      }
    });
  };

  // 处理快捷动作
  SS.AIChat.handleQuickAction = function(action) {
    let prompt = '';
    const inspiration = localStorage.getItem('hongwen_inspiration') || '';

    switch(action) {
      case 'outline':
        prompt = `基于这个灵感："${inspiration}"，请帮我生成一个完整的长篇小说大纲，包括：\n1. 核心设定\n2. 主要人物\n3. 分卷大纲\n4. 关键情节`;
        break;
      case 'characters':
        prompt = `基于这个灵感："${inspiration}"，请帮我设计3-5个主要人物，包括每个人物的：\n1. 姓名和身份\n2. 性格特点\n3. 背景故事\n4. 人物关系`;
        break;
      case 'opening':
        prompt = `基于这个灵感："${inspiration}"，请帮我写一个精彩的开头第一章，大约2000字左右。`;
        break;
    }

    if (prompt) {
      const input = document.getElementById('chatInput');
      if (input) input.value = prompt;
      this.handleChatSend();
    }
  };

  // 处理聊天发送
  SS.AIChat.handleChatSend = function() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();

    if (!message) {
      return;
    }

    // 添加用户消息
    this.addUserMessage(message);
    
    // 清空输入框
    chatInput.value = '';

    // 发送到AI并显示回复
    this.sendToAI(message);
  };

  // 添加用户消息
  SS.AIChat.addUserMessage = function(text) {
    const chatThread = document.getElementById('chatThread');
    if (!chatThread) return;

    const userHtml = `
      <div class="chat-bubble user-message" style="display: flex; justify-content: flex-end; margin-bottom: 20px;">
        <div class="message-body" style="background: var(--primary); color: white; border-radius: 16px 16px 4px 16px; padding: 12px 18px; max-width: 70%;">
          <p class="message-text">${this.escapeHtml(text)}</p>
          <span class="message-time" style="color: rgba(255,255,255,0.7); font-size: 0.75rem;">刚刚</span>
        </div>
        <div class="message-avatar user" style="width: 32px; height: 32px; border-radius: 50%; background: #8b5e3c; display: flex; align-items: center; justify-content: center; color: white; font-size: 0.9rem; flex-shrink: 0; margin-left: 10px;">你</div>
      </div>
    `;

    chatThread.insertAdjacentHTML('beforeend', userHtml);
    this.scrollToBottom(chatThread);
  };

  // 发送到AI并流式显示
  SS.AIChat.sendToAI = function(prompt) {
    const chatThread = document.getElementById('chatThread');
    if (!chatThread) return;

    // 添加AI回复占位
    const aiPlaceholder = document.createElement('div');
    aiPlaceholder.className = 'chat-bubble agent-message';
    aiPlaceholder.id = 'currentAIReply';
    aiPlaceholder.innerHTML = `
      <div class="message-avatar agent"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="8.5" cy="16.5" r="1.5"></circle><circle cx="15.5" cy="16.5" r="1.5"></circle><path d="M6 7V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"></path><path d="M12 4v3"></path></svg></div>
      <div class="message-body">
        <p class="message-text" id="aiReplyText"><span style="opacity: 0.6;">正在思考中...</span></p>
        <span class="message-time" id="aiReplyTime">刚刚</span>
      </div>
    `;
    chatThread.appendChild(aiPlaceholder);
    this.scrollToBottom(chatThread);

    // 检查是否有AI API可用
    if (!SS.aiAPI || !SS.aiAPI.generateStream) {
      this.showDemoReply(aiPlaceholder, prompt);
      return;
    }

    // 真实API调用
    let fullReply = '';
    const replyText = document.getElementById('aiReplyText');

    currentStream = SS.aiAPI.generateStream(
      {
        prompt: prompt,
        context: localStorage.getItem('hongwen_inspiration') || '',
        mode: 'draft',
        temperature: 0.8
      },
      (chunk) => {
        // 流式回调
        if (chunk.content) {
          fullReply += chunk.content;
          if (replyText) {
            replyText.innerHTML = this.formatMarkdown(fullReply);
          }
          this.scrollToBottom(chatThread);
        }
      },
      () => {
        // 完成回调
        currentStream = null;
        if (aiPlaceholder) {
          aiPlaceholder.id = ''; // 移除临时ID
        }
      },
      (error) => {
        // 错误回调
        currentStream = null;
        console.error('AI生成错误:', error);
        if (replyText) {
          replyText.innerHTML = '抱歉，生成过程中出现了错误，请稍后再试。';
        }
        SS.showToast && SS.showToast('AI生成失败', 'error');
      }
    );
  };

  // 显示演示回复（当API不可用时）
  SS.AIChat.showDemoReply = function(element, prompt) {
    const replyText = element.querySelector('#aiReplyText');
    const demoReplies = [
      '好的！基于你的需求，我来帮你构思一下...',
      '这是一个很有意思的想法！我们可以从以下几个方面展开...',
      '收到！让我为你梳理一下思路...'
    ];

    let reply = demoReplies[Math.floor(Math.random() * demoReplies.length)];
    reply += `\n\n关于"${prompt.substring(0, 30)}..."，我们可以继续深入讨论。`;

    // 模拟打字机效果
    let i = 0;
    const typeWriter = () => {
      if (i < reply.length) {
        replyText.innerHTML = this.formatMarkdown(reply.substring(0, i + 1));
        i++;
        setTimeout(typeWriter, 30);
      } else {
        element.id = '';
      }
    };
    typeWriter();
  };

  // 显示加载动画
  SS.AIChat.showLoader = function(text) {
    const loader = document.getElementById('cinematicLoader');
    const loaderText = document.getElementById('morphLoaderText');
    if (loader) {
      loader.style.display = 'flex';
      if (loaderText && text) {
        loaderText.textContent = text;
      }
    }
  };

  // 隐藏加载动画
  SS.AIChat.hideLoader = function() {
    const loader = document.getElementById('cinematicLoader');
    if (loader) {
      loader.style.display = 'none';
    }
  };

  // 滚动到底部
  SS.AIChat.scrollToBottom = function(element) {
    if (!element) return;
    setTimeout(() => {
      element.scrollTop = element.scrollHeight;
    }, 50);
  };

  // 简单的HTML转义
  SS.AIChat.escapeHtml = function(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  // 简单的Markdown格式化
  SS.AIChat.formatMarkdown = function(text) {
    if (!text) return '';
    
    let html = this.escapeHtml(text);
    
    // 换行转br
    html = html.replace(/\n/g, '<br>');
    
    // 粗体
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // 斜体
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // 列表
    html = html.replace(/^- (.*?)(?=<br>|$)/gm, '<li>$1</li>');
    
    return html;
  };

  // 等待DOM加载完成后初始化
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => SS.AIChat.init(), 200);
  });

  // 也支持手动调用初始化
  window.initAIChat = () => SS.AIChat.init();

})(window.StoryStudio);
