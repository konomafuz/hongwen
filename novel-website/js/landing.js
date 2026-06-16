document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const setHeaderState = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 16);
  };

  const activateNav = () => {
    const current = sections.findLast((section) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= 160;
    });

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', current && link.getAttribute('href') === `#${current.id}`);
    });
  };

  setHeaderState();
  activateNav();
  window.addEventListener('scroll', () => {
    setHeaderState();
    activateNav();
  }, { passive: true });

  const tabs = Array.from(document.querySelectorAll('.feature-tab'));
  const showcase = document.querySelector('.feature-showcase');
  const copyTitle = showcase?.querySelector('.feature-copy h2');
  const pill = showcase?.querySelector('.feature-copy .pill');
  const points = showcase?.querySelectorAll('.feature-points li');
  const editorTitle = showcase?.querySelector('.editor-preview article h3');
  const editorParagraphs = showcase?.querySelectorAll('.editor-preview article p');

  const tabContent = {
    long: {
      pill: '深度长篇辅助',
      title: '长篇写作',
      points: [
        ['总纲章节管理', '章节内容全局管控，科学梳理故事大纲，确保主线明确、剧情逻辑严密清晰。'],
        ['人物角色管理', '立体化角色属性与关系卡片映射，避免人物设定冲突和关系链混乱。'],
        ['AI 精细节优化', '基于高阶语料库进行深层自审、润色、续写与情节补全。'],
      ],
      editorTitle: '第一卷 · 傲世长歌',
      editor: [
        '狂风卷着黄沙，直直扑向这座破落的边境古道。沈无双紧了紧身上的黑色披风，嘴角溢出一丝冷笑。',
        '“既然来了，何必跟逃呢？”他低声道，四周静得可怕，只有马蹄下的细沙被不时踏出流走。',
      ],
    },
    short: {
      pill: '短篇灵感成稿',
      title: '短篇写作',
      points: [
        ['灵感快速扩写', '把一句梗概拆成开场、冲突、反转与收束，快速形成完整短篇骨架。'],
        ['情绪节奏校准', '针对爽点、泪点、反转点给出节奏建议，避免短篇中段松散。'],
        ['多版本标题简介', '自动生成平台友好的标题、简介和推荐语，方便快速测试方向。'],
      ],
      editorTitle: '短篇 · 雨夜来信',
      editor: [
        '她拆开那封迟到十年的信，纸页边缘已经泛黄。窗外的雨忽然停了，像有人替她按下了世界的静音键。',
        '信里没有解释，只有一句话：如果你还记得海棠树下的约定，今晚十二点，请回头。',
      ],
    },
    script: {
      pill: '剧本分场推演',
      title: '剧本创作',
      points: [
        ['分场结构生成', '围绕人物目标拆出场景、冲突和转场，让剧本节奏更适合短视频表达。'],
        ['对白口语优化', '把说明性文字转成更自然的角色对白，并保留人物的语气差异。'],
        ['拍摄提示整理', '自动补充场景、动作和情绪提示，方便后续分镜与拍摄沟通。'],
      ],
      editorTitle: '短剧 · 第 8 场',
      editor: [
        '内景，旧书店，傍晚。女主推门而入，铃铛声响起。男主抬头，手里的旧照片滑落在桌面。',
        '女主压低声音：“你早就知道我会来？”男主没有回答，只把那张照片推到灯下。',
      ],
    },
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.featureTab;
      const content = tabContent[key];
      if (!content) return;

      tabs.forEach((item) => {
        item.classList.toggle('is-active', item === tab);
        item.setAttribute('aria-selected', item === tab ? 'true' : 'false');
      });

      if (pill) pill.textContent = content.pill;
      if (copyTitle) copyTitle.textContent = content.title;
      points?.forEach((item, index) => {
        const [label, body] = content.points[index];
        item.innerHTML = `<strong>${label}：</strong>${body}`;
      });
      if (editorTitle) editorTitle.textContent = content.editorTitle;
      editorParagraphs?.forEach((item, index) => {
        item.textContent = content.editor[index];
      });
    });
  });
});
