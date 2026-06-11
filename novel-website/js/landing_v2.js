document.addEventListener('DOMContentLoaded', () => {
  // Scroll Reveal 逻辑 - 使用优雅的 Intersection Observer
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // 加一点随机延迟 stagger 感觉
        const delay = entry.target.getAttribute('style') || '';
        if (!delay.includes('animation-delay')) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.scroll-reveal').forEach(el => {
    observer.observe(el);
  });

  // 萤火 AI 创作模拟器 - 对话气泡打字机特效
  const terminalBody = document.getElementById('cli-body');
  if (terminalBody) {
    const dialogs = [
      {
        role: 'user',
        text: '萤火，帮我策划一个少侠与魔教圣女在雨中茶铺初遇的场景。'
      },
      {
        role: 'ai',
        name: '萤火 AI 助手',
        text: '收到。已为您匹配【古风雅致】叙事语感。推荐加入茶铺外的细雨与茶香的清苦感，以此反衬圣女身上的冷冽幽香。第一章起笔大纲如下：\n1. 【骤雨急停】路人避雨，沈无双独立檐下；\n2. 【红伞素衣】圣女踏雨而来，素手收伞，四目相对。'
      },
      {
        role: 'user',
        text: '很好，顺着第2步，写一段 200 字的正文，要画面感强，去掉AI感。'
      },
      {
        role: 'ai',
        name: '萤火 AI 助手',
        text: '正在调取高阶国风词句库，为您“去AI味”润色正文：\n\n雨水顺着竹檐断续滴落，砸在青石板的水洼里，敲出零落的碎响。沈无双按着腰间的竹叶剑，眸光微垂。便在此时，一柄殷红如血的纸伞在雨幕中撑开，伞下女子一袭白衣，不染纤尘。她收了伞，伞尖轻点，雨珠滚落在她绣着暗金流云的鞋面旁。她抬眸，眼里藏着江南最冷的雾。'
      }
    ];

    async function playDialogue() {
      terminalBody.innerHTML = '';
      
      const flowContainer = document.createElement('div');
      flowContainer.classList.add('ai-agent-flow');
      terminalBody.appendChild(flowContainer);

      for (let stepIndex = 0; stepIndex < dialogs.length; stepIndex++) {
        const item = dialogs[stepIndex];
        const bubble = document.createElement('div');
        bubble.classList.add('ai-bubble');
        
        if (item.role === 'user') {
          bubble.classList.add('user-msg');
          flowContainer.appendChild(bubble);
          
          // 逐字打印用户输入
          for (let i = 0; i < item.text.length; i++) {
            await new Promise(r => setTimeout(r, 60));
            bubble.textContent += item.text[i];
            terminalBody.scrollTop = terminalBody.scrollHeight;
          }
        } else {
          bubble.classList.add('ai-msg');
          
          const header = document.createElement('div');
          header.classList.add('ai-msg-header');
          header.innerHTML = `<span>❀</span><span>${item.name}</span>`;
          bubble.appendChild(header);
          
          const textSpan = document.createElement('span');
          const cursor = document.createElement('span');
          cursor.classList.add('editor-cursor');
          
          bubble.appendChild(textSpan);
          bubble.appendChild(cursor);
          flowContainer.appendChild(bubble);
          terminalBody.scrollTop = terminalBody.scrollHeight;

          // 逐字打印 AI 回复
          for (let i = 0; i < item.text.length; i++) {
            await new Promise(r => setTimeout(r, 25));
            // 处理换行符
            if (item.text[i] === '\n') {
              textSpan.appendChild(document.createElement('br'));
            } else {
              textSpan.appendChild(document.createTextNode(item.text[i]));
            }
            terminalBody.scrollTop = terminalBody.scrollHeight;
          }
          cursor.remove();
        }
        
        await new Promise(r => setTimeout(r, 1500));
      }

      // 结束循环后延迟 4 秒重新开始
      await new Promise(r => setTimeout(r, 4000));
      playDialogue();
    }

    // 启动创作流模拟
    setTimeout(playDialogue, 1000);
  }

  // 选项卡切换逻辑
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  
  if (tabButtons.length > 0) {
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const tabId = btn.getAttribute('data-tab');
        tabPanes.forEach(pane => {
          pane.classList.remove('active');
          if (pane.id === `tab-${tabId}`) {
            pane.classList.add('active');
          }
        });
      });
    });
  }

  // 鼠标移动背景微幅偏移 (Parallax)
  const bgGrid = document.querySelector('.bg-ai-nodes');
  if (bgGrid) {
    document.addEventListener('mousemove', (e) => {
      const x = (window.innerWidth / 2 - e.clientX) * 0.02;
      const y = (window.innerHeight / 2 - e.clientY) * 0.02;
      bgGrid.style.transform = `translate(${x}px, ${y}px)`;
    });
  }

  // 导航栏滚动阴影及形变过渡
  const nav = document.getElementById('nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    });
  }

  // 色彩主题切换逻辑 (萤火暗色 / 复古暖白 切换)
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    const savedTheme = localStorage.getItem('hw-theme');
    if (savedTheme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    }
    
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      if (currentTheme === 'light') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.removeItem('hw-theme');
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('hw-theme', 'light');
      }
    });
  }

  // 鼠标移动聚光灯追踪效果 (使用 translate3d 提高性能，并适配 CSS 平滑缓动效果)
  const hero = document.getElementById('hero');
  const spotlight = document.querySelector('.mouse-spotlight');
  if (hero && spotlight) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      spotlight.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  }
});
