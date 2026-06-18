/* ==========================================================================
   萤火写作 · App Entry & Bootstrapper (ES Module)
   ========================================================================== */

import { initAuthAndSettings } from './auth.js';
import {
  initEditor,
  updateSidebarTree,
  refreshActiveContent,
  renderCharacters,
  renderWorldview,
  renderConflicts,
  renderEmotions,
  refreshApprovalHistory,
  updateChapterContent,
  updateSectionContent,
  showConceptView,
  restoreChapterView,
  scrollToBottom
} from './editor.js';
import * as apiClient from './services/api.js';
import { createEmptyProjectSettings, createEmptyTrends, emptyWorkbenchText } from './data/fallbackData.js';
import { hasLiveTrendData, loadTrends, refreshTrends } from './data/trendsStore.js';

const ENV = import.meta.env || {};
const ENABLE_MOCK_FALLBACK = String(ENV.VITE_ENABLE_MOCK_FALLBACK || '').toLowerCase() === 'true';

// ==========================================================================
// 1. Global State Management
// ==========================================================================

export const state = {
  theme: 'purewhite',      // 'light', 'purewhite', 'nightblue', 'eyecare'
  gender: 'female',    // 'female' or 'male'
  format: 'long',      // 'long', 'short', 'script'
  bookType: 'female_novel',
  writingStyle: 'modern_romance',
  stepIndex: 1,
  stateStack: [],
  redoStack: [],
  activeProjectId: null,
  activeProject: null,
  projectSettings: null,
  volumes: [],
  chapters: [],
  selectedRagNotes: [],
  currentChapterId: null,
  activeConversationId: null,
  currentUser: null,
  trends: {
    female: createEmptyTrends(),
    male: createEmptyTrends()
  }
};

// ==========================================================================
// 2. UI Helpers & View Route Controllers
// ==========================================================================

export function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = 'toast';
  
  const iconSpan = document.createElement('span');
  iconSpan.textContent = '🔔';
  toast.appendChild(iconSpan);
  
  const msgSpan = document.createElement('span');
  msgSpan.className = 'toast-message';
  msgSpan.textContent = message;
  toast.appendChild(msgSpan);
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 3000);
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function renderCleanChoiceCards(cards) {
  return cards.map((card, index) => `
    <div class="branch-choice-card" data-choice="${String.fromCharCode(65 + index)}">
      <div class="choice-letter">${String.fromCharCode(65 + index)}</div>
      <h4 class="choice-title">${card.title}</h4>
      <p class="choice-desc">${card.desc}</p>
      <div class="choice-effects">
        <span class="effect-header">可能影响:</span>
        <ul>${card.effects.map(effect => `<li>${effect}</li>`).join('')}</ul>
      </div>
    </div>
  `).join('');
}

function repairStudioCopy({ inspirationText = '', projectType = 'romance' } = {}) {
  const isScifi = projectType === 'scifi' || state.gender === 'male';
  const title = isScifi ? '废土拾荒：我的属性无限爆' : '她重生后，决定毁灭最爱她的人';
  const chapter = inspirationText
    ? '新章节 · 创作灵感导入'
    : (isScifi ? '卷一 · 废土重整 · 1.1 属性拾荒者' : '第2章 决意复仇 · 2.1 夜色中的对话');
  const focus = inspirationText
    ? `林晚决定开启全新篇章：${inspirationText}。在这场较量中，她的计划开始发芽。`
    : (isScifi
        ? '林凡在废墟中翻找旧文明遗物，突然看见一道白色光团，面板提示属性加成。'
        : '林晚在雨夜与顾沉再次相遇，她的眼神里藏着恨意，却仍无法掩饰那一丝动摇。');
  const cards = isScifi ? [
    { title: '吸收光团', desc: '林凡上前触碰光团，完成属性觉醒，同时暴露自己拥有异常能力的风险。', effects: ['能力觉醒 +15%', '危险指数 +10%'] },
    { title: '潜伏观察', desc: '林凡先躲在残墙后观察光团变化，确认是否存在辐射陷阱或猎手埋伏。', effects: ['稳健程度 +20%', '节奏速度 -10%'] },
    { title: '诱饵试探', desc: '他引来一只荒原生物靠近光团，用最小代价验证光团是否会触发危险。', effects: ['情报获取 +25%', '战斗风险 +30%'] }
  ] : [
    { title: '情感试探', desc: '林晚试图探底顾沉的态度，从他的反应里寻找复仇计划的突破口。', effects: ['关系张力 +20%', '情感动摇风险 +15%'] },
    { title: '直接施压', desc: '她借公司股权问题抛出试探，让顾沉和继妹同时陷入被动。', effects: ['冲突强度 +30%', '复仇推进 +35%'] },
    { title: '暂时退让', desc: '林晚选择隐藏真实意图，以退为进，等待更好的反击时机。', effects: ['计划隐蔽 +20%', '节奏放缓 -10%'] }
  ];

  setText('storyTitle', title);
  setText('focusChapterName', chapter);
  setText('focusTextContent', focus);
  setText('focusMoodBadge', isScifi ? '冷峻、探索' : '压抑、挣扎');
  setText('focusConflictBadge', isScifi ? '65%' : '72%');
  setText('outlineSourceTitle', chapter.split(' · ')[0]);
  setText('bodySourceTitle', chapter.split(' · ')[0]);

  const bodySidebarTitle = document.querySelector('.body-sidebar-title');
  if (bodySidebarTitle) bodySidebarTitle.textContent = '正文内容';
  document.querySelectorAll('.body-source-tab').forEach((tab) => {
    const tabName = tab.getAttribute('data-source-tab');
    tab.textContent = tabName === 'body' ? '正文原文' : '大纲原文';
  });

  const chatThread = document.getElementById('chatThread');
  if (chatThread) {
    const intro = inspirationText
      ? `基于您的核心灵感「${inspirationText}」，AI 已自动生成这一章的基础情节规划。`
      : '基于当前故事进展，我建议接下来的情节走向可以从以下三个方向发展。';
    chatThread.innerHTML = `
      <div class="chat-bubble agent-message">
        <div class="message-avatar agent" style="background: var(--primary); color: #ffffff; font-size: 0.72rem; font-weight: 900; display: flex; align-items: center; justify-content: center; border-radius: 6px; width: 32px; height: 32px; flex-shrink: 0;">AI</div>
        <div class="message-body">
          <p class="message-text">${intro}</p>
          <span class="message-time">刚刚</span>
          <div class="branch-choices-grid">${renderCleanChoiceCards(cards)}</div>
        </div>
      </div>
    `;
  }
}

export function switchView(viewId) {
  const views = document.querySelectorAll('.workspace-view');
  views.forEach(v => {
    v.classList.remove('active');
    if (v.id === viewId) {
      v.classList.add('active');
    }
  });
}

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
      return 'Story Studio New Project';
  }
}

export function toggleTheme(mode) {
  try {
    state.theme = mode;
    const body = document.body;

    // Remove all theme classes
    body.classList.remove('theme-light', 'theme-dark', 'theme-purewhite', 'theme-nightblue', 'theme-eyecare');
    // Add new theme class
    body.classList.add('theme-' + mode);

    // Update capsule slider position
    const themeSelectGroup = document.getElementById('themeSelectGroup');
    if (themeSelectGroup) {
      const buttons = themeSelectGroup.querySelectorAll('.theme-btn');
      buttons.forEach((b, i) => {
        b.classList.toggle('active', b.getAttribute('data-theme') === mode);
        if (b.getAttribute('data-theme') === mode) {
          const slider = themeSelectGroup.querySelector('.capsule-slider');
          if (slider) slider.style.transform = `translateX(${i * 67}px)`;
        }
      });
    }

    // Persist theme preference
    try { localStorage.setItem('story-studio-theme', mode); } catch (e) {}

    const themeNames = {
      light: '📄 纸张质感主题',
      purewhite: '✔ 纯白萤火主题',
      nightblue: '🌙 蓝黑夜间主题',
      eyecare: '👁 护眼绿色主题'
    };
    showToast('已切换至' + (themeNames[mode] || mode + '主题'));
  } catch (globalErr) {
    console.error("Error in toggleTheme:", globalErr);
  }
}

export function toggleGender(gender) {
  try {
    state.gender = gender;

    // Update capsule UI
    const genderToggleCapsule = document.getElementById('genderToggleCapsule');
    if (genderToggleCapsule) {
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

    // Toggle body classes for CSS gender styling
    const body = document.body;
    if (gender === 'female') {
      body.classList.add('gender-female');
      body.classList.remove('gender-male');
    } else {
      body.classList.add('gender-male');
      body.classList.remove('gender-female');
    }

    // Re-render homepage content based on gender
    renderHomepageCards(gender);
    renderTrendingList(gender);
    renderHomepageTags(gender);

    // Also update workspace content based on gender
    updateSidebarTree(gender === 'male' ? 'scifi' : 'romance');
    refreshActiveContent();
    renderCharacters();
    renderWorldview();
    renderConflicts();
    renderEmotions();
  } catch (globalErr) {
    console.error("Error in toggleGender:", globalErr);
  }
}

function checkThemeChange() {
  const storyGenreSelect = document.getElementById('storyGenreSelect');
  const storyAudienceSelect = document.getElementById('storyAudienceSelect');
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

export async function loadProjectData(projectId, gender = 'female') {
  try {
    if (state.activeProject) {
      state.bookType = state.activeProject.book_type || state.activeProject.genre || state.bookType || 'female_novel';
      state.writingStyle = state.activeProject.writing_style || state.writingStyle || 'modern_romance';
      state.format = state.activeProject.format || state.format || 'novel';
      state.gender = state.bookType === 'male_novel' ? 'male' : gender;
    }
    const settings = await apiClient.getSettings(projectId);
    state.projectSettings = settings || {
      ...createEmptyProjectSettings(),
      genre: gender === 'male' ? 'scifi_wasteland' : 'romance_revenge'
    };

    const volumes = await apiClient.getVolumes(projectId);
    state.volumes = Array.isArray(volumes) ? volumes : [];

    const chapters = await apiClient.getChapters(projectId);
    state.chapters = Array.isArray(chapters) ? chapters : [];
    
    // Set first chapter as current
    state.currentChapterId = state.chapters.length > 0 ? state.chapters[0].id : null;

    // Refresh display
    updateSidebarTree();
    refreshActiveContent();
    renderCharacters();
    renderWorldview();
    renderConflicts();
    renderEmotions();
    refreshApprovalHistory();
  } catch (err) {
    console.error("Failed to load project data:", err);
    showToast("❌ 数据同步失败，请检查网络与后台服务器！");
  }
}

export async function selectProjectByGenre(genre, title) {
  try {
    const projects = await apiClient.getProjects();
    let project = projects.find(p => p.title === title);
    if (!project) {
      project = await apiClient.createProject(title, 'guide');
    }
    state.activeProjectId = project.id;
    state.activeProject = project;
    state.activeConversationId = null;
    
    await loadProjectData(project.id, genre === 'scifi' ? 'male' : 'female');
  } catch (err) {
    console.error("Failed to select/switch project:", err);
  }
}

export function enterStudioMode(inspirationText = '', isDemoProject = false, projectType = 'romance') {
  const body = document.body;
  const cinematicLoader = document.getElementById('cinematicLoader');
  const morphLoaderText = document.getElementById('morphLoaderText');

  // 1. Exit homepage view with smooth animation (left sidebar stays visible)
  const homepageView = document.getElementById('viewHomepage');
  if (homepageView && homepageView.classList.contains('active')) {
    homepageView.classList.remove('active');
    homepageView.classList.add('exit');
  }

  // 2. Brief delay for exit animation, then show content-area loader
  setTimeout(async () => {
    if (homepageView) homepageView.classList.remove('exit');

    // 3. Show constrained loader (now inside .editor-scroll-view, sidebar stays visible)
    if (cinematicLoader) {
      cinematicLoader.classList.add('active');
      if (isDemoProject) {
        morphLoaderText.textContent = 'AI 正在载入历史手稿...';
      } else {
        morphLoaderText.textContent = 'AI 正在深度解析故事脑洞...';
      }
      morphLoaderText.textContent = '正在加载项目与章节...';
    }

    // 4. Async project database load
    try {
      if (isDemoProject) {
        if (projectType === 'scifi') {
          await selectProjectByGenre('scifi', '废土拾荒：我的属性无限爆');
        } else {
          await selectProjectByGenre('romance', '她重生后，决定毁灭最爱她的人');
        }
      } else if (inspirationText !== '') {
        const title = `灵感: ${inspirationText.slice(0, 10)}...`;
        await selectProjectByGenre(state.gender === 'male' ? 'scifi' : 'romance', title);
      } else {
        if (!state.activeProjectId) {
          throw new Error('No active project selected.');
        } else {
          await loadProjectData(state.activeProjectId, state.gender);
        }
      }
    } catch (err) {
      if (!ENABLE_MOCK_FALLBACK) {
        console.error('[mode=strict] Studio project load failed; mock fallback disabled.', err);
        if (cinematicLoader) cinematicLoader.classList.remove('active');
        if (homepageView) homepageView.classList.add('active');
        showToast('后端不可用或项目加载失败，请登录后重试。');
        return;
      }
      console.warn('[mode=mock] Studio project load failed, falling back to local mocks', err);
    }

    setTimeout(() => {
      // 4. Hide loader
      if (cinematicLoader) {
        cinematicLoader.classList.remove('active');
      }

      // 5. Set layout class on body
      body.classList.remove('layout-mode-home');
      body.classList.add('layout-mode-studio');
      body.classList.add('layout-mode-writing');
      body.classList.add('left-sidebar-collapsed');

      // 6. Activate Studio default Workspace View
      switchView('viewWorkspace');
      document.dispatchEvent(new CustomEvent('dashboard-context-refresh'));

      // 7. Active section 2.1 by default in Left Sidebar Tree
      document.querySelectorAll('.body-node').forEach(n => n.classList.remove('active'));
      const defaultNode = document.querySelector(`.body-node[data-section="${state.gender === 'male' ? '1.1' : '2.1'}"]`);
      if (defaultNode) defaultNode.classList.add('active');
      
      // If clicking a demo project card
      if (isDemoProject) {
        if (projectType === 'scifi') {
          // Switch to SciFi project content
          toggleGender('male');
          const storyGenreSelect = document.getElementById('storyGenreSelect');
          const storyAudienceSelect = document.getElementById('storyAudienceSelect');
          if (storyGenreSelect) storyGenreSelect.value = 'scifi_wasteland';
          if (storyAudienceSelect) storyAudienceSelect.value = 'male_16_30';
          document.getElementById('storyTitle').textContent = '废土拾荒：我的属性无限爆';
          
          document.getElementById('focusChapterName').textContent = '卷一 · 废土重整 · 1.1 属性拾荒者';
          document.getElementById('focusTextContent').textContent = '林凡在废墟中翻找过往文明遗物，突见一道白色光团，面板提示属性加成。';
          document.getElementById('focusMoodBadge').textContent = '冷峻·探索';
          document.getElementById('focusConflictBadge').textContent = '65%';
          
          // Rebuild initial chat for SciFi
          document.getElementById('chatThread').innerHTML = `
            <div class="chat-bubble agent-message">
              <div class="message-avatar agent" style="background: var(--primary); color: #ffffff; font-size: 0.72rem; font-weight: 900; display: flex; align-items: center; justify-content: center; border-radius: 6px; width: 32px; height: 32px; flex-shrink: 0;">AI</div>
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
                    <p class="choice-desc">怀疑是高辐射变异陷阱，林凡选择潜伏在一块钛合金板后进行观察。/p>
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
          `;
          import('./editor.js').then(mod => mod.bindChoiceCards());
        } else {
          // Switch back to default Romance
          toggleGender('female');
          const storyGenreSelect = document.getElementById('storyGenreSelect');
          const storyAudienceSelect = document.getElementById('storyAudienceSelect');
          if (storyGenreSelect) storyGenreSelect.value = 'romance_revenge';
          if (storyAudienceSelect) storyAudienceSelect.value = 'female_18_35';
          document.getElementById('storyTitle').textContent = '她重生后，决定毁灭最爱她的人';
          
          document.getElementById('focusChapterName').textContent = '第二章 · 决意复仇 · 2.1 夜色中的对话';
          document.getElementById('focusTextContent').textContent = '林晚在雨夜与顾沉再次相遇，眼神里藏着恨意，却仍有一丝动摇。';
          document.getElementById('focusMoodBadge').textContent = '压抑·挣扎';
          document.getElementById('focusConflictBadge').textContent = '72%';
          
          // Rebuild initial chat
          document.getElementById('chatThread').innerHTML = `
            <div class="chat-bubble agent-message">
              <div class="message-avatar agent" style="background: var(--primary); color: #ffffff; font-size: 0.72rem; font-weight: 900; display: flex; align-items: center; justify-content: center; border-radius: 6px; width: 32px; height: 32px; flex-shrink: 0;">AI</div>
              <div class="message-body">
                <p class="message-text">基于当前故事进展，我建议接下来的情节走向可以从以下三个方向发展，您更倾向于哪一个？</p>
                <span class="message-time">10:24</span>
                <div class="branch-choices-grid">
                  <div class="branch-choice-card" data-choice="A">
                    <div class="choice-letter">A</div>
                    <h4 class="choice-title">情感试探</h4>
                    <p class="choice-desc">林晚试图探底过去的态度，试图从他的反应中找到复仇的突破口。/p>
                    <div class="choice-effects">
                      <span class="effect-header">可能影响:</span>
                      <ul>
                        <li>关系张力 ↑/li>
                        <li>复仇计划推进 +20%</li>
                        <li>情感动摇风险 +15%</li>
                      </ul>
                    </div>
                  </div>
                  <div class="branch-choice-card" data-choice="B">
                    <div class="choice-letter">B</div>
                    <h4 class="choice-title">直接施压</h4>
                    <p class="choice-desc">林晚直接揭露过去的真相，给顾沉造成强烈的心理冲击。/p>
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
                        <li>后续爆发力 ↑/li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `;
          import('./editor.js').then(mod => mod.bindChoiceCards());
        }
      }
      
      // If entering through input box custom text
      if (inspirationText !== '') {
        // Build initial chat custom
        const generatedIntro = `基于您的核心灵感「${inspirationText}」，AI 已自动生成了这一章的基础情节走向规划。`;
        document.getElementById('focusChapterName').textContent = '新章节 · 创作灵感导入';
        document.getElementById('focusTextContent').textContent = `林晚决定开启全新篇章：${inspirationText}。在这场较量中，她的计划开始发芽。`;
        
        document.getElementById('chatThread').innerHTML = `
          <div class="chat-bubble agent-message">
            <div class="message-avatar agent" style="background: var(--primary); color: #ffffff; font-size: 0.72rem; font-weight: 900; display: flex; align-items: center; justify-content: center; border-radius: 6px; width: 32px; height: 32px; flex-shrink: 0;">AI</div>
            <div class="message-body">
              <p class="message-text">${generatedIntro}<br><br>为您推荐接下来的演绎支点卡片：/p>
              <span class="message-time">刚刚</span>
              <div class="branch-choices-grid">
                <div class="branch-choice-card" data-choice="A">
                  <div class="choice-letter">A</div>
                  <h4 class="choice-title">商战交锋</h4>
                  <p class="choice-desc">围绕这一举措直接展开集团会议室博弈，强硬压制反对元老。/p>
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
                  <p class="choice-desc">通过顾沉对你的偏执，使他在该指令上不得不签字放行。/p>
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
        `;
        import('./editor.js').then(mod => mod.bindChoiceCards());
      }
      
      showToast('已成功进入 Agent 智能创作协同空间。');
      repairStudioCopy({ inspirationText, projectType });
      import('./editor.js').then(mod => mod.bindChoiceCards());
      showToast('已进入 Agent 智能创作协同空间。');
      state.stateStack = []; // Clear stack for new session
      const btnUndo = document.getElementById('btnUndo');
      if (btnUndo) btnUndo.disabled = true;
      const btnRedo = document.getElementById('btnRedo');
      if (btnRedo) btnRedo.disabled = true;
    }, 1000);
  }, 220);
}

export function enterHomepageMode() {
  const body = document.body;
  body.classList.remove('layout-mode-studio');
  body.classList.remove('layout-mode-writing');
  body.classList.remove('body-sidebar-collapsed');
  body.classList.add('layout-mode-home');
  switchView('viewHomepage');
  showToast('已返回故事创作首页列表！');
}

// ==========================================================================
// 3. Homepage Sub-Renders (棣栭〉寰皬娓叉煋鍣?
// ==========================================================================

// Mappings from tag keywords to rich creative prompts
const tagPrompts = {};

async function loadHomepageTrends(gender) {
  try {
    state.trends[gender] = await loadTrends(gender);
  } catch (err) {
    console.warn(`Failed to fetch trends for ${gender}.`, err);
    state.trends[gender] = createEmptyTrends();
  }
}

async function refreshHomepageTrends(gender) {
  state.trends[gender] = await refreshTrends(gender);
}

async function refreshHomepageFromBackend(button) {
  animateRefreshButton(button);
  button.disabled = true;
  showToast('Refreshing trending data...');

  try {
    await refreshHomepageTrends(state.gender);
    renderTrendingList(state.gender);
    renderHomepageCards(state.gender);
    renderHomepageTags(state.gender);
    showToast('Trending data updated from backend');
  } catch (err) {
    console.warn('Failed to refresh homepage trends from backend.', err);
    showToast('Trend refresh failed. Current recommendations are kept.');
  } finally {
    button.disabled = false;
  }
}

function renderEmptyState(container, text = emptyWorkbenchText.noTrends) {
  container.innerHTML = '';
  const empty = document.createElement('div');
  empty.style.cssText = `
    color: var(--text-muted);
    font-size: 0.76rem;
    line-height: 1.5;
    padding: 12px;
    border: 1px dashed var(--border-color);
    border-radius: 8px;
    background: var(--bg-card);
  `;
  empty.textContent = text;
  container.appendChild(empty);
}

const renderHomepageTags = (gender) => {
  const tagsList = document.getElementById('tagsList');
  if (!tagsList) return;
  const trendsTags = state.trends[gender]?.hot_tags;
  if (!hasLiveTrendData(state.trends[gender], 'hot_tags')) {
    renderEmptyState(tagsList);
    return;
  }

  const shuffled = [...trendsTags].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 6);
  
  tagsList.innerHTML = '';
  selected.forEach(tag => {
    const cleanTag = tag.replace('#', '').trim();
    const btn = document.createElement('button');
    btn.className = 'tag-item';
    btn.textContent = `# ${cleanTag}`;
    
    btn.addEventListener('click', () => {
      const promptText = tagPrompts[cleanTag] || `写一个关于${cleanTag}的故事，要求剧情精彩、节奏紧凑。`;
      fillHomepageInput(promptText);
    });
    
    tagsList.appendChild(btn);
  });
};

const renderHomepageCards = (gender) => {
  const recGrid = document.getElementById('recGrid');
  if (!recGrid) return;
  const trendsRecs = state.trends[gender]?.inspirations;
  if (!hasLiveTrendData(state.trends[gender], 'inspirations')) {
    renderEmptyState(recGrid);
    return;
  }

  const list = trendsRecs;
  
  recGrid.innerHTML = '';
  list.forEach(item => {
    const card = document.createElement('div');
    card.className = `rec-card ${item.colorClass}`;
    card.style.cssText = `
      border-radius: 12px;
      padding: 12px;
      cursor: pointer;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      height: 165px;
      border: 1px solid var(--border-color);
      transition: var(--transition-bounce);
      overflow: hidden;
      gap: 6px;
    `;
    
    card.style.background = gender === 'female' ? 'var(--rec-card-bg-female)' : 'var(--rec-card-bg-male)';

    card.innerHTML = `
      <h5 class="rec-card-title" style="font-size: 0.76rem; font-weight: 700; color: var(--text-main); line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; margin: 0;">${item.title}</h5>
      <p class="rec-card-desc" style="font-size: 0.68rem; color: var(--text-muted); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; margin: 0; flex-grow: 1;">${item.desc || ''}</p>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top: auto; padding-top: 4px; border-top: 1.5px dashed var(--border-color);">
        <span style="font-size: 0.62rem; color: var(--accent); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100px;">${item.meta}</span>
        <span style="font-size: 0.62rem; color: var(--text-muted); white-space: nowrap;">${item.popularity}</span>
      </div>
    `;
    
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

const renderTrendingList = (gender) => {
  const trendingList = document.getElementById('trendingList');
  if (!trendingList) return;
  const trendsBooks = state.trends[gender]?.hot_books;
  if (!hasLiveTrendData(state.trends[gender], 'hot_books')) {
    renderEmptyState(trendingList);
    return;
  }

  const list = trendsBooks;
  
  trendingList.innerHTML = '';
  list.forEach(item => {
    const isTopThree = item.rank <= 3;
    
    // Choose red/orange/yellow gradients for top 3 rankings
    let rankBg = 'transparent';
    if (isTopThree) {
      if (item.rank === 1) {
        rankBg = 'linear-gradient(135deg, #ef4444, #f97316)'; // Red-Orange
      } else if (item.rank === 2) {
        rankBg = 'linear-gradient(135deg, #f97316, #f59e0b)'; // Orange-Gold
      } else if (item.rank === 3) {
        rankBg = 'linear-gradient(135deg, #eab308, #fbbf24)'; // Gold-Yellow
      }
    }

    // Dynamic trend arrow indicators
    let trendIcon = '';
    if (item.trend === 'up') {
      trendIcon = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="3" style="display: inline-block; vertical-align: middle;"><polyline points="18 15 12 9 6 15"/></svg>`;
    } else if (item.trend === 'down') {
      trendIcon = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="3" style="display: inline-block; vertical-align: middle;"><polyline points="6 9 12 15 18 9"/></svg>`;
    } else {
      trendIcon = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="3" style="display: inline-block; vertical-align: middle;"><line x1="5" y1="12" x2="19" y2="12"/></svg>`;
    }

    const itemDiv = document.createElement('div');
    itemDiv.className = `trending-item ${isTopThree ? 'top-three' : ''}`;
    itemDiv.style.cssText = `
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 10px;
      background-color: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      cursor: pointer;
      transition: var(--transition-bounce);
    `;
    
    itemDiv.innerHTML = `
      <div class="trending-rank rank-${item.rank}" style="font-size: 0.82rem; font-weight: 900; color: ${isTopThree ? '#fff' : 'var(--text-muted)'}; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: ${rankBg}; flex-shrink: 0; box-shadow: ${isTopThree ? '0 2px 6px rgba(249, 115, 22, 0.15)' : 'none'};">${item.rank}</div>
      <div style="flex-grow: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0;">
        <div class="trending-item-title" style="font-size: 0.78rem; font-weight: 600; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.title}</div>
        <div style="font-size: 0.65rem; color: var(--text-muted); display:flex; align-items:center; gap:6px;">
          <span>${item.pop}</span>
          ${trendIcon}
          <span style="color: var(--accent); font-weight: 700;">${item.badge || ''}</span>
        </div>
      </div>
    `;
    
    itemDiv.addEventListener('mouseenter', () => {
      itemDiv.style.transform = 'translateX(2px)';
      itemDiv.style.borderColor = isTopThree ? '#f97316' : 'var(--primary)';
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
  const inspirationInput = document.getElementById('inspirationInput');
  if (!inspirationInput) return;
  inspirationInput.value = text;
  inspirationInput.focus();
  showToast('已自动填入灵感。');
};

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

// ==========================================================================
// 4. Document Bootstrapper Loader (椤甸潰DOM鍒濆鍖栫粦瀹?
// ==========================================================================

function initApp() {
  if (window.__storyStudioInitialized) return;
  window.__storyStudioInitialized = true;
  const body = document.body;
  const inspirationInput = document.getElementById('inspirationInput');
  const btnSendInspiration = document.getElementById('btnSendInspiration');
  
  const btnRefreshTags = document.getElementById('btnRefreshTags');
  const btnRefreshRecs = document.getElementById('btnRefreshRecs');
  const btnRefreshTrending = document.getElementById('btnRefreshTrending');
  const genderToggleCapsule = document.getElementById('genderToggleCapsule');
  
  const btnToggleLeft = document.getElementById('btnToggleLeft');
  const btnToggleRight = document.getElementById('btnToggleRight');
  const sidebarLeft = document.querySelector('.sidebar-left');
  const sidebarRight = document.querySelector('.sidebar-right');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const navItems = document.querySelectorAll('.nav-item-btn');
  
  const sidebarToggle = document.getElementById('sidebarToggle');
  const bodySidebarToggle = document.getElementById('bodySidebarToggle');
  const bodySidebarCollapsedTrigger = document.getElementById('bodySidebarCollapsedTrigger');
  const leftSidebarCollapsedTrigger = document.getElementById('leftSidebarCollapsedTrigger');
  
  const btnGoHome = document.getElementById('btnGoHome');
  const storyGenreSelect = document.getElementById('storyGenreSelect');
  const storyAudienceSelect = document.getElementById('storyAudienceSelect');

  const helpers = {
    showToast,
    switchView,
    getGender: () => state.gender,
    setGender: (g) => { state.gender = g; }
  };

  // 1. Theme and Gender initialization
  const savedTheme = (function() { try { return localStorage.getItem('story-studio-theme'); } catch(e) { return null; } })() || 'purewhite';
  toggleTheme(savedTheme);
  toggleGender('female');

  // 2. Setup standard subsystems
  const loadOrCreateDefaultProject = async () => {
    try {
      await Promise.all([
        loadHomepageTrends('female'),
        loadHomepageTrends('male')
      ]);
      renderHomepageCards(state.gender);
      renderTrendingList(state.gender);
      renderHomepageTags(state.gender);
    } catch (err) {
      console.warn('Failed to load homepage trends on startup.', err);
    }

    try {
      const projects = await apiClient.getProjects();
      if (projects.length > 0) {
        state.activeProjectId = projects[0].id;
        state.activeProject = projects[0];
        await loadProjectData(projects[0].id, state.gender);
        return;
      }
    } catch (error) {
      console.warn('Project bootstrap skipped; dashboard will show an empty or error state.', error);
    }
    state.activeProjectId = null;
    state.activeProject = null;
    state.projectSettings = null;
    state.chapters = [];
    state.currentChapterId = null;
  };

  const authController = initAuthAndSettings(showToast, {
    onLoginSuccess: async (user) => {
      state.currentUser = user;
      await loadOrCreateDefaultProject();
    }
  });
  initEditor(state, helpers);

  // 3. Restore existing auth session
  apiClient.initAuth().then(async (user) => {
    if (!user) {
      authController.setAuthUser(null);
      showToast('请先登录后再开始创作');
    } else {
      state.currentUser = user;
      authController.setAuthUser(user);
      showToast(`欢迎回来，${user.nickname || user.email}`);
    }
    await loadOrCreateDefaultProject();
  }).catch(async (err) => {
    console.warn("FastAPI offline or connection failed. Falling back to offline client mode.", err);
    showToast('后端连接异常，已自动切换为离线/演示模式');
    authController.setAuthUser(null);
    await loadOrCreateDefaultProject();
  });

  // 3. Bind sidebar settings tabs
  navItems.forEach(item => {
    item.addEventListener('click', () => {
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
        showToast('👥 角色设定面板已载入！');
      } else if (route === 'worldview') {
        switchView('viewWorldview');
        renderWorldview();
        showToast('已加载世界观设定面板。');
      } else if (route === 'conflicts') {
        switchView('viewConflicts');
        renderConflicts();
        showToast('鈿?宸茶浇鍏ユ晠浜嬪啿绐佹洸绾垮強浜嬩欢琛紒');
      } else if (route === 'emotions') {
        switchView('viewEmotions');
        renderEmotions();
        showToast('已加载角色情绪与张力指标。');
      } else {
        showToast(`设定项【${item.textContent.trim()}】暂未接入编辑。`);
      }
      
      if (window.innerWidth <= 1024) {
        sidebarLeft.classList.remove('active');
        const sidebarOutline = document.getElementById('sidebarOutline');
        if (sidebarOutline) sidebarOutline.classList.remove('active');
        sidebarBackdrop.classList.remove('active');
      }
    });
  });

  // 4. Bind sidebar tree branches collapse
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

  // 5. Bind sidebar outline tree leaf click
  const treeLeaves = document.querySelectorAll('.tree-node.leaf');
  treeLeaves.forEach(leaf => {
    leaf.addEventListener('click', () => {
      navItems.forEach(i => i.classList.remove('active'));
      document.querySelectorAll('.body-node').forEach(n => n.classList.remove('active'));
      treeLeaves.forEach(l => l.classList.remove('active'));
      
      leaf.classList.add('active');
      
      const chapterNum = leaf.getAttribute('data-chapter');
      const title = leaf.querySelector('.tree-node-title').textContent;
      
      import('./editor.js').then(mod => {
        mod.updateChapterContent(chapterNum, title);
        mod.restoreChapterView();
      });
      
      showToast(`📖 已切换至大纲章节：${title}`);
      
      if (window.innerWidth <= 1024) {
        sidebarLeft.classList.remove('active');
        const sidebarOutline = document.getElementById('sidebarOutline');
        if (sidebarOutline) sidebarOutline.classList.remove('active');
        sidebarBackdrop.classList.remove('active');
      }
    });
  });

  // 6. Bind body sections click in outline sidebar
  const bodyNodes = document.querySelectorAll('.body-node');
  bodyNodes.forEach(node => {
    node.addEventListener('click', (e) => {
      e.preventDefault();
      navItems.forEach(i => i.classList.remove('active'));
      treeLeaves.forEach(l => l.classList.remove('active'));
      bodyNodes.forEach(n => n.classList.remove('active'));
      
      node.classList.add('active');
      
      const sectionNum = node.getAttribute('data-section');
      const title = node.textContent;
      
      import('./editor.js').then(mod => {
        mod.updateSectionContent(sectionNum, title);
        mod.restoreChapterView();
      });
      
      showToast(`📄 已载入正文小节：${title}`);
      
      if (window.innerWidth <= 1024) {
        sidebarLeft.classList.remove('active');
        const sidebarOutline = document.getElementById('sidebarOutline');
        if (sidebarOutline) sidebarOutline.classList.remove('active');
        sidebarBackdrop.classList.remove('active');
      }
    });
  });

  // 7. Bind mobile drawer slide outs
  if (btnToggleLeft) {
    btnToggleLeft.addEventListener('click', () => {
      if (document.body.classList.contains('layout-mode-studio')) {
        const sidebarOutline = document.getElementById('sidebarOutline');
        if (sidebarOutline) sidebarOutline.classList.add('active');
      } else {
        sidebarLeft.classList.add('active');
      }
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
      const sidebarOutline = document.getElementById('sidebarOutline');
      if (sidebarOutline) sidebarOutline.classList.remove('active');
      sidebarRight.classList.remove('active');
      sidebarBackdrop.classList.remove('active');
    });
  }

  // 8. Bind sidebar toggles inside writing workspace
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      body.classList.toggle('left-sidebar-collapsed');
    });
  }

  if (leftSidebarCollapsedTrigger) {
    leftSidebarCollapsedTrigger.addEventListener('click', () => {
      body.classList.remove('left-sidebar-collapsed');
    });
  }
  
  const toggleBodySidebar = () => {
    body.classList.toggle('body-sidebar-collapsed');
  };
  
  if (bodySidebarToggle) {
    bodySidebarToggle.addEventListener('click', toggleBodySidebar);
  }
  
  if (bodySidebarCollapsedTrigger) {
    bodySidebarCollapsedTrigger.addEventListener('click', toggleBodySidebar);
  }

  // Bind Story Title inline editable behavior
  const storyTitleEl = document.getElementById('storyTitle');
  if (storyTitleEl) {
    storyTitleEl.addEventListener('blur', () => {
      const newTitle = storyTitleEl.textContent.trim();
      if (newTitle) {
        showToast(`📄 书名已更新为：${newTitle}`);
        // Optionally update mock database state
        state.activeProjectName = newTitle;
      }
    });
    storyTitleEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        storyTitleEl.blur();
      }
    });
  }

  // 9. Bind Homepage dialogue input box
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

  // 10. Bind homepage refreshes
  if (btnRefreshTags) {
    btnRefreshTags.addEventListener("click", function() { return refreshHomepageFromBackend(btnRefreshTags); });
  }

  if (btnRefreshRecs) {
    btnRefreshRecs.addEventListener("click", function() { return refreshHomepageFromBackend(btnRefreshRecs); });
  }

  if (btnRefreshTrending) {
    btnRefreshTrending.addEventListener('click', () => refreshHomepageFromBackend(btnRefreshTrending));
  }

  // 11. Bind project cards click in left sidebar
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

  // 12. Square notice carousel scrolling logic
  const carouselTrack = document.querySelector('.square-carousel .carousel-track');
  const carouselDots = document.querySelectorAll('.square-carousel .indicator-dot');
  if (carouselTrack && carouselDots.length > 0) {
    let carouselIdx = 0;
    setInterval(() => {
      carouselIdx = (carouselIdx + 1) % 3;
      carouselTrack.style.transform = `translateX(-${carouselIdx * 33.333}%)`;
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

  // 13. Bind format switcher on homepage
  const formatSelectGroup = document.getElementById('formatSelectGroup');
  if (formatSelectGroup) {
    formatSelectGroup.querySelectorAll('.format-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        formatSelectGroup.querySelectorAll('.format-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const format = btn.getAttribute('data-format');
        state.format = format;
        
        let placeholder = '输入一句灵感，AI 帮你开启故事世界...';
        if (format === 'short') {
          placeholder = '输入故事脑洞大纲，AI 帮你开启精悍短篇小说世界...';
        } else if (format === 'script') {
          placeholder = '输入一句话冲突与人设，AI 帮你开启高爽度打脸短剧剧本...';
        }
        inspirationInput.placeholder = placeholder;
        showToast(`📝 创作格式变更为：${btn.textContent}`);
      });
    });
  }

  // 14. Bind gender switch capsule on homepage
  if (genderToggleCapsule) {
    genderToggleCapsule.addEventListener('click', (e) => {
      const btn = e.target.closest('.gender-btn');
      if (!btn || btn.classList.contains('active')) return;
      const gender = btn.getAttribute('data-gender');
      toggleGender(gender);
    });
  }

  // 14b. Bind theme switch capsule in workspace settings
  const themeSelectGroup = document.getElementById('themeSelectGroup');
  if (themeSelectGroup) {
    themeSelectGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.theme-btn');
      if (!btn || btn.classList.contains('active')) return;
      const mode = btn.getAttribute('data-theme');
      toggleTheme(mode);
    });
  }

  // 15. Bind Go Home button inside workspace toolbar
  if (btnGoHome) {
    btnGoHome.addEventListener('click', () => {
      enterHomepageMode();
    });
  }

  // 16. Bind genre selections modal checks
  if (storyGenreSelect) storyGenreSelect.addEventListener('change', checkThemeChange);
  if (storyAudienceSelect) storyAudienceSelect.addEventListener('change', checkThemeChange);

  // 17. Bind left navigation menu
  const sidebarNavItems = document.querySelectorAll('.nav-menu-item');
  sidebarNavItems.forEach(item => {
    item.addEventListener('click', () => {
      sidebarNavItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const route = item.getAttribute('data-route');
      showToast(`导航跳转至：${item.querySelector('.nav-text').textContent}`);
    });
  });

  // 18. Bind right reader tabs switcher
  const sourceTabBtns = document.querySelectorAll('.body-source-tab');
  sourceTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sourceTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const tabName = btn.getAttribute('data-source-tab');
      const paneOutline = document.getElementById('paneOutlineSource');
      const paneBody = document.getElementById('paneBodySource');
      
      if (paneOutline && paneBody) {
        paneOutline.classList.toggle('active', tabName === 'outline');
        paneOutline.style.display = (tabName === 'outline') ? 'flex' : 'none';
        paneBody.classList.toggle('active', tabName === 'body');
        paneBody.style.display = (tabName === 'body') ? 'flex' : 'none';
      }
    });
  });

  console.log("萤火写作 workbench successfully bootstrapped under ES Modules.");
}

// 双轨机制安全初始化
if (window.StoryStudio && window.StoryStudio.layoutReady) {
  initApp();
} else {
  document.addEventListener('studio-layout-ready', initApp);
  document.addEventListener('DOMContentLoaded', () => {
    if (window.StoryStudio && window.StoryStudio.layoutReady) {
      initApp();
    }
  });
}


