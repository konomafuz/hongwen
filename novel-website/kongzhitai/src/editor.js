/* ==========================================================================
   萤火写作 · 写作台控制层
   ========================================================================== */

import * as apiClient from './services/api.js';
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
let activeConversationId = null;
let activeChapterNumber = null;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function notify(message, type = 'info') {
  if (helpers?.showToast) {
    helpers.showToast(message, type);
    return;
  }
  console[type === 'error' ? 'error' : 'log'](message);
}

function byId(id) {
  return document.getElementById(id);
}

function setIfExists(id, value) {
  const el = byId(id);
  if (el) el.textContent = value;
}

function htmlIfExists(id, value) {
  const el = byId(id);
  if (el) el.innerHTML = value;
}

function renderEmpty(container, text) {
  if (!container) return;
  container.innerHTML = `
    <div class="yh-empty-state">
      ${escapeHtml(text)}
    </div>
  `;
}

function sortedVolumes() {
  return [...(state?.volumes || [])].sort((a, b) => {
    const an = Number(a.volume_number) || 0;
    const bn = Number(b.volume_number) || 0;
    return an - bn;
  });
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

function activeProjectId() {
  return state?.activeProjectId || state?.currentProject?.id || dashboardState.currentProject?.id || null;
}

function activeProject() {
  return state?.activeProject || state?.currentProject || dashboardState.currentProject || null;
}

function activeWorkflowId() {
  return activeProject()?.workflow_id || dashboardState.selectedWorkflowId || 'official_guided_novel';
}

function getActiveChapter() {
  const chapter = activeChapterNumber
    ? getChapterByNumber(state, activeChapterNumber)
    : getCurrentChapter(state);
  return chapter || sortedChapters()[0] || buildEmptyChapterView();
}

function refreshLocalChapter(updatedChapter) {
  if (!updatedChapter?.id || !Array.isArray(state?.chapters)) return;
  state.chapters = state.chapters.map((chapter) => (
    chapter.id === updatedChapter.id ? { ...chapter, ...updatedChapter } : chapter
  ));
}

function buildSectionsFromContent(chapter) {
  const content = String(chapter?.content || chapter?.outline || '');
  const matches = [...content.matchAll(/^###\s*(\d+(?:\.\d+)?)\s*([^\n]*)/gm)];
  if (matches.length) {
    return matches.slice(0, 8).map((match, index) => ({
      section: match[1],
      title: match[2]?.trim() || `小节 ${index + 1}`
    }));
  }
  const num = Number(chapter?.chapter_number) || 1;
  return [{ section: `${num}.1`, title: '正文片段' }];
}

function buildChapterText(chapter) {
  const outline = String(chapter?.outline || '').trim();
  const content = String(chapter?.content || '').trim();
  if (content) return content;
  if (outline) return outline;
  return '';
}

function textFromArtifact(artifact) {
  const payload = artifact?.payload || {};
  if (typeof payload === 'string') return payload;
  if (payload.content) return payload.content;
  if (payload.markdown) return payload.markdown;
  if (payload.text) return payload.text;
  if (Array.isArray(payload.candidates)) {
    return payload.candidates.map((item, index) => {
      const label = item.key || item.title || `方案 ${index + 1}`;
      return `### ${label}\n${item.content || item.summary || ''}`;
    }).join('\n\n');
  }
  return JSON.stringify(payload, null, 2);
}

function getChatContainer() {
  return byId('chatMessages')
    || byId('aiChatMessages')
    || byId('chatThread')
    || document.querySelector('[data-agent-messages]')
    || document.querySelector('.chat-messages');
}

function getInputElement() {
  return byId('aiInput')
    || byId('agentInput')
    || byId('customInstructionInput')
    || byId('messageInput')
    || document.querySelector('[data-agent-input]')
    || document.querySelector('textarea');
}

function getSendButton() {
  return byId('btnSendMessage')
    || byId('btnSendAi')
    || byId('btnAgentSend')
    || document.querySelector('[data-agent-send]');
}

export function renderReaderParagraphs(container, text) {
  if (!container) return;
  const raw = String(text || '').trim();
  if (!raw) {
    renderEmpty(container, '暂无正文内容。确认 Agent 产物后会写入这里。');
    return;
  }
  container.innerHTML = raw
    .split(/\n{2,}|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p class="reader-paragraph">${escapeHtml(line)}</p>`)
    .join('');
}

export function renderCharacters() {
  const grid = byId('charactersGrid');
  if (!grid) return;
  const list = getWorkbenchViewModel(state).characters || [];
  if (!list.length) {
    renderEmpty(grid, '暂无人物设定。先运行“核心设定”步骤生成角色关系。');
    return;
  }
  grid.innerHTML = list.map((item) => `
    <article class="character-card">
      <div class="character-card__head">
        <span class="character-card__avatar">${escapeHtml(item.avatar || '人')}</span>
        <div>
          <strong>${escapeHtml(item.name || '未命名角色')}</strong>
          <small>${escapeHtml(item.role || '角色')}</small>
        </div>
      </div>
      <p>${escapeHtml(item.desc || item.description || '暂无描述')}</p>
      <span class="character-card__status">${escapeHtml(item.status || '待完善')}</span>
    </article>
  `).join('');
}

export function renderWorldview() {
  const data = getWorkbenchViewModel(state).worldview || {};
  const factionsContainer = byId('viewFactionsContainer');
  const rulesContainer = byId('viewRulesContainer');

  if (factionsContainer) {
    const factions = data.factions || [];
    if (!factions.length) {
      renderEmpty(factionsContainer, '暂无世界观阵营。');
    } else {
      factionsContainer.innerHTML = factions.map((item) => `
        <article class="yh-mini-card">
          <strong>${escapeHtml(item.name || '未命名阵营')}</strong>
          <span>${escapeHtml(item.role || '关系待定')}</span>
          <p>${escapeHtml(item.desc || item.description || '')}</p>
        </article>
      `).join('');
    }
  }

  if (rulesContainer) {
    const rules = data.rules || [];
    if (!rules.length) {
      renderEmpty(rulesContainer, '暂无世界规则。');
    } else {
      rulesContainer.innerHTML = rules.map((rule) => `<li>${escapeHtml(rule)}</li>`).join('');
    }
  }
}

export function renderConflicts() {
  const container = byId('conflictsContainer');
  if (!container) return;
  const list = getWorkbenchViewModel(state).conflicts || [];
  if (!list.length) {
    renderEmpty(container, '暂无冲突体系。生成设定后可在这里查看主线矛盾。');
    return;
  }
  container.innerHTML = list.map((item) => `
    <article class="yh-mini-card">
      <div class="yh-card-row">
        <strong>${escapeHtml(item.title || item.name || '未命名冲突')}</strong>
        <span>${escapeHtml(item.status || '待推进')}</span>
      </div>
      <p>${escapeHtml(item.desc || item.description || '')}</p>
      <small>冲突强度：${escapeHtml(item.intensity || '待评估')}%</small>
    </article>
  `).join('');
}

export function renderEmotions() {
  const container = byId('emotionsContainer');
  if (!container) return;
  const list = getWorkbenchViewModel(state).emotions || [];
  if (!list.length) {
    renderEmpty(container, '暂无情感线。生成角色关系后会同步到这里。');
    return;
  }
  container.innerHTML = list.map((item) => `
    <article class="yh-mini-card">
      <div class="yh-card-row">
        <strong>${escapeHtml(item.pair || item.title || '关系线')}</strong>
        <span>${escapeHtml(item.stage || item.status || '待推进')}</span>
      </div>
      <p>${escapeHtml(item.dynamic || item.desc || item.description || '')}</p>
    </article>
  `).join('');
}

export function updateSidebarTree() {
  const tree = byId('outlineTree') || document.querySelector('.outline-tree');
  if (!tree) return;

  const volumes = sortedVolumes();
  const chapters = sortedChapters();
  if (!volumes.length && !chapters.length) {
    renderEmpty(tree, '还没有章节。确认章节大纲后会自动生成章节树。');
    return;
  }

  const grouped = volumes.length
    ? volumes.map((volume, index) => ({
        title: volume.title || `第 ${volume.volume_number || index + 1} 卷`,
        chapters: chapters.filter((chapter) => (
          chapter.volume_id === volume.id
          || Number(chapter.volume_number) === Number(volume.volume_number)
        ))
      }))
    : [{ title: '未分卷章节', chapters }];

  tree.innerHTML = grouped.map((group) => `
    <section class="outline-group">
      <button class="outline-group__title" type="button">${escapeHtml(group.title)}</button>
      <div class="outline-group__chapters">
        ${group.chapters.map((chapter, index) => `
          <button class="outline-node${Number(chapter.chapter_number) === Number(activeChapterNumber) ? ' is-active' : ''}"
            type="button"
            data-chapter-number="${escapeHtml(chapter.chapter_number || index + 1)}">
            <span>${escapeHtml(chapterLabel(chapter, index))}</span>
            <small>${escapeHtml(chapter.status || '待创作')}</small>
          </button>
        `).join('')}
      </div>
    </section>
  `).join('');

  tree.querySelectorAll('[data-chapter-number]').forEach((button) => {
    button.addEventListener('click', () => {
      updateChapterContent(button.dataset.chapterNumber, button.textContent.trim());
    });
  });

  renderProductTree();
}

let activeProductTab = 'outline';
let activeSettingsPane = null;

export function renderProductTree() {
  const list = byId('productTreeList');
  if (!list) return;
  list.innerHTML = activeProductTab === 'outline'
    ? renderOutlineTreeNodes()
    : renderSettingsTreeNodes();
  bindProductTreeNodes();
}

function renderOutlineTreeNodes() {
  const volumes = sortedVolumes();
  const chapters = sortedChapters();
  if (!volumes.length && !chapters.length) {
    return '<div class="product-tree-empty">还没有章节。确认章节大纲后自动生成。</div>';
  }
  const grouped = volumes.length
    ? volumes.map((volume, index) => ({
        title: volume.title || volume.volume_title || `第 ${volume.volume_number || index + 1} 卷`,
        chapters: chapters.filter((chapter) => (
          chapter.volume_id === volume.id
          || Number(chapter.volume_number) === Number(volume.volume_number)
        ))
      }))
    : [{ title: '未分卷章节', chapters }];
  return grouped.map((group) => `
    <div class="product-tree-group">
      <button class="product-tree-group__title" type="button">${escapeHtml(group.title)}</button>
      ${group.chapters.map((chapter, index) => `
        <button class="product-tree-node${Number(chapter.chapter_number) === Number(activeChapterNumber) ? ' is-active' : ''}"
          type="button"
          data-tree-action="chapter"
          data-chapter-number="${escapeHtml(chapter.chapter_number || index + 1)}">
          <span>${escapeHtml(chapterLabel(chapter, index))}</span>
          <small>${escapeHtml(chapter.status || '待创作')}</small>
        </button>
      `).join('')}
    </div>
  `).join('');
}

function renderSettingsTreeNodes() {
  const vm = getWorkbenchViewModel(state);
  const items = [
    { key: 'characters', label: '角色', count: (vm.characters || []).length },
    { key: 'worldview', label: '世界观', count: (vm.worldview?.factions || []).length + (vm.worldview?.rules || []).length },
    { key: 'conflicts', label: '冲突', count: (vm.conflicts || []).length },
    { key: 'emotions', label: '情感', count: (vm.emotions || []).length }
  ];
  return items.map((item) => `
    <div class="product-tree-group">
      <button class="product-tree-node${activeSettingsPane === item.key ? ' is-active' : ''}"
        type="button"
        data-tree-action="settings"
        data-settings-key="${escapeHtml(item.key)}">
        <span>${escapeHtml(item.label)}（${item.count}）</span>
      </button>
    </div>
  `).join('');
}

function bindProductTreeNodes() {
  const list = byId('productTreeList');
  if (!list) return;
  list.querySelectorAll('[data-tree-action="chapter"]').forEach((button) => {
    button.addEventListener('click', () => {
      showProductContent('body');
      updateChapterContent(button.dataset.chapterNumber, button.textContent.trim());
      renderProductTree();
    });
  });
  list.querySelectorAll('[data-tree-action="settings"]').forEach((button) => {
    button.addEventListener('click', () => {
      activeSettingsPane = button.dataset.settingsKey;
      showSettingsPane(activeSettingsPane);
      renderProductTree();
    });
  });
}

function showProductContent(mode) {
  const pane = byId('productContentPane');
  const settingsView = byId('productSettingsView');
  if (!pane) return;
  const bodyEls = Array.from(pane.children).filter((el) => el !== settingsView);
  if (mode === 'settings') {
    bodyEls.forEach((el) => { el.style.display = 'none'; });
    if (settingsView) settingsView.style.display = '';
  } else {
    bodyEls.forEach((el) => { el.style.display = ''; });
    if (settingsView) settingsView.style.display = 'none';
  }
}

function showSettingsPane(key) {
  showProductContent('settings');
  const panes = {
    characters: 'settingsCharactersPane',
    worldview: 'settingsWorldviewPane',
    conflicts: 'settingsConflictsPane',
    emotions: 'settingsEmotionsPane'
  };
  Object.entries(panes).forEach(([k, id]) => {
    const el = byId(id);
    if (el) el.style.display = k === key ? '' : 'none';
  });
  if (key === 'characters') renderCharacters();
  else if (key === 'worldview') renderWorldview();
  else if (key === 'conflicts') renderConflicts();
  else if (key === 'emotions') renderEmotions();
}

export function bindProductTreeTabs() {
  const tabs = document.querySelectorAll('[data-product-tab]');
  tabs.forEach((tab) => {
    if (tab.dataset.bound === 'true') return;
    tab.dataset.bound = 'true';
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      activeProductTab = tab.dataset.productTab;
      renderProductTree();
    });
  });
}

export function selectSettingsPane(key) {
  activeSettingsPane = key;
  activeProductTab = 'settings';
  document.querySelectorAll('[data-product-tab]').forEach((t) => {
    t.classList.toggle('active', t.dataset.productTab === 'settings');
  });
  showSettingsPane(key);
  renderProductTree();
}

export function refreshActiveContent() {
  const chapter = getActiveChapter();
  const chapterNum = Number(chapter?.chapter_number) || 1;
  updateChapterContent(chapterNum, chapter?.title || '');
}

export function updateChapterContent(chapterNum, title = '') {
  activeChapterNumber = Number(chapterNum) || 1;
  if (state) state.activeChapterNumber = activeChapterNumber;

  const chapter = getChapterByNumber(state, activeChapterNumber) || getActiveChapter();
  const view = chapter?.id ? {
    name: chapterLabel(chapter),
    mood: chapter.status || '待创作',
    conflict: chapter.word_count ? `${chapter.word_count} 字` : '待统计',
    content: buildChapterText(chapter)
  } : buildEmptyChapterView();

  setIfExists('focusChapterName', title || view.name);
  setIfExists('focusMoodBadge', view.mood);
  setIfExists('focusConflictBadge', view.conflict);
  htmlIfExists('outlineOriginalText', escapeHtml(chapter?.outline || '暂无章节大纲。'));
  renderReaderParagraphs(byId('bodyOriginalText'), view.content);
  renderReaderParagraphs(byId('readerContent'), view.content);

  const sections = byId('sectionList');
  if (sections) {
    sections.innerHTML = buildSectionsFromContent(chapter).map((section) => `
      <button type="button" class="section-node" data-section-number="${escapeHtml(section.section)}">
        ${escapeHtml(section.section)} ${escapeHtml(section.title)}
      </button>
    `).join('');
    sections.querySelectorAll('[data-section-number]').forEach((button) => {
      button.addEventListener('click', () => updateSectionContent(button.dataset.sectionNumber, button.textContent.trim()));
    });
  }

  updateSidebarTree();
}

export function updateSectionContent(sectionNum, title = '') {
  const chapter = getActiveChapter();
  const sectionText = getSectionText(chapter, sectionNum) || buildChapterText(chapter);
  setIfExists('focusChapterName', title || `第 ${sectionNum} 节`);
  renderReaderParagraphs(byId('bodyOriginalText'), sectionText);
  renderReaderParagraphs(byId('readerContent'), sectionText);
}

export function showConceptView() {
  const project = activeProject();
  const settings = state?.settings || dashboardState.currentSettings || {};
  showProductContent('body');
  setIfExists('focusChapterName', '项目设定');
  setIfExists('focusMoodBadge', project?.book_type || '创作类型待定');
  setIfExists('focusConflictBadge', settings?.updated_at ? '已保存' : '待完善');
  const text = settings?.raw_content || settings?.core_concept || '暂无项目设定。运行“核心设定”步骤后会写入这里。';
  renderReaderParagraphs(byId('bodyOriginalText'), text);
  renderReaderParagraphs(byId('readerContent'), text);
}

export function restoreChapterView() {
  refreshActiveContent();
}

function renderCandidateButtons(artifact) {
  const candidates = artifact?.payload?.candidates;
  if (!Array.isArray(candidates) || !candidates.length) return '';
  return `
    <div class="agent-artifact__candidates">
      ${candidates.map((item, index) => `
        <button class="agent-choice-card"
          type="button"
          data-artifact-action="select"
          data-artifact-id="${escapeHtml(artifact.id)}"
          data-candidate-key="${escapeHtml(item.key || String(index + 1))}">
          <strong>${escapeHtml(item.title || item.key || `方案 ${index + 1}`)}</strong>
          <span>${escapeHtml(item.summary || item.content || '').slice(0, 80)}</span>
        </button>
      `).join('')}
    </div>
  `;
}

function renderArtifactMessage(artifact) {
  if (!artifact?.id) return '';
  return `
    <article class="agent-artifact" data-artifact-id="${escapeHtml(artifact.id)}">
      <div class="agent-artifact__head">
        <span>${escapeHtml(artifact.title || 'Agent 产物')}</span>
        <small>${escapeHtml(artifact.status || '待确认')}</small>
      </div>
      <pre class="agent-artifact__body">${escapeHtml(textFromArtifact(artifact))}</pre>
      ${renderCandidateButtons(artifact)}
      <div class="agent-artifact__actions">
        <button type="button" data-artifact-action="confirm" data-artifact-id="${escapeHtml(artifact.id)}">确认写入项目</button>
        <button type="button" data-artifact-action="reject" data-artifact-id="${escapeHtml(artifact.id)}">退回重写</button>
      </div>
    </article>
  `;
}

export function appendUserMessage(text) {
  const container = getChatContainer();
  if (!container) return;
  const node = document.createElement('div');
  node.className = 'chat-message chat-message--user';
  node.innerHTML = `<p>${escapeHtml(text)}</p>`;
  container.appendChild(node);
  scrollToBottom();
}

export function appendAgentMessage(text, artifact = null) {
  const container = getChatContainer();
  if (!container) return;
  const node = document.createElement('div');
  node.className = 'chat-message chat-message--agent';
  node.innerHTML = `
    <p>${escapeHtml(text || 'Agent 已完成本步处理。')}</p>
    ${artifact ? renderArtifactMessage(artifact) : ''}
  `;
  container.appendChild(node);
  bindChoiceCards();
  scrollToBottom();
}

export function showAiTypingLoader() {
  const container = getChatContainer();
  if (!container || byId('aiTypingLoader')) return;
  const node = document.createElement('div');
  node.id = 'aiTypingLoader';
  node.className = 'chat-message chat-message--agent is-loading';
  node.textContent = 'Agent 正在整理上下文...';
  container.appendChild(node);
  scrollToBottom();
}

export function removeAiTypingLoader() {
  byId('aiTypingLoader')?.remove();
}

export function scrollToBottom() {
  const container = getChatContainer();
  if (container) container.scrollTop = container.scrollHeight;
}

function agentErrorMessage(error, fallback = 'Agent 调用失败，请稍后重试。') {
  if (error instanceof TypeError || /fetch/i.test(error?.message || '')) {
    return '后端服务没有连接上。请确认 FastAPI 已启动在 http://localhost:8000 后再生成设定。';
  }
  return error?.message || fallback;
}

async function runCoreSettingsFromSeed(button) {
  const projectId = activeProjectId();
  const seedPrompt = String(state?.projectSeed?.prompt || '').trim();
  if (!projectId) {
    notify('请先创建或打开一本书。', 'error');
    return;
  }
  if (!seedPrompt) {
    notify('没有找到首页带入的故事灵感。', 'error');
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = '正在生成设定...';
  }
  appendUserMessage('基于首页灵感生成核心设定');
  showAiTypingLoader();

  try {
    const result = await apiClient.createAgentRun({
      projectId,
      workflowId: activeWorkflowId(),
      stepKey: 'core_settings',
      input: {
        instruction: `根据用户在首页输入的灵感生成这本书的核心设定。\n\n用户灵感：${seedPrompt}`,
        source: 'home_prompt',
        prompt: seedPrompt,
        book_type: getActiveBookType(),
        writing_style: getActiveWritingStyle(),
        rag_notes: dashboardState.selectedRagNotes || []
      }
    });
    const artifact = await loadArtifactFromResult(result);
    appendAgentMessage(result?.output?.message || result?.message || '核心设定已生成，请确认后写入项目。', artifact);
    await refreshApprovalHistory();
  } catch (error) {
    appendAgentMessage(agentErrorMessage(error, '核心设定生成失败，请稍后重试。'));
  } finally {
    removeAiTypingLoader();
    if (button) {
      button.disabled = false;
      button.textContent = '生成核心设定';
    }
  }
}

function renderHomeSeedGuide() {
  const container = getChatContainer();
  const seedPrompt = String(state?.projectSeed?.prompt || '').trim();
  if (!container || !seedPrompt || container.querySelector('[data-home-seed-guide="true"]')) return;

  const node = document.createElement('div');
  node.className = 'chat-message chat-message--agent yh-home-seed-guide';
  node.dataset.homeSeedGuide = 'true';
  node.innerHTML = `
    <p>已带入你的首页灵感：</p>
    <blockquote>${escapeHtml(seedPrompt.slice(0, 220))}${seedPrompt.length > 220 ? '...' : ''}</blockquote>
    <p>建议先生成核心设定，确认后再推进分卷、章节和正文。</p>
    <button class="yh-button-green" type="button" data-agent-guide-action="generate-core-settings">生成核心设定</button>
  `;
  container.appendChild(node);
  node.querySelector('[data-agent-guide-action="generate-core-settings"]')?.addEventListener('click', (event) => {
    runCoreSettingsFromSeed(event.currentTarget);
  });
  scrollToBottom();
}

async function loadArtifactFromResult(result) {
  const artifact = result?.artifact || result?.output?.artifact || null;
  const artifactId = artifact?.id || result?.artifact_id || result?.output?.artifact_id;
  if (artifact?.id) return artifact;
  if (!artifactId) return null;
  try {
    return await apiClient.getArtifact(artifactId);
  } catch (error) {
    console.warn('读取 Agent 产物失败', error);
    return null;
  }
}

async function followAutoNext(meta) {
  const runId = meta?.auto_next_run_id || meta?.next_run_id;
  if (!runId) return;
  try {
    const run = await apiClient.getAgentRun(runId);
    const artifact = await loadArtifactFromResult(run);
    appendAgentMessage(run?.output?.message || '下一步已自动生成，请继续确认。', artifact);
  } catch (error) {
    notify('自动推进结果读取失败，可稍后在审批记录中继续处理。', 'error');
  }
}

async function handleArtifactAction(button) {
  const artifactId = button.dataset.artifactId;
  const action = button.dataset.artifactAction;
  if (!artifactId || !action) return;

  button.disabled = true;
  try {
    let result = null;
    let wroteToProject = false;
    if (action === 'select') {
      result = await apiClient.selectArtifactCandidate(artifactId, button.dataset.candidateKey);
      notify('已选择候选方案并写入项目。', 'success');
      wroteToProject = true;
    } else if (action === 'confirm') {
      result = await apiClient.confirmArtifact(artifactId);
      notify('产物已确认并写入项目。', 'success');
      wroteToProject = true;
    } else if (action === 'reject') {
      const feedback = window.prompt('请写下退回重写的要求：', '请增强冲突、减少空泛表达。');
      if (!feedback) return;
      result = await apiClient.rejectArtifact(artifactId, feedback);
      notify('已退回重写。', 'success');
    }

    const artifact = await loadArtifactFromResult(result);
    if (artifact) appendAgentMessage(result?.message || '已生成新的待确认产物。', artifact);
    await followAutoNext(result?.meta);
    await refreshApprovalHistory();

    if (wroteToProject && typeof helpers?.reloadProjectData === 'function') {
      await helpers.reloadProjectData();
    }
  } catch (error) {
    notify(error.message || '产物处理失败，请稍后重试。', 'error');
  } finally {
    button.disabled = false;
  }
}

export function bindChoiceCards() {
  document.querySelectorAll('[data-artifact-action]:not([data-bound="true"])').forEach((button) => {
    button.dataset.bound = 'true';
    button.addEventListener('click', () => handleArtifactAction(button));
  });
}

export async function refreshApprovalHistory() {
  const listEl = byId('approvalHistoryList');
  if (!listEl) return;

  const projectId = activeProjectId();
  if (!projectId) {
    renderEmpty(listEl, '打开项目后可查看待审批产物。');
    return;
  }

  listEl.innerHTML = '<div class="yh-empty-state">正在读取审批记录...</div>';
  try {
    const items = await apiClient.getApprovalRequests(projectId);
    if (!Array.isArray(items) || !items.length) {
      renderEmpty(listEl, '暂无待审批产物。');
      return;
    }
    listEl.innerHTML = items.map((item) => `
      <button type="button" class="approval-item" data-artifact-id="${escapeHtml(item.artifact_id || '')}">
        <span>${escapeHtml(item.title || item.step_key || '待确认产物')}</span>
        <small>${escapeHtml(item.status || 'pending')}</small>
      </button>
    `).join('');
  } catch (error) {
    renderEmpty(listEl, error.message || '审批记录读取失败。');
  }
}

async function saveActiveChapterContent() {
  const projectId = activeProjectId();
  const chapter = getActiveChapter();
  const editor = byId('bodyOriginalText');
  if (!projectId || !chapter?.id || !editor) return;
  const content = editor.innerText || editor.textContent || '';
  if (!content.trim()) return;
  const updated = await apiClient.updateChapter(projectId, chapter.id, { content });
  refreshLocalChapter(updated);
  notify('章节内容已保存。', 'success');
}

export async function sendCustomInstruction() {
  const input = getInputElement();
  const message = String(input?.value || '').trim();
  const projectId = activeProjectId();

  if (!projectId) {
    notify('请先打开或创建一个项目。', 'error');
    return;
  }
  if (!message) {
    notify('请输入你想让 Agent 处理的任务。', 'error');
    return;
  }

  appendUserMessage(message);
  if (input) input.value = '';
  showAiTypingLoader();

  try {
    const result = await apiClient.agentChat({
      projectId,
      message,
      conversationId: activeConversationId,
      workflowId: activeWorkflowId(),
      bookType: getActiveBookType(),
      writingStyle: getActiveWritingStyle(),
      ragNotes: dashboardState.selectedRagNotes || []
    });
    activeConversationId = result?.conversation_id || activeConversationId;
    const artifact = await loadArtifactFromResult(result);
    appendAgentMessage(result?.message || result?.content || 'Agent 已完成处理。', artifact);
    await refreshApprovalHistory();
  } catch (error) {
    if (ENABLE_MOCK_FALLBACK) {
      appendAgentMessage(`内测模拟结果：${message}\n\n当前真实接口不可用，请检查后端服务或登录状态。`);
    } else {
      appendAgentMessage(error.message || 'Agent 调用失败，请稍后重试。');
    }
  } finally {
    removeAiTypingLoader();
  }
}

function bindEditorEvents() {
  const sendButton = getSendButton();
  if (sendButton && sendButton.dataset.bound !== 'true') {
    sendButton.dataset.bound = 'true';
    sendButton.addEventListener('click', sendCustomInstruction);
  }

  const input = getInputElement();
  if (input && input.dataset.bound !== 'true') {
    input.dataset.bound = 'true';
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        sendCustomInstruction();
      }
    });
  }

  byId('btnSaveChapter')?.addEventListener('click', () => {
    saveActiveChapterContent().catch((error) => notify(error.message || '保存失败。', 'error'));
  }, { once: false });

  document.querySelectorAll('[data-editor-route="concept"]').forEach((button) => {
    if (button.dataset.bound === 'true') return;
    button.dataset.bound = 'true';
    button.addEventListener('click', showConceptView);
  });
}

export function initEditor(globalState, uiHelpers = {}) {
  state = globalState;
  helpers = uiHelpers;
  activeChapterNumber = Number(state?.activeChapterNumber) || Number(getCurrentChapter(state)?.chapter_number) || 1;
  activeConversationId = state?.activeConversationId || null;

  bindEditorEvents();
  bindChoiceCards();
  bindProductTreeTabs();
  updateSidebarTree();
  refreshActiveContent();
  renderProductTree();
  showProductContent('body');
  renderCharacters();
  renderWorldview();
  renderConflicts();
  renderEmotions();
  renderHomeSeedGuide();
  refreshApprovalHistory();
}
