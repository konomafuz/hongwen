/* ==========================================================================
   萤火写作 · Editor & AI Co-Writing Service (ES Module)
   ========================================================================== */

import * as apiClient from './services/api.js';
import { emptyWorkbenchText } from './data/fallbackData.js';
import {
  buildEmptyChapterView,
  getChapterByNumber,
  getCurrentChapter,
  getSectionText,
  getWorkbenchViewModel
} from './data/workbenchAdapter.js';
import { dashboardState, getActiveBookType, getActiveWritingStyle } from './dashboard-store.js';

const ENV = import.meta.env || {};
const ENABLE_MOCK_FALLBACK = String(ENV.VITE_ENABLE_MOCK_FALLBACK || '').toLowerCase() === 'true';

let state = null;
let helpers = null;

function extractSection(content, sectionNum) {
  if (!content) return '';
  const regex = new RegExp(`###\\s*${sectionNum}[\\s\\S]*?(?=\\n###\\s*\\d+\\.\\d+|$)`, 'i');
  const match = content.match(regex);
  return match ? match[0].trim() : '';
}

function replaceSection(fullContent, sectionNum, newSectionContent) {
  if (!fullContent) fullContent = '';
  const regex = new RegExp(`(###\\s*${sectionNum}[\\s\\S]*?)(?=\\n###\\s*\\d+\\.\\d+|$)`, 'i');
  if (fullContent.match(regex)) {
    return fullContent.replace(regex, newSectionContent);
  } else {
    return fullContent ? (fullContent + '\n\n' + newSectionContent) : newSectionContent;
  }
}

function sortedVolumes() {
  return [...(state?.volumes || [])].sort((a, b) => {
    const an = Number(a.volume_number) || 0;
    const bn = Number(b.volume_number) || 0;
    return an - bn;
  });
}

function renderEmpty(container, text) {
  if (!container) return;
  container.innerHTML = `
    <div style="font-size:0.78rem; line-height:1.6; color:var(--text-muted); padding:12px; border:1px dashed var(--border-color); border-radius:12px; background:var(--card-bg-alt);">
      ${text}
    </div>
  `;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sortedChapters() {
  return [...(state?.chapters || [])].sort((a, b) => {
    const an = Number(a.chapter_number) || 0;
    const bn = Number(b.chapter_number) || 0;
    return an - bn;
  });
}

function chapterLabel(chapter, index = 0) {
  const num = Number(chapter?.chapter_number) || index + 1;
  return `第 ${num} 章 ${chapter?.title || '未命名章节'}`;
}

function setIfExists(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function buildSectionsFromContent(chapter) {
  const content = String(chapter?.content || '');
  const matches = [...content.matchAll(/^###\s*(\d+(?:\.\d+)?)\s*([^\n]*)/gm)];
  if (matches.length > 0) {
    return matches.slice(0, 8).map((match, index) => ({
      section: match[1],
      title: match[2]?.trim() || `小节 ${index + 1}`
    }));
  }
  const chapterNum = Number(chapter?.chapter_number) || 1;
  return [
    { section: `${chapterNum}.1`, title: '正文片段' }
  ];
}

export function renderReaderParagraphs(container, text) {
  if (!container) return;
  if (!text) {
    container.innerHTML = '';
    return;
  }
  const paragraphs = text.split(/\n+/);
  container.innerHTML = paragraphs
    .map(p => {
      const trimmed = p.trim();
      if (!trimmed) return '';
      const isFallbackText = trimmed.includes('尚未生成') || trimmed.includes('暂无内容') || trimmed.includes('暂无大纲') || trimmed.includes('大纲尚未生成') || trimmed.includes('正文尚无内容');
      const extraClass = isFallbackText ? ' fallback-text' : '';
      return `<p class="reader-paragraph${extraClass}">${trimmed}</p>`;
    })
    .filter(Boolean)
    .join('');
}

// ==========================================================================
// 1. Render Utilities for Left Settings View (澶х翰璁惧畾瑙嗗浘娓叉煋)
// ==========================================================================

export function renderCharacters() {
  const grid = document.getElementById('charactersGrid');
  if (!grid) return;
  grid.innerHTML = '';
  
  const list = getWorkbenchViewModel(state).characters;
  if (!list.length) {
    renderEmpty(grid, emptyWorkbenchText.noCharacters);
    return;
  }
  
  list.forEach(c => {
    const card = document.createElement('div');
    card.className = 'character-card';
    card.style.cssText = `
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: var(--transition-bounce);
    `;
    card.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        <div style="width:40px; height:40px; border-radius:50%; background:var(--hover-bg-medium); display:flex; align-items:center; justify-content:center; font-size:1.4rem;">${c.avatar}</div>
        <div style="display:flex; flex-direction:column;">
          <span style="font-size:0.88rem; font-weight:800; color:var(--text-main);">${c.name}</span>
          <span style="font-size:0.7rem; color:var(--accent); font-weight:600;">${c.role}</span>
        </div>
      </div>
      <p style="font-size:0.78rem; line-height:1.5; color:var(--text-muted);">${c.desc}</p>
      <div style="font-size:0.7rem; font-weight:700; color:var(--primary); background:var(--badge-bg); padding:4px 8px; border-radius:6px; align-self:flex-start;">${c.status}</div>
    `;
    grid.appendChild(card);
  });
}

export function renderWorldview() {
  const factionsContainer = document.getElementById('viewFactionsContainer');
  const rulesContainer = document.getElementById('viewRulesContainer');
  
  const data = getWorkbenchViewModel(state).worldview;
  
  if (factionsContainer) {
    factionsContainer.innerHTML = '';
    if (!data.factions.length) {
      renderEmpty(factionsContainer, emptyWorkbenchText.noWorldview);
    }
    data.factions.forEach(f => {
      const item = document.createElement('div');
      item.style.cssText = `
        padding: 12px;
        background: var(--card-bg-alt);
        border: 1px dashed var(--border-color);
        border-radius: 12px;
        margin-bottom: 8px;
      `;
      item.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <strong style="font-size:0.82rem; color:var(--text-main);">${f.name}</strong>
          <span style="font-size:0.7rem; color:var(--primary); font-weight:700;">${f.role}</span>
        </div>
        <p style="font-size:0.75rem; color:var(--text-muted); line-height:1.4;">${f.desc}</p>
      `;
      factionsContainer.appendChild(item);
    });
  }
  
  if (rulesContainer) {
    rulesContainer.innerHTML = '';
    if (!data.rules.length) {
      renderEmpty(rulesContainer, emptyWorkbenchText.noWorldview);
    }
    data.rules.forEach(r => {
      const li = document.createElement('li');
      li.style.cssText = `
        font-size: 0.78rem;
        color: var(--text-muted);
        line-height: 1.5;
        margin-bottom: 8px;
        list-style: none;
        position: relative;
        padding-left: 14px;
      `;
      li.innerHTML = `<span style="position:absolute; left:0; color:var(--accent);">鈥?/span> ${r}`;
      rulesContainer.appendChild(li);
    });
  }
}

export function renderConflicts() {
  const container = document.getElementById('conflictsContainer');
  if (!container) return;
  container.innerHTML = '';
  
  const list = getWorkbenchViewModel(state).conflicts;
  if (!list.length) {
    renderEmpty(container, emptyWorkbenchText.noConflicts);
    return;
  }
  
  list.forEach(c => {
    const item = document.createElement('div');
    item.style.cssText = `
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 16px;
      margin-bottom: 12px;
    `;
    const isActive = (c.status || '').includes('进') || (c.status || '').includes('杩');
    item.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <h4 style="font-size:0.88rem; font-weight:800; color:var(--text-main);">${c.title}</h4>
        <span style="font-size:0.68rem; padding:2px 8px; border-radius:10px; background:${isActive ? 'rgba(16,185,129,0.1)' : 'rgba(107,114,128,0.1)'}; color:${isActive ? '#10b981' : '#6b7280'}; font-weight:700;">${c.status}</span>
      </div>
      <p style="font-size:0.78rem; line-height:1.5; color:var(--text-muted); margin-bottom:10px;">${c.desc}</p>
      <div style="display:flex; align-items:center; gap:8px;">
        <span style="font-size:0.7rem; color:var(--text-muted); font-weight:600;">冲突强度:</span>
        <div style="width:100px; height:6px; background:var(--border-color); border-radius:3px; overflow:hidden; flex-grow:0;">
          <div style="width:${c.intensity}%; height:100%; background:var(--grad-primary);"></div>
        </div>
        <span style="font-size:0.7rem; font-weight:700; color:var(--accent);">${c.intensity}%</span>
      </div>
    `;
    container.appendChild(item);
  });
}

export function renderEmotions() {
  const container = document.getElementById('emotionsContainer');
  if (!container) return;
  container.innerHTML = '';
  
  const list = getWorkbenchViewModel(state).emotions;
  if (!list.length) {
    renderEmpty(container, emptyWorkbenchText.noEmotions);
    return;
  }
  
  list.forEach(e => {
    const item = document.createElement('div');
    item.style.cssText = `
      margin-bottom: 16px;
    `;
    item.innerHTML = `
      <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700; margin-bottom:6px; color:var(--text-main);">
        <span>${e.name}</span>
        <span style="color:var(--primary);">${e.value}%</span>
      </div>
      <div style="width:100%; height:8px; background:var(--border-color); border-radius:4px; overflow:hidden;">
        <div style="width:${e.value}%; height:100%; background:var(--grad-active); border-radius:4px;"></div>
      </div>
    `;
    container.appendChild(item);
  });
}

// ==========================================================================
// 2. Sidebar Tree Label Dynamic Update (澶х翰鐩綍鍒囨崲鑱斿姩)
// ==========================================================================

function legacyUpdateSidebarTree(projectType) {
  const isSciFi = (projectType === 'scifi');
  
  // Select outline branch headers
  const branchHeaders = document.querySelectorAll('.outline-tree .tree-node.branch > .tree-node-header .tree-node-title');
  if (branchHeaders.length >= 2) {
    branchHeaders[0].textContent = isSciFi ? '卷一 · 废土生存' : '卷一 · 重生之始';
    branchHeaders[1].textContent = isSciFi ? '卷二 · 深入禁区' : '卷二 · 迷雾之中';
  }

  // Select outline leaf nodes
  const leafNodes = document.querySelectorAll('.outline-tree .tree-node.leaf .tree-node-title');
  const scifiChapterTitles = [
    '第1章 属性觉醒',
    '第2章 废土猎杀',
    '第3章 聚居地风云',
    '第4章 遗迹探秘',
    '第5章 机械狂潮'
  ];
  const romanceChapterTitles = [
    '第1章 两夜重生',
    '第2章 决意复仇',
    '第3章 暗流涌动',
    '第4章 初见端倪',
    '第5章 试探与反击'
  ];
  
  leafNodes.forEach((node, idx) => {
    if (isSciFi) {
      if (scifiChapterTitles[idx]) node.textContent = scifiChapterTitles[idx];
    } else {
      if (romanceChapterTitles[idx]) node.textContent = romanceChapterTitles[idx];
    }
  });

  // Select body item header
  const bodyHeader = document.querySelector('.body-list .body-item-header span');
  if (bodyHeader) {
    bodyHeader.textContent = isSciFi ? '第1章 属性觉醒' : '第2章 决意复仇';
  }

  // Select body nodes
  const bodyNodes = document.querySelectorAll('.body-list .body-node');
  const scifiSectionTitles = [
    '1.1 属性觉醒者',
    '1.2 基因锁开启',
    '1.3 蚁蜥肉汤的滋味'
  ];
  const romanceSectionTitles = [
    '2.1 夜色中的对话',
    '2.2 决定的代价',
    '2.3 计划的第一步'
  ];

  bodyNodes.forEach((node, idx) => {
    if (isSciFi) {
      if (scifiSectionTitles[idx]) {
        node.textContent = scifiSectionTitles[idx];
        node.setAttribute('data-section', `1.${idx+1}`);
      }
    } else {
      if (romanceSectionTitles[idx]) {
        node.textContent = romanceSectionTitles[idx];
        node.setAttribute('data-section', `2.${idx+1}`);
      }
    }
  });
}

// 鍒锋柊闃呰瑙嗗浘鍘熸枃鍐呭
export function updateSidebarTree() {
  const outline = document.querySelector('.outline-tree');
  if (!outline) return;

  const chapters = sortedChapters();
  if (!chapters.length) {
    outline.innerHTML = `
      <div class="yh-empty-state" style="padding:12px;">
        <strong>还没有章节</strong>
        <p>创建章节或运行大纲工作流后，章节会显示在这里。</p>
      </div>
    `;
    return;
  }

  if (!state.currentChapterId) {
    state.currentChapterId = chapters[0].id;
  }

  outline.innerHTML = `
    <div class="tree-node branch open" role="treeitem" aria-expanded="true">
      <button class="tree-node-header" type="button" aria-label="展开或收起章节列表">
        <svg class="tree-arrow" aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
        <span class="tree-node-title">当前项目章节</span>
      </button>
      <div class="tree-children" role="group">
        ${chapters.map((chapter, index) => `
          <button class="tree-node leaf${chapter.id === state.currentChapterId ? ' active' : ''}" data-chapter-id="${escapeHtml(chapter.id)}" data-chapter="${escapeHtml(chapter.chapter_number || index + 1)}" role="treeitem" aria-selected="${chapter.id === state.currentChapterId ? 'true' : 'false'}">
            <span class="leaf-dot" aria-hidden="true">${chapter.content ? '✓' : '•'}</span>
            <span class="tree-node-title">${escapeHtml(chapterLabel(chapter, index))}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  outline.querySelector('.tree-node-header')?.addEventListener('click', (event) => {
    event.stopPropagation();
    outline.querySelector('.tree-node.branch')?.classList.toggle('open');
  });

  outline.querySelectorAll('.tree-node.leaf').forEach((leaf) => {
    leaf.addEventListener('click', () => {
      outline.querySelectorAll('.tree-node.leaf').forEach((node) => {
        node.classList.remove('active');
        node.setAttribute('aria-selected', 'false');
      });
      document.querySelectorAll('.body-node').forEach(node => node.classList.remove('active'));
      document.querySelectorAll('.nav-item-btn').forEach(node => node.classList.remove('active'));
      leaf.classList.add('active');
      leaf.setAttribute('aria-selected', 'true');

      const chapter = chapters.find(item => String(item.id) === leaf.getAttribute('data-chapter-id'));
      if (chapter) {
        state.currentChapterId = chapter.id;
        updateChapterContent(chapter.chapter_number, chapterLabel(chapter));
        restoreChapterView();
        document.dispatchEvent(new CustomEvent('dashboard-context-refresh'));
      }
    });
  });
}

export function refreshActiveContent() {
  const activeLeaf = document.querySelector('.outline-tree .tree-node.leaf.active');
  const activeBody = document.querySelector('.body-list .body-node.active');
  
  if (activeBody) {
    const sectionNum = activeBody.getAttribute('data-section');
    const title = activeBody.textContent;
    updateSectionContent(sectionNum, title);
  } else if (activeLeaf) {
    const chapterNum = activeLeaf.getAttribute('data-chapter') || '1';
    const title = activeLeaf.querySelector('.tree-node-title').textContent;
    updateChapterContent(chapterNum, title);
  }
}

// ==========================================================================
// 3. Focus View Swappers (澶х翰涓庣珷鑺傚師鏂囧垏鎹㈡覆鏌撳櫒)
// ==========================================================================

function legacyUpdateChapterContent(chapterNum, title) {
  const nameLabel = document.getElementById('focusChapterName');
  const focusText = document.getElementById('focusTextContent');
  const moodBadge = document.getElementById('focusMoodBadge');
  const conflictBadge = document.getElementById('focusConflictBadge');
  const outlineTitle = document.getElementById('outlineSourceTitle');
  const outlineContent = document.getElementById('outlineSourceContent');
  const bodyTitle = document.getElementById('bodySourceTitle');
  const bodyContent = document.getElementById('bodySourceContent');

  const num = parseInt(chapterNum, 10) || 1;
  const chapter = getChapterByNumber(state, num);
  const view = chapter
    ? {
      name: `第${num}章 ${chapter.title || title || ''}`,
      focusText: chapter.outline || emptyWorkbenchText.noOutline,
      outline: chapter.outline || emptyWorkbenchText.noOutline,
      body: chapter.content || emptyWorkbenchText.noBody,
      mood: chapter.status || '已加载',
      conflict: '0%'
    }
    : buildEmptyChapterView(num, title);

  if (chapter) state.currentChapterId = chapter.id;
  if (nameLabel) nameLabel.textContent = `${view.name} · 大纲章节`;
  if (focusText) focusText.textContent = view.focusText;
  if (moodBadge) moodBadge.textContent = view.mood;
  if (conflictBadge) conflictBadge.textContent = view.conflict;
  if (outlineTitle) outlineTitle.textContent = `${view.name} · 大纲原文`;
  if (outlineContent) renderReaderParagraphs(outlineContent, view.outline);
  if (bodyTitle) bodyTitle.textContent = `${view.name} · 正文原文`;
  if (bodyContent) renderReaderParagraphs(bodyContent, view.body);
}

function legacyUpdateSectionContent(sectionNum, title) {
  const nameLabel = document.getElementById('focusChapterName');
  const focusText = document.getElementById('focusTextContent');
  const moodBadge = document.getElementById('focusMoodBadge');
  const conflictBadge = document.getElementById('focusConflictBadge');
  const outlineTitle = document.getElementById('outlineSourceTitle');
  const outlineContent = document.getElementById('outlineSourceContent');
  const bodyTitle = document.getElementById('bodySourceTitle');
  const bodyContent = document.getElementById('bodySourceContent');

  const chapterNum = parseInt(sectionNum.split('.')[0], 10) || 1;
  const chapter = getChapterByNumber(state, chapterNum);
  if (chapter) {
    state.currentChapterId = chapter.id;
    nameLabel.textContent = title;
    const sectionText = getSectionText(chapter, sectionNum);
    const cleanSectionText = sectionText.replace(/^###\s*\d+\.\d+\s*[^\n]*/i, '').trim();
    focusText.textContent = cleanSectionText || emptyWorkbenchText.noBody;
    moodBadge.textContent = chapter.status || '已加载';
    conflictBadge.textContent = '0%';
    if (outlineTitle) outlineTitle.textContent = `第${chapterNum}章：${chapter.title} · 大纲原文`;
    if (outlineContent) renderReaderParagraphs(outlineContent, chapter.outline || emptyWorkbenchText.noOutline);
    if (bodyTitle) bodyTitle.textContent = `${title} · 正文原文`;
    if (bodyContent) renderReaderParagraphs(bodyContent, sectionText || emptyWorkbenchText.noBody);
    return;
  }

  nameLabel.textContent = title;
  focusText.textContent = emptyWorkbenchText.noBody;
  moodBadge.textContent = '待生成';
  conflictBadge.textContent = '0%';
  if (outlineTitle) outlineTitle.textContent = `第${chapterNum}章 · 大纲原文`;
  if (outlineContent) outlineContent.textContent = emptyWorkbenchText.noOutline;
  if (bodyTitle) bodyTitle.textContent = `${title} · 正文原文`;
  if (bodyContent) bodyContent.textContent = emptyWorkbenchText.noBody;
}

// ==========================================================================
// 4. Focus Concept Modal Controller (杞藉叆鏁呬簨璁惧畾涓庤儗鏅?
// ==========================================================================

function renderBodySectionList(chapter) {
  const bodyHeader = document.querySelector('.body-list .body-item-header span');
  if (bodyHeader) bodyHeader.textContent = chapter ? chapterLabel(chapter) : '当前章节';

  const bodyList = document.querySelector('.body-list');
  if (!bodyList || !chapter) return;
  const header = bodyList.querySelector('.body-item-header');
  const sections = buildSectionsFromContent(chapter);
  bodyList.innerHTML = '';
  if (header) bodyList.appendChild(header);

  sections.forEach((section, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `body-node${index === 0 ? ' active' : ''}`;
    button.setAttribute('data-section', section.section);
    button.textContent = `${section.section} ${section.title}`;
    button.addEventListener('click', () => {
      document.querySelectorAll('.body-node').forEach(node => node.classList.remove('active'));
      document.querySelectorAll('.outline-tree .tree-node.leaf').forEach(node => node.classList.remove('active'));
      document.querySelectorAll('.nav-item-btn').forEach(node => node.classList.remove('active'));
      button.classList.add('active');
      updateSectionContent(section.section, button.textContent);
      restoreChapterView();
      document.dispatchEvent(new CustomEvent('dashboard-context-refresh'));
    });
    bodyList.appendChild(button);
  });
}

function renderStudioWelcome(chapter) {
  const chatThread = document.getElementById('chatThread');
  if (!chatThread || chatThread.dataset.realProjectReady === 'true') return;

  const projectTitle = state?.activeProject?.title || document.getElementById('storyTitle')?.textContent?.trim() || '当前项目';
  const chapterTitle = chapter ? chapterLabel(chapter) : '当前章节';
  chatThread.dataset.realProjectReady = 'true';
  chatThread.innerHTML = `
    <div class="chat-bubble agent-message">
      <div class="message-avatar agent" style="background: var(--primary); color: #ffffff; font-size: 0.72rem; font-weight: 900; display: flex; align-items: center; justify-content: center; border-radius: 6px; width: 32px; height: 32px; flex-shrink: 0;">AI</div>
      <div class="message-body">
        <p class="message-text">已进入《${escapeHtml(projectTitle)}》的写作台。当前焦点是「${escapeHtml(chapterTitle)}」。你可以让我续写、改写、拆解冲突、检查人设一致性，生成结果需要确认时会出现在右侧上下文里。</p>
        <span class="message-time">刚刚</span>
      </div>
    </div>
  `;
}

export function updateChapterContent(chapterNum, title) {
  const num = parseInt(chapterNum, 10) || 1;
  const chapter = getChapterByNumber(state, num) || getCurrentChapter(state);
  const view = chapter
    ? {
      name: chapterLabel(chapter, num - 1),
      focusText: chapter.outline || chapter.summary || emptyWorkbenchText.noOutline,
      outline: chapter.outline || emptyWorkbenchText.noOutline,
      body: chapter.content || emptyWorkbenchText.noBody,
      mood: chapter.status || '已加载',
      conflict: chapter.word_count ? `${chapter.word_count} 字` : '待统计'
    }
    : buildEmptyChapterView(num, title);

  if (chapter) state.currentChapterId = chapter.id;

  setIfExists('focusChapterName', view.name);
  setIfExists('focusTextContent', view.focusText);
  setIfExists('focusMoodBadge', view.mood);
  setIfExists('focusConflictBadge', view.conflict);
  setIfExists('outlineSourceTitle', `${view.name} · 大纲`);
  setIfExists('bodySourceTitle', `${view.name} · 正文`);
  renderReaderParagraphs(document.getElementById('outlineSourceContent'), view.outline);
  renderReaderParagraphs(document.getElementById('bodySourceContent'), view.body);
  renderBodySectionList(chapter);
  renderStudioWelcome(chapter);
}

export function updateSectionContent(sectionNum, title) {
  const chapterNum = parseInt(String(sectionNum).split('.')[0], 10) || 1;
  const chapter = getChapterByNumber(state, chapterNum) || getCurrentChapter(state);
  if (!chapter) {
    setIfExists('focusChapterName', title || `第 ${chapterNum} 章`);
    setIfExists('focusTextContent', emptyWorkbenchText.noBody);
    setIfExists('focusMoodBadge', '待生成');
    setIfExists('focusConflictBadge', '0%');
    renderReaderParagraphs(document.getElementById('outlineSourceContent'), emptyWorkbenchText.noOutline);
    renderReaderParagraphs(document.getElementById('bodySourceContent'), emptyWorkbenchText.noBody);
    return;
  }

  state.currentChapterId = chapter.id;
  const sectionText = getSectionText(chapter, sectionNum);
  const cleanSectionText = sectionText.replace(/^###\s*\d+(?:\.\d+)?\s*[^\n]*/i, '').trim();
  const sectionTitle = title || `${sectionNum} 正文片段`;

  setIfExists('focusChapterName', sectionTitle);
  setIfExists('focusTextContent', cleanSectionText || chapter.outline || emptyWorkbenchText.noBody);
  setIfExists('focusMoodBadge', chapter.status || '已加载');
  setIfExists('focusConflictBadge', chapter.word_count ? `${chapter.word_count} 字` : '待统计');
  setIfExists('outlineSourceTitle', `${chapterLabel(chapter)} · 大纲`);
  setIfExists('bodySourceTitle', `${sectionTitle} · 正文`);
  renderReaderParagraphs(document.getElementById('outlineSourceContent'), chapter.outline || emptyWorkbenchText.noOutline);
  renderReaderParagraphs(document.getElementById('bodySourceContent'), sectionText || chapter.content || emptyWorkbenchText.noBody);
  renderStudioWelcome(chapter);
}

export function showConceptView() {
  const focusCard = document.querySelector('.focus-card');
  const chatThread = document.getElementById('chatThread');
  const inputArea = document.querySelector('.editor-input-area');
  
  let conceptDiv = document.getElementById('dynamicConceptDiv');
  if (!conceptDiv) {
    conceptDiv = document.createElement('div');
    conceptDiv.id = 'dynamicConceptDiv';
    conceptDiv.style.cssText = `
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 20px;
      display: none;
    `;
    
    const desc = getWorkbenchViewModel(state).concept;
    
    conceptDiv.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
        <div class="focus-title">
          <span class="focus-lbl">鏁呬簨鏍稿績璁惧畾</span>
          <span class="focus-val"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block; vertical-align:middle; margin-right:6px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>鏍稿績姒傚康涓庣伒鎰?/span>
        </div>
        <button class="btn-edit-focus" id="btnCloseConcept" style="display:flex; align-items:center; gap:6px;">
          <span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline-block; vertical-align:middle;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></span> <span class="btn-edit-text">鍏抽棴</span>
        </button>
      </div>
      <div class="focus-text-wrapper" style="margin-top: 10px;">
        <p class="focus-text-content" style="font-size: 0.92rem; line-height: 1.7;">${desc}</p>
      </div>
    `;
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
    const desc = getWorkbenchViewModel(state).concept;
    conceptDiv.querySelector('.focus-text-content').textContent = desc;
  }
  
  focusCard.style.display = 'none';
  chatThread.style.display = 'none';
  inputArea.style.display = 'none';
  conceptDiv.style.display = 'block';
  
  helpers.showToast('已加载项目核心设定与背景。');
}

export function restoreChapterView() {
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
  
  helpers.switchView('viewWorkspace');
  scrollToBottom();
}

// ==========================================================================
// 5. Undo/Redo State Management (缂栬緫鍖哄洖婊氱姸鎬佹爤)
// ==========================================================================

function saveState() {
  const chatHtml = document.getElementById('chatThread').innerHTML;
  const focusText = document.getElementById('focusTextContent').textContent;
  const focusTitle = document.getElementById('focusChapterName').textContent;
  const moodBadge = document.getElementById('focusMoodBadge').textContent;
  const conflictBadge = document.getElementById('focusConflictBadge').textContent;
  
  state.stateStack.push({
    chatHtml,
    focusText,
    focusTitle,
    moodBadge,
    conflictBadge
  });
  
  const btnUndo = document.getElementById('btnUndo');
  if (btnUndo) btnUndo.disabled = false;
  state.redoStack = []; // Reset redo stack when a new path is committed
  const btnRedo = document.getElementById('btnRedo');
  if (btnRedo) btnRedo.disabled = true;
}

// ==========================================================================
// 6. AI Co-Writing Dialog Managers (AI 鍗忓悓鍗＄墖浜や簰涓庢墦瀛楁ā鎷?
// ==========================================================================

export function bindChoiceCards() {
  const cards = document.querySelectorAll('.branch-choice-card');
  cards.forEach(card => {
    const newCard = card.cloneNode(true);
    card.parentNode.replaceChild(newCard, card);
    
    newCard.addEventListener('click', () => {
      const choice = newCard.getAttribute('data-choice');
      const title = newCard.querySelector('.choice-title').textContent;
      const desc = newCard.querySelector('.choice-desc').textContent;
      
      handleBranchSelection(choice, title, desc, newCard);
    });
  });
}

function handleBranchSelection(choice, title, desc, cardElement) {
  saveState();
  
  // Grey out existing choice options in thread
  const existingCards = document.querySelectorAll('.branch-choice-card');
  existingCards.forEach(c => {
    c.style.pointerEvents = 'none';
    c.style.opacity = '0.6';
  });
  
  // Add user bubble
  appendUserMessage(`我选择情节分支 ${choice} · ${title}`);
  
  // Show loading indicator
  showAiTypingLoader();

  const artifactId = cardElement?.getAttribute('data-artifact-id');
  if (artifactId) {
    apiClient.selectArtifactCandidate(artifactId, choice)
      .then(async (selectedArtifact) => {
        const nextRunId = selectedArtifact?.meta?.auto_next_run_id;
        if (!nextRunId) {
          removeAiTypingLoader();
          appendAgentMessage('已确认选择，当前没有可展示的下一步产物。');
          return;
        }

        const nextRun = await apiClient.getAgentRun(nextRunId);
        const nextArtifactId = nextRun?.output?.artifact_id;
        if (!nextArtifactId) {
          removeAiTypingLoader();
          appendAgentMessage('已确认选择，下一步正在准备中。');
          return;
        }

        const nextArtifact = await apiClient.getArtifact(nextArtifactId);
        removeAiTypingLoader();
        renderArtifactMessage(nextArtifact);
      })
      .catch((err) => {
        console.error('Failed to select candidate via backend agent:', err);
        removeAiTypingLoader();
        helpers.showToast('选择失败，请稍后重试');
      });
    return;
  }
  
  const isSciFi = helpers.getGender() === 'male';
  const chapter = (state && state.chapters) ? state.chapters.find(c => c.id === state.currentChapterId) : null;
  const activeBody = document.querySelector('.body-list .body-node.active');
  const sectionNum = activeBody ? activeBody.getAttribute('data-section') : '1.1';
  
  const prompt = `用户选择了情节分支 [${choice} · ${title}]：${desc}。请沿此方向继续创作。`;
  const context = chapter ? `大纲：\n${chapter.outline}\n\n已写正文：\n${chapter.content}` : '';

  apiClient.agentChat({
    projectId: state.activeProjectId,
    message: prompt,
    conversationId: state.activeConversationId || null,
    bookType: getActiveBookType(),
    writingStyle: getActiveWritingStyle(),
    ragNotes: dashboardState.selectedRagNotes || []
  })
    .then(res => {
      removeAiTypingLoader();
      if (res && res.conversation && res.conversation.id) {
        state.activeConversationId = res.conversation.id;
      }
      if (res && res.artifact) {
        renderArtifactMessage(res.artifact);
        refreshApprovalHistoryPanel();
        return;
      }
      if (res && res.assistant_message && res.assistant_message.content) {
        appendAgentMessage(res.assistant_message.content);
        return;
      }
      if (res && res.content) {
        const generatedText = res.content;
        
        const nextChoices = [
          { letter: 'A', title: '继续推进', desc: '延续当前冲突，推动角色关系或目标前进。', eff: ['剧情推进 +20%', '张力上升 +15%'] },
          { letter: 'B', title: '转折伏笔', desc: '加入新的线索或反转，为后续场景埋伏笔。', eff: ['冲突潜力 +30%', '节奏调整 -10%'] },
          { letter: 'C', title: '情感流露', desc: '强化人物内心波动，补足情绪层次。', eff: ['情感强度 +25%', '防备下降 -10%'] }
        ];

        appendAgentMessage(generatedText, nextChoices);
        
        if (chapter && activeBody) {
          const sectionText = extractSection(chapter.content, sectionNum);
          const newSectionText = sectionText ? (sectionText + '\n\n' + generatedText) : `### ${sectionNum} ${activeBody.textContent}\n\n${generatedText}`;
          const newFullContent = replaceSection(chapter.content, sectionNum, newSectionText);
          
          chapter.content = newFullContent;
          apiClient.updateChapter(state.activeProjectId, state.currentChapterId, { content: newFullContent })
            .then(() => {
              refreshActiveContent();
              helpers.showToast('AI 生成内容已成功写入。');
            })
            .catch(err => {
              console.error("Failed to sync AI content to DB:", err);
            });
        } else {
          document.getElementById('focusTextContent').textContent = generatedText.slice(0, 300) + '...';
        }
      } else {
        throw new Error("Empty AI response");
      }
    })
    .catch(err => {
      if (!ENABLE_MOCK_FALLBACK) {
        console.error('[mode=strict] AI generation failed; mock fallback disabled.', err);
        removeAiTypingLoader();
        helpers.showToast('AI 服务暂不可用，本次未写入内容。');
        return;
      }

      console.warn('[mode=mock] AI generation failed or not configured, falling back to mock generator:', err);
      removeAiTypingLoader();
      const result = generateNextStep(choice);
      appendAgentMessage(result.story, result.choices);
      
      document.getElementById('focusTextContent').textContent = result.focusText;
      document.getElementById('focusMoodBadge').textContent = result.mood;
      document.getElementById('focusConflictBadge').textContent = result.conflict;
      
      if (chapter && activeBody) {
        const textToInsert = result.focusText;
        const sectionText = extractSection(chapter.content, sectionNum);
        const newSectionText = `### ${sectionNum} ${activeBody.textContent}\n\n${textToInsert}`;
        const newFullContent = replaceSection(chapter.content, sectionNum, newSectionText);
        
        chapter.content = newFullContent;
        apiClient.updateChapter(state.activeProjectId, state.currentChapterId, { content: newFullContent })
          .then(() => {
            refreshActiveContent();
          })
          .catch(dbErr => {
            console.error("Failed to sync mock content to DB:", dbErr);
          });
      }
      
      helpers.showToast('AI 协同续写已生成。');
    });
}

function bindArtifactActionButtons() {
  const buttons = document.querySelectorAll('.artifact-action-btn');
  buttons.forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => {
      const action = newBtn.getAttribute('data-action');
      const artifactId = newBtn.getAttribute('data-artifact-id');
      if (action === 'reject') {
        openRejectInlineEditor(artifactId);
        return;
      }
      handleArtifactAction(action, artifactId, newBtn);
    });
  });

  const submitButtons = document.querySelectorAll('.artifact-reject-submit');
  submitButtons.forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', async () => {
      const artifactId = newBtn.getAttribute('data-artifact-id');
      const inputEl = getRejectInlineInput(artifactId);
      const feedback = (inputEl && inputEl.value ? inputEl.value.trim() : '') || '请重写并加强冲突节奏';
      await handleArtifactAction('reject', artifactId, newBtn, feedback);
      closeRejectInlineEditor(artifactId);
    });
  });

  const cancelButtons = document.querySelectorAll('.artifact-reject-cancel');
  cancelButtons.forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => {
      const artifactId = newBtn.getAttribute('data-artifact-id');
      closeRejectInlineEditor(artifactId);
    });
  });
}

function getRejectInlineWrap(artifactId) {
  const wraps = document.querySelectorAll('.artifact-reject-inline');
  for (let i = 0; i < wraps.length; i += 1) {
    if (wraps[i].getAttribute('data-artifact-id') === artifactId) {
      return wraps[i];
    }
  }
  return null;
}

function getRejectInlineInput(artifactId) {
  const wrap = getRejectInlineWrap(artifactId);
  if (!wrap) return null;
  return wrap.querySelector('.artifact-reject-feedback');
}

function openRejectInlineEditor(artifactId) {
  if (!artifactId) return;
  const wrap = getRejectInlineWrap(artifactId);
  if (!wrap) return;
  wrap.style.display = 'flex';
  const inputEl = wrap.querySelector('.artifact-reject-feedback');
  if (inputEl) inputEl.focus();
}

function closeRejectInlineEditor(artifactId) {
  if (!artifactId) return;
  const wrap = getRejectInlineWrap(artifactId);
  if (!wrap) return;
  wrap.style.display = 'none';
}

function bindArtifactDetailButtons() {
  const detailToggles = document.querySelectorAll('.artifact-detail-toggle, .candidate-detail-toggle');
  detailToggles.forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => {
      const targetId = newBtn.getAttribute('data-target-id');
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (!target) return;
      const hidden = target.style.display === 'none' || !target.style.display;
      target.style.display = hidden ? 'block' : 'none';
      newBtn.textContent = hidden ? '收起详情' : '展开详情';
    });
  });

  const openPatchButtons = document.querySelectorAll('.artifact-patch-open');
  openPatchButtons.forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => {
      const artifactId = newBtn.getAttribute('data-artifact-id');
      const wrap = document.querySelector(`.artifact-patch-inline[data-artifact-id="${artifactId}"]`);
      if (wrap) wrap.style.display = 'flex';
    });
  });

  const cancelPatchButtons = document.querySelectorAll('.artifact-patch-cancel');
  cancelPatchButtons.forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => {
      const artifactId = newBtn.getAttribute('data-artifact-id');
      const wrap = document.querySelector(`.artifact-patch-inline[data-artifact-id="${artifactId}"]`);
      if (wrap) wrap.style.display = 'none';
    });
  });

  const submitPatchButtons = document.querySelectorAll('.artifact-patch-submit');
  submitPatchButtons.forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', async () => {
      const artifactId = newBtn.getAttribute('data-artifact-id');
      await handlePatchEdit(artifactId, newBtn);
    });
  });
}

function getSelectionOffsetsWithin(containerEl) {
  if (!containerEl) return null;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  if (!containerEl.contains(range.commonAncestorContainer)) return null;
  const selectedText = sel.toString();
  if (!selectedText || !selectedText.trim()) return null;

  const pre = range.cloneRange();
  pre.selectNodeContents(containerEl);
  pre.setEnd(range.startContainer, range.startOffset);
  const start = pre.toString().length;
  const end = start + selectedText.length;
  return { selectedText, start, end };
}

async function handlePatchEdit(artifactId, buttonEl) {
  if (!artifactId) return;
  const detailEl = document.querySelector(`.artifact-detail-content[data-artifact-id="${artifactId}"]`);
  const instructionEl = document.querySelector(`.artifact-patch-instruction[data-artifact-id="${artifactId}"]`);
  const selection = getSelectionOffsetsWithin(detailEl);
  const instruction = (instructionEl?.value || '').trim();
  if (!selection) {
    helpers.showToast('请先在“详情原文”中选中要改写的片段');
    return;
  }
  if (!instruction) {
    helpers.showToast('请输入改写要求');
    return;
  }

  buttonEl.disabled = true;
  showAiTypingLoader();
  try {
    const patched = await apiClient.patchArtifact(artifactId, {
      selected_text: selection.selectedText,
      instruction,
      start_offset: selection.start,
      end_offset: selection.end
    });
    removeAiTypingLoader();
    updateArtifactCardAfterPatch(patched);
    if (instructionEl) instructionEl.value = '';
    const patchWrap = document.querySelector(`.artifact-patch-inline[data-artifact-id="${artifactId}"]`);
    if (patchWrap) patchWrap.style.display = 'none';
    await refreshApprovalHistoryPanel();
    helpers.showToast('局部改写已完成');
  } catch (err) {
    console.error('Patch edit failed:', err);
    removeAiTypingLoader();
    helpers.showToast(err?.data?.detail || err?.message || '局部改写失败，请重试');
  } finally {
    buttonEl.disabled = false;
  }
}

function updateArtifactCardAfterPatch(artifact) {
  if (!artifact) return;
  const detailEl = document.querySelector(`.artifact-detail-content[data-artifact-id="${artifact.id}"]`);
  if (detailEl) {
    detailEl.textContent = artifact.content || '';
  }
  const messageText = detailEl?.closest('.message-body')?.querySelector('.message-text');
  if (messageText) {
    const preview = String(artifact.content || '').replace(/\n/g, ' ').slice(0, 260);
    messageText.textContent = `${artifact.title}\n\n${preview}`;
  }
}

async function handleArtifactAction(action, artifactId, buttonEl, feedback = '') {
  if (!artifactId) return;
  buttonEl.disabled = true;
  showAiTypingLoader();
  try {
    let artifact = null;
    if (action === 'confirm') {
      artifact = await apiClient.confirmArtifact(artifactId);
      appendUserMessage('我确认这版产物，写入项目。');
    } else if (action === 'reject') {
      const normalizedFeedback = (feedback || '').trim() || '请重写并加强冲突节奏';
      artifact = await apiClient.rejectArtifact(artifactId, normalizedFeedback);
      appendUserMessage(`我拒绝这版产物：${normalizedFeedback}`);
    }

    const nextRunId = artifact?.meta?.auto_next_run_id;
    if (nextRunId) {
      const nextRun = await apiClient.getAgentRun(nextRunId);
      const nextArtifactId = nextRun?.output?.artifact_id;
      if (nextArtifactId) {
        const nextArtifact = await apiClient.getArtifact(nextArtifactId);
        removeAiTypingLoader();
        renderArtifactMessage(nextArtifact);
        await refreshApprovalHistoryPanel();
        return;
      }
    }

    removeAiTypingLoader();
    appendAgentMessage('确认完成。当前没有新的自动产物。');
    await refreshApprovalHistoryPanel();
  } catch (err) {
    console.error('Artifact action failed:', err);
    removeAiTypingLoader();
    helpers.showToast('操作失败，请稍后重试');
  } finally {
    buttonEl.disabled = false;
  }
}

function renderArtifactMessage(artifact) {
  if (!artifact) {
    appendAgentMessage('AI 已推进下一步，但未拿到有效产物。');
    return;
  }

  const selectionMode = artifact?.meta?.selection_mode || 'single';
  if (selectionMode === 'multi_choice') {
    const candidates = artifact?.meta?.candidates || [];
    const choices = candidates.map(item => ({
      letter: item.key,
      title: item.title || `方案 ${item.key}`,
      desc: item.summary || '',
      eff: [],
      fullContent: item.content || ''
    }));
    appendAgentMessage(`${artifact.title}\n\n请在下方继续选择。`, choices, { artifactId: artifact.id, cardType: 'choice_card' });
    return;
  }

  const singleText = `${artifact.title}\n\n${artifact.content || ''}`;
  const needsApproval = artifact.status === 'pending_confirmation';
  if (needsApproval) {
    appendAgentMessage(singleText, null, {
      artifactId: artifact.id,
      cardType: 'approval_card',
      actions: ['confirm', 'reject'],
      detailContent: artifact.content || '',
      enablePatchEdit: true,
      artifactTitle: artifact.title || ''
    });
    return;
  }
  appendAgentMessage(singleText, null, {
    artifactId: artifact.id,
    cardType: 'result_card',
    detailContent: artifact.content || '',
    enablePatchEdit: false,
    artifactTitle: artifact.title || ''
  });
}

function generateNextStep(choice) {
  state.stepIndex++;
  const selectedModel = document.getElementById('modelSelect').value;
  const moodRating = document.getElementById('sliderEmotional').value;
  const pacingRating = document.getElementById('sliderPacing').value;

  const branchMeta = {
    A: {
      title: '正面推进',
      text: '角色选择继续加压，冲突正面升级，双方目标进入短兵相接。',
      mood: '强压·对抗',
      conflict: '82%'
    },
    B: {
      title: '暗线转折',
      text: '剧情引入新线索，当前矛盾暂时收束，但下一轮风险明显抬升。',
      mood: '悬疑·试探',
      conflict: '74%'
    },
    C: {
      title: '情感渗透',
      text: '人物在行动后暴露情绪裂缝，关系张力增强，后续选择空间变大。',
      mood: '克制·波动',
      conflict: '68%'
    }
  };

  const meta = branchMeta[choice] || branchMeta.A;
  const story = `你选择了分支 ${choice}（${meta.title}）。\n\nAI 模型 ${selectedModel} 已根据当前情绪强度 ${moodRating}% 与节奏 ${pacingRating}% 继续生成剧情：\n${meta.text}`;
  const focusText = meta.text;

  return {
    story,
    focusText,
    mood: meta.mood,
    conflict: meta.conflict,
    choices: [
      { letter: 'A', title: '继续推进', desc: '保持当前优势，推动冲突升级。', eff: ['推进 +20%', '冲突 +15%'] },
      { letter: 'B', title: '埋下伏笔', desc: '转入线索层，准备下一轮反转。', eff: ['伏笔 +30%', '节奏 -10%'] },
      { letter: 'C', title: '人物剖面', desc: '补强角色心理与关系变化。', eff: ['情感 +25%', '风险 -10%'] }
    ]
  };
}

export function appendUserMessage(text) {
  const chatThread = document.getElementById('chatThread');
  const userMsg = document.createElement('div');
  userMsg.className = 'chat-bubble user-message';

  const avatarDiv = document.createElement('div');
  avatarDiv.className = 'message-avatar user';
  avatarDiv.textContent = '用户';
  userMsg.appendChild(avatarDiv);

  const bodyDiv = document.createElement('div');
  bodyDiv.className = 'message-body';

  const textP = document.createElement('p');
  textP.className = 'message-text';
  textP.textContent = text;
  bodyDiv.appendChild(textP);

  const timeSpan = document.createElement('span');
  timeSpan.className = 'message-time';
  timeSpan.textContent = getCurrentTime();
  bodyDiv.appendChild(timeSpan);

  userMsg.appendChild(bodyDiv);
  chatThread.appendChild(userMsg);
  scrollToBottom();
}

export function appendAgentMessage(text, choices, options = {}) {
  const chatThread = document.getElementById('chatThread');
  const agentMsg = document.createElement('div');
  agentMsg.className = 'chat-bubble agent-message';

  const avatarDiv = document.createElement('div');
  avatarDiv.className = 'message-avatar agent';
  const avatarImg = document.createElement('img');
  avatarImg.src = 'assets/images/robot.png';
  avatarImg.alt = 'AI Agent';
  avatarImg.className = 'agent-avatar-img';
  avatarDiv.appendChild(avatarImg);
  agentMsg.appendChild(avatarDiv);

  const bodyDiv = document.createElement('div');
  bodyDiv.className = 'message-body';

  const textP = document.createElement('p');
  textP.className = 'message-text';
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    if (i > 0) {
      const br = document.createElement('br');
      textP.appendChild(br);
    }
    textP.appendChild(document.createTextNode(line));
  });
  bodyDiv.appendChild(textP);

  const timeSpan = document.createElement('span');
  timeSpan.className = 'message-time';
  timeSpan.textContent = getCurrentTime();
  bodyDiv.appendChild(timeSpan);

  if (choices && choices.length > 0) {
    const choicesGrid = document.createElement('div');
    choicesGrid.className = 'branch-choices-grid';
    choices.forEach(c => {
      const card = document.createElement('div');
      card.className = 'branch-choice-card';
      card.setAttribute('data-choice', c.letter);
      if (options.artifactId) {
        card.setAttribute('data-artifact-id', options.artifactId);
      }
      if (options.cardType) {
        card.setAttribute('data-card-type', options.cardType);
      }

      const letterDiv = document.createElement('div');
      letterDiv.className = 'choice-letter';
      letterDiv.textContent = c.letter;
      card.appendChild(letterDiv);

      const titleH4 = document.createElement('h4');
      titleH4.className = 'choice-title';
      titleH4.textContent = c.title;
      card.appendChild(titleH4);

      const descP = document.createElement('p');
      descP.className = 'choice-desc';
      descP.textContent = c.desc;
      card.appendChild(descP);

      if (c.fullContent) {
        const detailId = `candidate-detail-${options.artifactId || 'x'}-${c.letter}`;
        const detailToggle = document.createElement('button');
        detailToggle.type = 'button';
        detailToggle.className = 'candidate-detail-toggle';
        detailToggle.setAttribute('data-target-id', detailId);
        detailToggle.style.cssText = 'margin-top:6px; border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); padding:4px 8px; border-radius:8px; font-size:11px; cursor:pointer;';
        detailToggle.textContent = '展开详情';
        card.appendChild(detailToggle);

        const detailPre = document.createElement('pre');
        detailPre.id = detailId;
        detailPre.style.cssText = 'display:none; white-space:pre-wrap; margin-top:8px; max-height:180px; overflow:auto; border:1px solid var(--border-color); border-radius:8px; padding:8px; font-size:12px; background:var(--bg-card); color:var(--text-main);';
        detailPre.textContent = c.fullContent;
        card.appendChild(detailPre);
      }

      const effectsDiv = document.createElement('div');
      effectsDiv.className = 'choice-effects';
      const effectHeader = document.createElement('span');
      effectHeader.className = 'effect-header';
      effectHeader.textContent = '可能影响：';
      effectsDiv.appendChild(effectHeader);

      const effectUl = document.createElement('ul');
      if (c.eff) {
        c.eff.forEach(e => {
          const li = document.createElement('li');
          li.textContent = e;
          effectUl.appendChild(li);
        });
      }
      effectsDiv.appendChild(effectUl);
      card.appendChild(effectsDiv);

      choicesGrid.appendChild(card);
    });
    bodyDiv.appendChild(choicesGrid);
  }

  if (options.actions && options.actions.length > 0 && options.artifactId) {
    const actionWrap = document.createElement('div');
    actionWrap.className = 'artifact-actions';
    actionWrap.style.cssText = 'display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;';
    options.actions.forEach(action => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'artifact-action-btn';
      btn.setAttribute('data-action', action);
      btn.setAttribute('data-artifact-id', options.artifactId);
      btn.style.cssText = 'border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); padding:6px 10px; border-radius:8px; font-size:12px; cursor:pointer;';
      btn.textContent = action === 'confirm' ? '确认写入' : (action === 'reject' ? '拒绝并重写' : action);
      actionWrap.appendChild(btn);
    });
    bodyDiv.appendChild(actionWrap);

    if (options.actions.includes('reject')) {
      const rejectWrap = document.createElement('div');
      rejectWrap.className = 'artifact-reject-inline';
      rejectWrap.setAttribute('data-artifact-id', options.artifactId);
      rejectWrap.style.cssText = 'display:none; flex-direction:column; gap:8px; margin-top:8px;';

      const rejectInput = document.createElement('textarea');
      rejectInput.className = 'artifact-reject-feedback';
      rejectInput.setAttribute('data-artifact-id', options.artifactId);
      rejectInput.placeholder = '输入重写要求，例如：冲突更强、节奏更快、保留人物设定';
      rejectInput.style.cssText = 'width:100%; min-height:72px; border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); border-radius:8px; padding:8px; font-size:12px; resize:vertical;';
      rejectWrap.appendChild(rejectInput);

      const rejectBtnRow = document.createElement('div');
      rejectBtnRow.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap;';

      const submitRejectBtn = document.createElement('button');
      submitRejectBtn.type = 'button';
      submitRejectBtn.className = 'artifact-reject-submit';
      submitRejectBtn.setAttribute('data-artifact-id', options.artifactId);
      submitRejectBtn.style.cssText = 'border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); padding:6px 10px; border-radius:8px; font-size:12px; cursor:pointer;';
      submitRejectBtn.textContent = '提交并重写';
      rejectBtnRow.appendChild(submitRejectBtn);

      const cancelRejectBtn = document.createElement('button');
      cancelRejectBtn.type = 'button';
      cancelRejectBtn.className = 'artifact-reject-cancel';
      cancelRejectBtn.setAttribute('data-artifact-id', options.artifactId);
      cancelRejectBtn.style.cssText = 'border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); padding:6px 10px; border-radius:8px; font-size:12px; cursor:pointer;';
      cancelRejectBtn.textContent = '取消';
      rejectBtnRow.appendChild(cancelRejectBtn);

      rejectWrap.appendChild(rejectBtnRow);
      bodyDiv.appendChild(rejectWrap);
    }
  }

  if (options.artifactId && typeof options.detailContent === 'string') {
    const detailId = `artifact-detail-${options.artifactId}`;
    const detailToggle = document.createElement('button');
    detailToggle.type = 'button';
    detailToggle.className = 'artifact-detail-toggle';
    detailToggle.setAttribute('data-target-id', detailId);
    detailToggle.style.cssText = 'margin-top:10px; border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); padding:6px 10px; border-radius:8px; font-size:12px; cursor:pointer;';
    detailToggle.textContent = '展开详情';
    bodyDiv.appendChild(detailToggle);

    const detailPre = document.createElement('pre');
    detailPre.id = detailId;
    detailPre.className = 'artifact-detail-content';
    detailPre.setAttribute('data-artifact-id', options.artifactId);
    detailPre.style.cssText = 'display:none; white-space:pre-wrap; margin-top:8px; max-height:260px; overflow:auto; border:1px solid var(--border-color); border-radius:8px; padding:10px; font-size:12px; background:var(--bg-card); color:var(--text-main);';
    detailPre.textContent = options.detailContent;
    bodyDiv.appendChild(detailPre);

    if (options.enablePatchEdit) {
      const patchOpenBtn = document.createElement('button');
      patchOpenBtn.type = 'button';
      patchOpenBtn.className = 'artifact-patch-open';
      patchOpenBtn.setAttribute('data-artifact-id', options.artifactId);
      patchOpenBtn.style.cssText = 'margin-top:8px; border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); padding:6px 10px; border-radius:8px; font-size:12px; cursor:pointer;';
      patchOpenBtn.textContent = '局部改写（选中文本后）';
      bodyDiv.appendChild(patchOpenBtn);

      const patchWrap = document.createElement('div');
      patchWrap.className = 'artifact-patch-inline';
      patchWrap.setAttribute('data-artifact-id', options.artifactId);
      patchWrap.style.cssText = 'display:none; flex-direction:column; gap:8px; margin-top:8px;';

      const patchInput = document.createElement('textarea');
      patchInput.className = 'artifact-patch-instruction';
      patchInput.setAttribute('data-artifact-id', options.artifactId);
      patchInput.placeholder = '输入改写要求，例如：节奏更快、语气更克制、冲突更直接';
      patchInput.style.cssText = 'width:100%; min-height:64px; border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); border-radius:8px; padding:8px; font-size:12px; resize:vertical;';
      patchWrap.appendChild(patchInput);

      const patchBtns = document.createElement('div');
      patchBtns.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap;';

      const patchSubmit = document.createElement('button');
      patchSubmit.type = 'button';
      patchSubmit.className = 'artifact-patch-submit';
      patchSubmit.setAttribute('data-artifact-id', options.artifactId);
      patchSubmit.style.cssText = 'border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); padding:6px 10px; border-radius:8px; font-size:12px; cursor:pointer;';
      patchSubmit.textContent = '提交局部改写';
      patchBtns.appendChild(patchSubmit);

      const patchCancel = document.createElement('button');
      patchCancel.type = 'button';
      patchCancel.className = 'artifact-patch-cancel';
      patchCancel.setAttribute('data-artifact-id', options.artifactId);
      patchCancel.style.cssText = 'border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); padding:6px 10px; border-radius:8px; font-size:12px; cursor:pointer;';
      patchCancel.textContent = '取消';
      patchBtns.appendChild(patchCancel);

      patchWrap.appendChild(patchBtns);
      bodyDiv.appendChild(patchWrap);
    }
  }

  const footerNote = document.createElement('p');
  footerNote.className = 'message-footer-note';
  footerNote.textContent = '你也可以继续提出新的方向或修改要求。';
  bodyDiv.appendChild(footerNote);

  agentMsg.appendChild(bodyDiv);
  chatThread.appendChild(agentMsg);
  scrollToBottom();
  bindChoiceCards();
  bindArtifactActionButtons();
  bindArtifactDetailButtons();
}

export function showAiTypingLoader() {
  const chatThread = document.getElementById('chatThread');
  const loader = document.createElement('div');
  loader.className = 'loading-bubble';
  loader.id = 'aiTypingLoader';
  loader.innerHTML = `<span></span><span></span><span></span>`;
  chatThread.appendChild(loader);
  scrollToBottom();
}

export function removeAiTypingLoader() {
  const loader = document.getElementById('aiTypingLoader');
  if (loader) {
    loader.remove();
  }
}

function getCurrentTime() {
  const now = new Date();
  const hrs = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  return `${hrs}:${mins}`;
}

export function scrollToBottom() {
  const container = document.querySelector('.editor-scroll-view');
  if (container) {
    container.scrollTop = container.scrollHeight;
  }
}

function legacyEnsureApprovalHistoryPanel() {
  const studioRight = document.getElementById('sidebarRightStudio');
  if (!studioRight) return null;
  let panel = document.getElementById('approvalHistoryPanel');
  if (panel) return panel;

  panel = document.createElement('div');
  panel.id = 'approvalHistoryPanel';
  panel.style.cssText = 'border-top:1px solid var(--border-color); padding:10px 12px; display:flex; flex-direction:column; gap:8px;';
  panel.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between;">
      <strong style="font-size:12px;">瀹℃壒鍘嗗彶</strong>
      <button id="btnRefreshApprovalHistory" type="button" style="border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); border-radius:6px; font-size:11px; padding:4px 8px; cursor:pointer;">鍒锋柊</button>
    </div>
    <div id="approvalHistoryList" style="display:flex; flex-direction:column; gap:6px; max-height:180px; overflow:auto;"></div>
  `;
  studioRight.appendChild(panel);
  const refreshBtn = document.getElementById('btnRefreshApprovalHistory');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      refreshApprovalHistoryPanel();
    });
  }
  return panel;
}

async function legacyRefreshApprovalHistoryPanel() {
  ensureApprovalHistoryPanel();
  const listEl = document.getElementById('approvalHistoryList');
  if (!listEl) return;
  if (!state?.activeProjectId) {
    listEl.innerHTML = '<div style="font-size:11px; color:var(--text-muted);">暂无项目</div>';
    return;
  }

  try {
    const rows = await apiClient.getApprovalRequests(state.activeProjectId);
    if (!rows || rows.length === 0) {
      listEl.innerHTML = '<div style="font-size:11px; color:var(--text-muted);">暂无审批记录</div>';
      return;
    }
    const topRows = rows.slice(0, 12);
    listEl.innerHTML = topRows.map((row) => {
      const stepKey = row?.meta?.step_key || row.request_type;
      const selected = row.selected_candidate ? ` 路 閫?${row.selected_candidate}` : '';
      return `<div style="font-size:11px; line-height:1.4; border:1px solid var(--border-color); border-radius:6px; padding:6px 8px;">
        <div style="display:flex; justify-content:space-between; gap:8px;">
          <span style="font-weight:600;">${stepKey}</span>
          <span style="color:var(--text-muted);">${row.status}${selected}</span>
        </div>
      </div>`;
    }).join('');
  } catch (err) {
    console.error('Failed to load approval history:', err);
    listEl.innerHTML = '<div style="font-size:11px; color:var(--text-muted);">鍔犺浇澶辫触</div>';
  }
}

function ensureApprovalHistoryPanel() {
  const studioRight = document.getElementById('sidebarRightStudio');
  if (!studioRight) return null;
  let panel = document.getElementById('approvalHistoryPanel');
  if (panel) return panel;

  panel = document.createElement('div');
  panel.id = 'approvalHistoryPanel';
  panel.style.cssText = 'border-top:1px solid var(--border-color); padding:10px 12px; display:flex; flex-direction:column; gap:8px;';
  panel.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between;">
      <strong style="font-size:12px;">审批请求</strong>
      <button id="btnRefreshApprovalHistory" type="button" style="border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); border-radius:6px; font-size:11px; padding:4px 8px; cursor:pointer;">刷新</button>
    </div>
    <div id="approvalHistoryList" style="display:flex; flex-direction:column; gap:6px; max-height:180px; overflow:auto;"></div>
  `;
  studioRight.appendChild(panel);
  document.getElementById('btnRefreshApprovalHistory')?.addEventListener('click', () => {
    refreshApprovalHistoryPanel();
  });
  return panel;
}

async function refreshApprovalHistoryPanel() {
  ensureApprovalHistoryPanel();
  const listEl = document.getElementById('approvalHistoryList');
  if (!listEl) return;
  if (!state?.activeProjectId) {
    listEl.innerHTML = '<div style="font-size:11px; color:var(--text-muted);">请先选择项目</div>';
    return;
  }

  try {
    const rows = await apiClient.getApprovalRequests(state.activeProjectId);
    if (!rows || rows.length === 0) {
      listEl.innerHTML = '<div style="font-size:11px; color:var(--text-muted);">暂无待确认内容</div>';
      return;
    }
    listEl.innerHTML = rows.slice(0, 12).map((row) => {
      const stepKey = row?.meta?.step_key || row.request_type || '待确认产物';
      const selected = row.selected_candidate ? ` · 已选 ${row.selected_candidate}` : '';
      return `<div style="font-size:11px; line-height:1.4; border:1px solid var(--border-color); border-radius:6px; padding:6px 8px;">
        <div style="display:flex; justify-content:space-between; gap:8px;">
          <span style="font-weight:600;">${escapeHtml(stepKey)}</span>
          <span style="color:var(--text-muted);">${escapeHtml(row.status || 'pending')}${escapeHtml(selected)}</span>
        </div>
      </div>`;
    }).join('');
  } catch (err) {
    console.error('Failed to load approval history:', err);
    listEl.innerHTML = '<div style="font-size:11px; color:var(--text-muted);">审批请求加载失败</div>';
  }
}

export async function refreshApprovalHistory() {
  await refreshApprovalHistoryPanel();
}

// ==========================================================================
// 7. Custom Input Send
// ==========================================================================

function legacySendCustomInstruction() {
  const chatInput = document.getElementById('chatInput');
  if (!chatInput) return;
  const text = chatInput.value.trim();
  if (text === '') return;

  saveState();
  chatInput.value = '';

  const existingCards = document.querySelectorAll('.branch-choice-card');
  existingCards.forEach(c => {
    c.style.pointerEvents = 'none';
    c.style.opacity = '0.6';
  });

  appendUserMessage(text);
  showAiTypingLoader();

  const chapter = (state && state.chapters) ? state.chapters.find(c => c.id === state.currentChapterId) : null;
  const activeBody = document.querySelector('.body-list .body-node.active');
  const sectionNum = activeBody ? activeBody.getAttribute('data-section') : '1.1';

  const prompt = chapter
    ? `根据用户输入继续创作：${text}\n\n当前大纲：\n${chapter.outline || ''}\n\n当前正文：\n${chapter.content || ''}`
    : `根据用户输入继续创作：${text}`;

  apiClient.agentChat({
    projectId: state.activeProjectId,
    message: prompt,
    conversationId: state.activeConversationId || null,
    bookType: getActiveBookType(),
    writingStyle: getActiveWritingStyle(),
    ragNotes: dashboardState.selectedRagNotes || []
  })
    .then(res => {
      removeAiTypingLoader();
      if (res && res.conversation && res.conversation.id) {
        state.activeConversationId = res.conversation.id;
      }
      if (res && res.artifact) {
        renderArtifactMessage(res.artifact);
        refreshApprovalHistoryPanel();
        return;
      }
      if (res && res.assistant_message && res.assistant_message.content) {
        appendAgentMessage(res.assistant_message.content);
        return;
      }
      if (!res || !res.content) throw new Error('Empty AI response');

      const generatedText = res.content;
      const choices = [
        { letter: 'A', title: '继续推进', desc: '保持当前节奏推进主线。', eff: ['推进 +25%', '冲突 +15%'] },
        { letter: 'B', title: '节奏缓冲', desc: '补足环境和心理描写。', eff: ['细节 +30%', '节奏 -10%'] },
        { letter: 'C', title: '新变量介入', desc: '引入新人物或突发事件。', eff: ['复杂度 +25%', '悬念 +20%'] }
      ];

      appendAgentMessage(generatedText, choices);

      if (chapter && activeBody) {
        const sectionText = extractSection(chapter.content, sectionNum);
        const newSectionText = sectionText ? (sectionText + '\n\n' + generatedText) : `### ${sectionNum} ${activeBody.textContent}\n\n${generatedText}`;
        const newFullContent = replaceSection(chapter.content, sectionNum, newSectionText);

        chapter.content = newFullContent;
        apiClient.updateChapter(state.activeProjectId, state.currentChapterId, { content: newFullContent })
          .then(() => {
            refreshActiveContent();
            helpers.showToast('AI 生成内容已成功写入。');
          })
          .catch(err => {
            console.error('Failed to sync AI custom content to DB:', err);
          });
      } else {
        document.getElementById('focusTextContent').textContent = generatedText.slice(0, 300) + '...';
      }
    })
    .catch(err => {
      if (!ENABLE_MOCK_FALLBACK) {
        console.error('[mode=strict] AI generation failed; mock fallback disabled.', err);
        removeAiTypingLoader();
        helpers.showToast('AI 服务暂不可用，本次未写入内容。');
        return;
      }

      console.warn('[mode=mock] AI generation failed, fallback to mock:', err);
      removeAiTypingLoader();

      const generatedText = `已收到你的要求：${text}。\n\nAI 将沿该方向继续创作，并在下一轮加强冲突与情感张力。`;
      const choices = [
        { letter: 'A', title: '继续推进', desc: '保持当前节奏推进主线。', eff: ['推进 +20%', '冲突 +15%'] },
        { letter: 'B', title: '埋设伏笔', desc: '增加线索，准备下一轮反转。', eff: ['伏笔 +25%', '节奏 -10%'] },
        { letter: 'C', title: '情感深化', desc: '补强人物关系变化。', eff: ['情感 +20%', '层次 +15%'] }
      ];

      appendAgentMessage(generatedText, choices);
      document.getElementById('focusTextContent').textContent = generatedText;
      document.getElementById('focusMoodBadge').textContent = '克制·波动';
      document.getElementById('focusConflictBadge').textContent = '85%';

      if (chapter && activeBody) {
        const sectionText = extractSection(chapter.content, sectionNum);
        const newSectionText = sectionText
          ? (sectionText + '\n\n' + generatedText)
          : `### ${sectionNum} ${activeBody.textContent}\n\n${generatedText}`;
        const newFullContent = replaceSection(chapter.content, sectionNum, newSectionText);
        chapter.content = newFullContent;
        apiClient.updateChapter(state.activeProjectId, state.currentChapterId, { content: newFullContent })
          .then(() => refreshActiveContent())
          .catch(dbErr => {
            console.error('Failed to sync mock content to DB:', dbErr);
          });
      }

      helpers.showToast('已使用本地兜底继续创作。');
    });
}

// ==========================================================================
// 8. Bootstrap Editor Hook (缂栬緫鍣ㄥ惎鍔ㄩ挬瀛?
// ==========================================================================

export function sendCustomInstruction() {
  const chatInput = document.getElementById('chatInput');
  if (!chatInput) return;
  const text = chatInput.value.trim();
  if (!text) return;

  if (!state?.activeProjectId) {
    helpers.showToast('请先选择或创建项目，再进入写作台。');
    return;
  }

  saveState();
  chatInput.value = '';
  document.querySelectorAll('.branch-choice-card').forEach((card) => {
    card.style.pointerEvents = 'none';
    card.style.opacity = '0.6';
  });

  appendUserMessage(text);
  showAiTypingLoader();

  const chapter = getCurrentChapter(state);
  const activeBody = document.querySelector('.body-list .body-node.active');
  const sectionNum = activeBody ? activeBody.getAttribute('data-section') : `${chapter?.chapter_number || 1}.1`;
  const prompt = chapter
    ? `根据用户输入继续创作：${text}\n\n当前章节：${chapter.title || ''}\n\n当前大纲：\n${chapter.outline || ''}\n\n当前正文：\n${chapter.content || ''}`
    : `根据用户输入继续创作：${text}`;

  apiClient.agentChat({
    projectId: state.activeProjectId,
    message: prompt,
    conversationId: state.activeConversationId || null,
    bookType: getActiveBookType(),
    writingStyle: getActiveWritingStyle(),
    ragNotes: dashboardState.selectedRagNotes || []
  })
    .then((res) => {
      removeAiTypingLoader();
      if (res?.conversation?.id) {
        state.activeConversationId = res.conversation.id;
      }
      if (res?.artifact) {
        renderArtifactMessage(res.artifact);
        refreshApprovalHistoryPanel();
        document.dispatchEvent(new CustomEvent('dashboard-context-refresh'));
        return;
      }
      const generatedText = res?.assistant_message?.content || res?.content || '';
      if (!generatedText) {
        appendAgentMessage('这次没有收到可展示的生成结果，请稍后重试。');
        return;
      }

      appendAgentMessage(generatedText);
      if (chapter) {
        const sectionText = extractSection(chapter.content, sectionNum);
        const sectionTitle = activeBody?.textContent || `${sectionNum} 正文片段`;
        const nextSection = sectionText
          ? `${sectionText}\n\n${generatedText}`
          : `### ${sectionTitle}\n\n${generatedText}`;
        const nextContent = replaceSection(chapter.content, sectionNum, nextSection);
        chapter.content = nextContent;
        apiClient.updateChapter(state.activeProjectId, chapter.id, { content: nextContent })
          .then(() => {
            refreshActiveContent();
            document.dispatchEvent(new CustomEvent('dashboard-context-refresh'));
            helpers.showToast('AI 生成内容已写入当前章节。');
          })
          .catch((err) => {
            console.error('Failed to sync AI content to chapter:', err);
            helpers.showToast('生成成功，但写入章节失败，请稍后重试。');
          });
      }
    })
    .catch((err) => {
      console.error('AI generation failed:', err);
      removeAiTypingLoader();
      appendAgentMessage('AI 服务暂时不可用，本次没有写入内容。');
      helpers.showToast('AI 服务暂时不可用，请稍后重试。');
    });
}

export function initEditor(globalState, uiHelpers) {
  state = globalState;
  helpers = uiHelpers;
  
  // Bind undo button
  const btnUndo = document.getElementById('btnUndo');
  if (btnUndo) {
    btnUndo.disabled = true;
    btnUndo.addEventListener('click', () => {
      if (state.stateStack.length === 0) {
        helpers.showToast('没有可回滚的剧情历史。');
        return;
      }
      
      const chatHtml = document.getElementById('chatThread').innerHTML;
      const focusText = document.getElementById('focusTextContent').textContent;
      const focusTitle = document.getElementById('focusChapterName').textContent;
      const moodBadge = document.getElementById('focusMoodBadge').textContent;
      const conflictBadge = document.getElementById('focusConflictBadge').textContent;
      
      state.redoStack.push({
        chatHtml,
        focusText,
        focusTitle,
        moodBadge,
        conflictBadge
      });
      
      const prevState = state.stateStack.pop();
      
      document.getElementById('chatThread').innerHTML = prevState.chatHtml;
      document.getElementById('focusTextContent').textContent = prevState.focusText;
      document.getElementById('focusChapterName').textContent = prevState.focusTitle;
      document.getElementById('focusMoodBadge').textContent = prevState.moodBadge;
      document.getElementById('focusConflictBadge').textContent = prevState.conflictBadge;
      
      bindChoiceCards();
      bindArtifactActionButtons();
      bindArtifactDetailButtons();
      
      btnUndo.disabled = state.stateStack.length === 0;
      const btnRedo = document.getElementById('btnRedo');
      if (btnRedo) btnRedo.disabled = false;
      
      helpers.showToast('已回滚到上一步剧情分支。');
    });
  }

  // Bind redo button
  const btnRedo = document.getElementById('btnRedo');
  if (btnRedo) {
    btnRedo.disabled = true;
    btnRedo.addEventListener('click', () => {
      if (state.redoStack.length === 0) {
        helpers.showToast('已经是最新进度，无法重做。');
        return;
      }
      
      const chatHtml = document.getElementById('chatThread').innerHTML;
      const focusText = document.getElementById('focusTextContent').textContent;
      const focusTitle = document.getElementById('focusChapterName').textContent;
      const moodBadge = document.getElementById('focusMoodBadge').textContent;
      const conflictBadge = document.getElementById('focusConflictBadge').textContent;
      
      state.stateStack.push({
        chatHtml,
        focusText,
        focusTitle,
        moodBadge,
        conflictBadge
      });
      
      const nextState = state.redoStack.pop();
      
      document.getElementById('chatThread').innerHTML = nextState.chatHtml;
      document.getElementById('focusTextContent').textContent = nextState.focusText;
      document.getElementById('focusChapterName').textContent = nextState.focusTitle;
      document.getElementById('focusMoodBadge').textContent = nextState.moodBadge;
      document.getElementById('focusConflictBadge').textContent = nextState.conflictBadge;
      
      bindChoiceCards();
      bindArtifactActionButtons();
      bindArtifactDetailButtons();
      
      const btnUndo = document.getElementById('btnUndo');
      if (btnUndo) btnUndo.disabled = false;
      btnRedo.disabled = state.redoStack.length === 0;
      
      helpers.showToast('已重做到下一步剧情分支。');
    });
  }

  // Bind focus card manual edit toggles
  const btnEditFocus = document.getElementById('btnEditFocus');
  const focusTextContent = document.getElementById('focusTextContent');
  const focusTextTextarea = document.getElementById('focusTextTextarea');
  const btnEditText = btnEditFocus ? btnEditFocus.querySelector('.btn-edit-text') : null;
  const btnEditIcon = btnEditFocus ? btnEditFocus.querySelector('.btn-edit-icon') : null;
  
  if (btnEditFocus && focusTextContent && focusTextTextarea) {
    btnEditFocus.addEventListener('click', () => {
      if (focusTextTextarea.style.display === 'none') {
        // Toggle Edit Mode
        focusTextTextarea.value = focusTextContent.textContent;
        focusTextContent.style.display = 'none';
        focusTextTextarea.style.display = 'block';
        if (btnEditText) btnEditText.textContent = '淇濆瓨';
        if (btnEditIcon) btnEditIcon.innerHTML = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>`;
        focusTextTextarea.focus();
      } else {
        // Toggle Save
        const val = focusTextTextarea.value.trim();
        if (val !== '') {
          saveState(); // Commit state before overwrite
          focusTextContent.textContent = val;
          
          if (state && state.activeProjectId && state.currentChapterId) {
            const activeBody = document.querySelector('.body-list .body-node.active');
            const activeLeaf = document.querySelector('.outline-tree .tree-node.leaf.active');
            const chapter = state.chapters.find(c => c.id === state.currentChapterId);
            
            if (chapter) {
              if (activeBody) {
                // Section body content editing
                const sectionNum = activeBody.getAttribute('data-section');
                const newSectionContent = `### ${sectionNum} ${activeBody.textContent}\n\n${val}`;
                const newFullContent = replaceSection(chapter.content, sectionNum, newSectionContent);
                chapter.content = newFullContent;
                apiClient.updateChapter(state.activeProjectId, state.currentChapterId, { content: newFullContent })
                  .then(() => {
                    refreshActiveContent();
      helpers.showToast('章节正文已同步保存。');
                  })
                  .catch(err => {
                    console.error("Failed to save chapter content:", err);
                    helpers.showToast('保存失败，已缓存到本地。');
                  });
              } else if (activeLeaf) {
                // Outline editing
                chapter.outline = val;
                apiClient.updateChapter(state.activeProjectId, state.currentChapterId, { outline: val })
                  .then(() => {
                    refreshActiveContent();
      helpers.showToast('章节大纲已同步保存。');
                  })
                  .catch(err => {
                    console.error("Failed to save chapter outline:", err);
                    helpers.showToast('保存失败，已缓存到本地。');
                  });
              }
            }
          } else {
            helpers.showToast('当前焦点正文已更新。');
          }
        }
        focusTextContent.style.display = 'block';
        focusTextTextarea.style.display = 'none';
        if (btnEditText) btnEditText.textContent = '缂栬緫';
        if (btnEditIcon) btnEditIcon.innerHTML = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`;
      }
    });
  }

  // Bind custom input send button and keys
  const btnSendMessage = document.getElementById('btnSendMessage');
  if (btnSendMessage) {
    btnSendMessage.addEventListener('click', sendCustomInstruction);
  }
  const chatInput = document.getElementById('chatInput');
  if (chatInput) {
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendCustomInstruction();
      }
    });
  }
  
  // Set default text contents in reader pane
  const initialOutlineContent = document.getElementById('outlineSourceContent');
  const initialBodyContent = document.getElementById('bodySourceContent');
  if (initialOutlineContent) renderReaderParagraphs(initialOutlineContent, emptyWorkbenchText.noOutline);
  if (initialBodyContent) renderReaderParagraphs(initialBodyContent, emptyWorkbenchText.noBody);

  ensureApprovalHistoryPanel();
  refreshApprovalHistoryPanel();
  bindChoiceCards();
  bindArtifactActionButtons();
  bindArtifactDetailButtons();
}





