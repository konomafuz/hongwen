import { loadProjectData, switchView, state, showToast } from './main.js';
import { exportWord, getProjectCount } from './services/api.js';
import {
  BOOK_TYPE_OPTIONS,
  STYLE_OPTIONS,
  addSelectedRagNote,
  copyDashboardWorkflow,
  createDashboardProject,
  dashboardState,
  getActiveBookType,
  getActiveWritingStyle,
  getArchivedProjects,
  getBookTypeLabel,
  getStyleLabel,
  hardDeleteDashboardProject,
  importDashboardLocalSkills,
  loadDashboardContext,
  loadDashboardProjects,
  loadDashboardTrends,
  loadDashboardWorkflows,
  restoreDashboardProject,
  runDashboardWorkflow,
  searchDashboardRag,
  toggleFavoriteInspiration,
  updateActiveProjectMeta,
  updateDashboardWorkflow,
  updateDashboardWorkflowStep
} from './dashboard-store.js';

const penImage = 'assets/images/pen-illustration.png';
let editingWorkflowId = '';
let editingStepKey = '';

function ensureView(id) {
  let view = document.getElementById(id);
  if (view) return view;
  const scrollView = document.querySelector('.editor-scroll-view');
  if (!scrollView) return null;
  view = document.createElement('div');
  view.className = 'workspace-view home-only yh-page-view';
  view.id = id;
  scrollView.appendChild(view);
  return view;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatTime(value) {
  if (!value) return '刚刚更新';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '最近更新';
  return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function trendGenderFromBookType(bookType = getActiveBookType()) {
  return bookType === 'male_novel' ? 'male' : 'female';
}

function interventionLabel(mode) {
  return {
    auto: '全自动',
    milestone: '关键节点确认',
    manual: '每步强确认'
  }[mode] || '关键节点确认';
}

async function loadProjectDataAndEnter(project) {
  state.activeProject = project;
  state.activeProjectId = project.id;
  document.body.dataset.yhRoute = 'studio';
  await loadProjectData(project.id, state.gender || 'female');
  switchView('viewWorkspace');
  document.body.classList.remove('layout-mode-home');
  document.body.classList.add('layout-mode-studio', 'layout-mode-writing');
  document.dispatchEvent(new CustomEvent('dashboard-context-refresh'));
}

async function renderBooksPage() {
  const view = ensureView('viewBooks');
  if (!view) return;
  if (dashboardState.projects.length === 0 && !dashboardState.errors.projects) {
    await loadDashboardProjects();
  }
  const books = dashboardState.projects.filter((item) => item.status !== 'archived');
  view.innerHTML = `
    <section class="yh-books-page">
      <header class="yh-page-hero">
        <div>
          <h1>我的书籍</h1>
          <p>这里是你的所有书和创作项目书架。打开一本书，就能继续进入写作台。</p>
          <div class="yh-filter-row">
            <button class="is-active" type="button">全部书籍</button>
            ${BOOK_TYPE_OPTIONS.map((item) => `<button type="button" data-book-filter="${item.value}">${item.label}</button>`).join('')}
          </div>
        </div>
        <img src="${penImage}" alt="">
      </header>
      ${dashboardState.errors.projects ? `<p class="yh-empty-text">书籍加载失败：${escapeHtml(dashboardState.errors.projects)}</p>` : ''}
      <section class="yh-panel">
        <header>
          <div><h2>书架</h2><span>${books.length} 本书</span></div>
          <button type="button" id="refreshBooks">刷新</button>
        </header>
        <div class="yh-workflow-grid" id="booksGrid">
          ${books.length === 0 && !dashboardState.errors.projects ? '<p class="yh-empty-text">还没有书，先从首页新写一本。</p>' : ''}
          ${books.map((book, index) => `
            <article class="yh-flow-card" data-book-card data-book-type="${escapeHtml(book.book_type)}">
              <img src="${index % 2 ? 'assets/images/robot.png' : 'assets/images/pen-illustration.png'}" alt="">
              <h3>${escapeHtml(book.title)}</h3>
              <p>${getBookTypeLabel(book.book_type)} / ${getStyleLabel(book.writing_style)} / ${formatTime(book.updated_at)}</p>
              <div class="yh-flow-meta">
                <span>${escapeHtml(book.status || 'drafting')}</span>
                <span>${escapeHtml(book.format || 'novel')}</span>
                <span>${escapeHtml(book.workflow_id || '默认 Skill')}</span>
              </div>
              <div class="yh-flow-actions">
                <button type="button" data-open-book="${escapeHtml(book.id)}">打开写作台</button>
                <button type="button" data-export-word="${escapeHtml(book.id)}">导出 Word</button>
              </div>
            </article>
          `).join('')}
        </div>
      </section>
    </section>
  `;
  view.querySelector('#refreshBooks')?.addEventListener('click', async () => {
    await loadDashboardProjects();
    await renderBooksPage();
  });
  view.querySelectorAll('[data-book-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      const type = button.dataset.bookFilter;
      view.querySelectorAll('[data-book-card]').forEach((card) => {
        card.style.display = card.dataset.bookType === type ? '' : 'none';
      });
    });
  });
  view.querySelectorAll('[data-open-book]').forEach((button) => {
    button.addEventListener('click', async () => {
      const book = dashboardState.projects.find((item) => String(item.id) === String(button.dataset.openBook));
      if (book) await loadProjectDataAndEnter(book);
    });
  });
  view.querySelectorAll('[data-export-word]').forEach((button) => {
    button.addEventListener('click', async () => {
      const projectId = button.dataset.exportWord;
      const originalText = button.textContent;
      button.disabled = true;
      button.textContent = '导出中...';
      try {
        await exportWord(projectId, true);
        showToast('Word 文档已开始下载。');
      } catch (error) {
        showToast(`导出失败：${error.message || '请稍后重试'}`);
      } finally {
        button.disabled = false;
        button.textContent = originalText;
      }
    });
  });
}

async function renderAnalyticsPage() {
  const view = ensureView('viewAnalytics');
  if (!view) return;
  if (dashboardState.projects.length === 0 && !dashboardState.errors.projects) {
    await loadDashboardProjects();
  }

  const projects = dashboardState.projects || [];
  const activeProjects = projects.filter((item) => item.status !== 'archived');
  const fallbackTotalWords = projects.reduce((total, item) => total + Number(item.word_count || item.total_word_count || 0), 0);
  let stats = {
    count: projects.length,
    total_word_count: fallbackTotalWords,
    daily_used: 0
  };

  try {
    const remoteStats = await getProjectCount();
    stats = {
      count: Number(remoteStats?.count ?? stats.count),
      total_word_count: Number(remoteStats?.total_word_count ?? stats.total_word_count),
      daily_used: Number(remoteStats?.daily_used ?? stats.daily_used)
    };
  } catch (error) {
    showToast('统计接口暂不可用，已使用本地书籍数据。');
  }

  const recentBooks = [...projects]
    .sort((a, b) => new Date(b.updated_at || 0) - new Date(a.updated_at || 0))
    .slice(0, 5);
  const typeEntries = Object.entries(projects.reduce((acc, item) => {
    const type = item.book_type || 'unknown';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {}));

  view.innerHTML = `
    <section class="yh-analytics-page">
      <header class="yh-slim-title">
        <div><h1>数据分析</h1><p>当前创作概览，基于已有书籍和使用数据统计。</p></div>
        <button type="button" id="refreshAnalytics">刷新</button>
      </header>
      <div class="yh-analytics-stats">
        ${[
          ['书籍总数', stats.count, '本'],
          ['总字数', stats.total_word_count, '字'],
          ['今日 Agent 生成', stats.daily_used, '次'],
          ['进行中书籍', activeProjects.length, '本']
        ].map(([label, value, unit]) => `
          <article class="yh-panel yh-analytics-card">
            <span>${label}</span>
            <strong>${Number(value || 0).toLocaleString('zh-CN')}</strong>
            <em>${unit}</em>
          </article>
        `).join('')}
      </div>
      <div class="yh-page-two-col yh-analytics-detail">
        <section class="yh-panel">
          <header><div><h2>最近更新</h2><span>最近 5 本书</span></div></header>
          <div class="yh-analytics-list">
            ${recentBooks.length === 0 ? '<p class="yh-empty-text">暂无书籍数据。</p>' : recentBooks.map((book) => `
              <article class="yh-analytics-row">
                <div><strong>${escapeHtml(book.title)}</strong><small>${getBookTypeLabel(book.book_type)} / ${escapeHtml(book.status || 'drafting')}</small></div>
                <time>${formatTime(book.updated_at)}</time>
              </article>
            `).join('')}
          </div>
        </section>
        <section class="yh-panel">
          <header><div><h2>类型分布</h2><span>${typeEntries.length} 类创作形式</span></div></header>
          <div class="yh-analytics-list">
            ${typeEntries.length === 0 ? '<p class="yh-empty-text">暂无类型分布。</p>' : typeEntries.map(([type, count]) => `
              <article class="yh-analytics-row">
                <div><strong>${getBookTypeLabel(type)}</strong><small>${Number(count).toLocaleString('zh-CN')} 本</small></div>
                <span>${Math.round((count / Math.max(projects.length, 1)) * 100)}%</span>
              </article>
            `).join('')}
          </div>
        </section>
      </div>
    </section>
  `;
  view.querySelector('#refreshAnalytics')?.addEventListener('click', renderAnalyticsPage);
}

async function renderWorkflowPage() {
  const view = ensureView('viewWorkflows');
  if (!view) return;
  if (!dashboardState.workflows.length && !dashboardState.errors.workflows) {
    await loadDashboardWorkflows();
  }
  const cards = dashboardState.workflows;
  const editing = cards.find((item) => item.id === editingWorkflowId) || null;
  const editingStep = editing?.steps?.find((item) => item.step_key === editingStepKey) || editing?.steps?.[0] || null;

  view.innerHTML = `
    <section class="yh-workflow-page">
      <header class="yh-page-hero">
        <div>
          <h1>工作流 Skill 插件中心</h1>
          <p>工作流只负责写书过程中的可插拔步骤：提示词、确认策略、候选数和自动推进。</p>
          <label class="yh-search"><span>⌕</span><input id="workflowSearchInput" placeholder="搜索 Skill 名称、用途或步骤"></label>
          <div class="yh-filter-row">
            ${['全部', '官方 Skill', '我的副本', '全自动', '关键确认', '强干预'].map((item, index) => `<button class="${index === 0 ? 'is-active' : ''}" type="button">${item}</button>`).join('')}
          </div>
        </div>
        <img src="${penImage}" alt="">
      </header>
      ${dashboardState.errors.workflows ? `<p class="yh-empty-text">工作流接口暂不可用：${escapeHtml(dashboardState.errors.workflows)}</p>` : ''}
      <section class="yh-panel yh-recommend-workflows">
        <header>
          <div><h2>可用写作 Skill</h2><span>运行后会创建 Agent Run，并按 Skill Step 生成 Artifact 与审批请求。</span></div>
          <button type="button" id="importLocalSkills">导入本地 Skill 模板</button>
        </header>
        <div class="yh-workflow-grid" id="workflowGrid">
          ${cards.length === 0 ? '<p class="yh-empty-text">还没有可用 Skill，请确认后端已初始化官方工作流。</p>' : ''}
          ${cards.map((card, index) => `
            <article class="yh-flow-card" data-workflow-card data-search="${escapeHtml(`${card.name} ${card.description || ''} ${(card.steps || []).map((step) => step.title).join(' ')}`)}">
              <img src="${index % 2 ? 'assets/images/robot.png' : 'assets/images/pen-illustration.png'}" alt="">
              <h3>${escapeHtml(card.name || card.id)}</h3>
              <p>${escapeHtml(card.description || '可执行写作流程')}</p>
              <div class="yh-flow-meta">
                <span>${(card.steps || []).length} 步</span>
                <span>${card.is_official ? '官方' : '我的 Skill'}</span>
                <span>${interventionLabel(card.intervention_mode)}</span>
              </div>
              <button type="button" data-workflow-run="${escapeHtml(card.id || '')}">立即运行</button>
              <button type="button" data-workflow-copy="${escapeHtml(card.id || '')}">复制为我的 Skill</button>
              <button type="button" data-workflow-edit="${escapeHtml(card.id || '')}" ${card.is_official ? 'disabled' : ''}>编辑提示词</button>
            </article>
          `).join('')}
        </div>
      </section>
      ${editing ? renderWorkflowEditor(editing, editingStep) : ''}
    </section>
  `;
  bindWorkflowPage(view, cards, editing, editingStep);
}

function renderWorkflowEditor(editing, editingStep) {
  return `
    <section class="yh-panel yh-workflow-editor">
      <header><div><h2>编辑 Skill</h2><span>${escapeHtml(editing.name)}</span></div><button type="button" id="closeWorkflowEditor">关闭</button></header>
      <div class="yh-editor-grid">
        <form id="workflowMetaForm" class="yh-goal-box">
          <label>名称</label>
          <input name="name" value="${escapeHtml(editing.name)}">
          <label>说明</label>
          <textarea name="description" rows="3">${escapeHtml(editing.description || '')}</textarea>
          <label>干预模式</label>
          <select name="intervention_mode">
            ${['auto', 'milestone', 'manual'].map((mode) => `<option value="${mode}" ${editing.intervention_mode === mode ? 'selected' : ''}>${interventionLabel(mode)}</option>`).join('')}
          </select>
          <button type="submit">保存 Skill</button>
        </form>
        <div class="yh-goal-box">
          <h3>步骤</h3>
          <div class="yh-step-list">${(editing.steps || []).map((step) => `<button type="button" class="${step.step_key === editingStep?.step_key ? 'is-active' : ''}" data-edit-step="${escapeHtml(step.step_key)}">${escapeHtml(step.title)}</button>`).join('')}</div>
        </div>
        ${editingStep ? `
          <form id="workflowStepForm" class="yh-goal-box yh-step-editor">
            <h3>${escapeHtml(editingStep.title)}</h3>
            <label>步骤标题</label>
            <input name="title" value="${escapeHtml(editingStep.title)}">
            <label>产物类型</label>
            <input name="artifact_kind" value="${escapeHtml(editingStep.artifact_kind || '')}">
            <label>候选数量</label>
            <input name="candidate_count" type="number" min="1" max="5" value="${Number(editingStep.candidate_count || 1)}">
            <label><input name="requires_confirmation" type="checkbox" ${editingStep.requires_confirmation ? 'checked' : ''}> 需要人工确认</label>
            <label>提示词模板</label>
            <textarea name="prompt_template" rows="10">${escapeHtml(editingStep.prompt_template || '')}</textarea>
            <button type="submit">保存步骤提示词</button>
          </form>
        ` : ''}
      </div>
    </section>
  `;
}

function bindWorkflowPage(view, cards, editing, editingStep) {
  view.querySelector('#workflowSearchInput')?.addEventListener('input', (event) => {
    const keyword = event.target.value.trim().toLowerCase();
    view.querySelectorAll('[data-workflow-card]').forEach((card) => {
      card.style.display = card.dataset.search.toLowerCase().includes(keyword) ? '' : 'none';
    });
  });
  view.querySelector('#importLocalSkills')?.addEventListener('click', async () => {
    try {
      await importDashboardLocalSkills();
      showToast('已导入本地 Skill 模板。');
      await renderWorkflowPage();
    } catch (error) {
      showToast(error?.message || '导入本地 Skill 失败。');
    }
  });
  view.querySelectorAll('[data-workflow-run]').forEach((button) => {
    button.addEventListener('click', async () => {
      const workflow = cards.find((item) => String(item.id) === String(button.dataset.workflowRun));
      button.disabled = true;
      try {
        const run = await runDashboardWorkflow(workflow);
        showToast(`工作流已启动：${run?.status || '运行中'}`);
        document.dispatchEvent(new CustomEvent('dashboard-context-refresh'));
      } catch (error) {
        showToast(error?.message || '工作流启动失败，请先登录并确认书籍可用。');
      } finally {
        button.disabled = false;
      }
    });
  });
  view.querySelectorAll('[data-workflow-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const source = cards.find((item) => String(item.id) === String(button.dataset.workflowCopy));
      try {
        const copied = await copyDashboardWorkflow(source.id, `${source.name} 副本`);
        editingWorkflowId = copied.id;
        editingStepKey = copied.steps?.[0]?.step_key || '';
        showToast('已复制为我的 Skill，可以开始编辑提示词。');
        await renderWorkflowPage();
      } catch (error) {
        showToast(error?.message || '复制 Skill 失败。');
      }
    });
  });
  view.querySelectorAll('[data-workflow-edit]').forEach((button) => {
    button.addEventListener('click', async () => {
      editingWorkflowId = button.dataset.workflowEdit;
      editingStepKey = cards.find((item) => item.id === editingWorkflowId)?.steps?.[0]?.step_key || '';
      await renderWorkflowPage();
    });
  });
  view.querySelector('#closeWorkflowEditor')?.addEventListener('click', async () => {
    editingWorkflowId = '';
    editingStepKey = '';
    await renderWorkflowPage();
  });
  view.querySelectorAll('[data-edit-step]').forEach((button) => {
    button.addEventListener('click', async () => {
      editingStepKey = button.dataset.editStep;
      await renderWorkflowPage();
    });
  });
  view.querySelector('#workflowMetaForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await updateDashboardWorkflow(editingWorkflowId, {
        name: form.get('name'),
        description: form.get('description'),
        intervention_mode: form.get('intervention_mode')
      });
      showToast('Skill 已保存。');
      await renderWorkflowPage();
    } catch (error) {
      showToast(error?.message || '保存 Skill 失败。');
    }
  });
  view.querySelector('#workflowStepForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await updateDashboardWorkflowStep(editingWorkflowId, editingStep.step_key, {
        title: form.get('title'),
        artifact_kind: form.get('artifact_kind'),
        candidate_count: Number(form.get('candidate_count') || 1),
        requires_confirmation: form.get('requires_confirmation') === 'on',
        prompt_template: form.get('prompt_template')
      });
      showToast('步骤提示词已保存。');
      await renderWorkflowPage();
    } catch (error) {
      showToast(error?.message || '保存步骤失败。');
    }
  });
}

function parseWorldview(settings) {
  if (!settings?.world_view) return null;
  try {
    return typeof settings.world_view === 'string' ? JSON.parse(settings.world_view) : settings.world_view;
  } catch {
    return null;
  }
}

async function renderStudioRightPanel() {
  const right = document.getElementById('sidebarRightStudio');
  if (!right) return;
  const context = await loadDashboardContext(state.activeProjectId);
  const settings = context.settings || state.projectSettings;
  const volumes = context.volumes || [];
  const chapters = context.chapters || [];
  const approvals = context.approvals || [];
  const worldview = parseWorldview(settings);
  const characterCount = Array.isArray(settings?.characters?.list) ? settings.characters.list.length : 0;
  const activeBookType = getActiveBookType();
  const activeStyle = getActiveWritingStyle();

  right.innerHTML = `
    <div class="yh-studio-side">
      <div class="yh-studio-tabs" role="tablist"><button class="is-active" type="button">上下文</button><button type="button">小抄</button><button type="button">检查</button></div>
      ${dashboardState.errors.context ? `<p class="yh-empty-text">上下文加载失败：${escapeHtml(dashboardState.errors.context)}</p>` : ''}
      <section>
        <h3>书籍写作参数</h3>
        <div class="yh-goal-box">
          <label>创作类型</label>
          <select id="projectBookTypeSelect">${BOOK_TYPE_OPTIONS.map((item) => `<option value="${item.value}" ${item.value === activeBookType ? 'selected' : ''}>${item.label}</option>`).join('')}</select>
          <label>目标文风</label>
          <select id="projectWritingStyleSelect">${STYLE_OPTIONS.map((item) => `<option value="${item.value}" ${item.value === activeStyle ? 'selected' : ''}>${item.label}</option>`).join('')}</select>
          <button type="button" id="saveProjectMeta">保存参数</button>
        </div>
      </section>
      <section>
        <h3>已读取内容</h3>
        ${[
          ['核心设定', Boolean(settings?.raw_content)],
          ['人物关系', characterCount > 0],
          ['分卷大纲', volumes.length > 0],
          ['章节内容', chapters.length > 0]
        ].map(([label, ok]) => `<div class="yh-context-item"><span>${label}</span><b>${ok ? '已读取' : '待补充'}</b></div>`).join('')}
      </section>
      <section>
        <h3>当前书籍资产</h3>
        <div class="yh-goal-box">
          <strong>${escapeHtml(state.activeProject?.title || '尚未选择书籍')}</strong>
          <p>${getBookTypeLabel(activeBookType)} / ${getStyleLabel(activeStyle)}</p>
          <p>分卷 ${volumes.length} 个；章节 ${chapters.length} 个；人物 ${characterCount} 个。</p>
          ${worldview ? `<p>视角/风格：${escapeHtml(worldview.pov || worldview.style || '已记录')}</p>` : ''}
        </div>
      </section>
      <section>
        <h3>RAG 小抄</h3>
        <div class="yh-goal-box">
          <input id="ragSearchInput" placeholder="检索热梗、句式、语感、禁用提醒">
          <button type="button" id="ragSearchBtn">检索小抄</button>
          ${dashboardState.errors.rag ? `<p class="yh-empty-text">${escapeHtml(dashboardState.errors.rag)}</p>` : ''}
          <div class="yh-rag-list">
            ${dashboardState.ragNotes.length === 0 ? '<p class="yh-empty-text">还没有检索结果。</p>' : dashboardState.ragNotes.slice(0, 4).map((item, index) => `
              <article>
                <strong>${escapeHtml(item.filename || item.message || `小抄 ${index + 1}`)}</strong>
                <p>${escapeHtml(item.content || item.message || '')}</p>
                <button type="button" data-rag-index="${index}">加入本次上下文</button>
              </article>
            `).join('')}
          </div>
          <p>已选 ${dashboardState.selectedRagNotes.length} 条，会随下一次 Agent 生成一起发送。</p>
        </div>
      </section>
      <section>
        <h3>审批请求</h3>
        ${approvals.length === 0 ? '<div class="yh-goal-box"><strong>暂无待确认内容</strong><p>Agent 生成需要确认的结果会显示在这里。</p></div>' : approvals.slice(0, 4).map((item) => `
          <div class="yh-goal-box">
            <strong>${escapeHtml(item.request_type || '待确认结果')}</strong>
            <p>状态：${escapeHtml(item.status)}；产物：${escapeHtml(item.artifact_id || '-')}</p>
          </div>
        `).join('')}
      </section>
    </div>
  `;

  right.querySelector('#saveProjectMeta')?.addEventListener('click', async () => {
    const bookType = right.querySelector('#projectBookTypeSelect')?.value || activeBookType;
    const writingStyle = right.querySelector('#projectWritingStyleSelect')?.value || activeStyle;
    try {
      await updateActiveProjectMeta({ book_type: bookType, genre: bookType, writing_style: writingStyle });
      showToast('书籍写作参数已保存。');
      await renderStudioRightPanel();
    } catch (error) {
      showToast(error?.message || '保存书籍参数失败。');
    }
  });
  right.querySelector('#ragSearchBtn')?.addEventListener('click', async () => {
    const keyword = right.querySelector('#ragSearchInput')?.value || state.activeProject?.title || '语感';
    await searchDashboardRag(keyword);
    await renderStudioRightPanel();
  });
  right.querySelectorAll('[data-rag-index]').forEach((button) => {
    button.addEventListener('click', () => {
      addSelectedRagNote(dashboardState.ragNotes[Number(button.dataset.ragIndex)]);
      state.selectedRagNotes = dashboardState.selectedRagNotes;
      showToast('已加入本次 Agent 上下文。');
      renderStudioRightPanel();
    });
  });
}

function renderAutomationPage() {
  const view = ensureView('viewAutomation');
  if (!view) return;
  view.innerHTML = `
    <section class="yh-automation-page">
      <header class="yh-slim-title">
        <div><h1>我的自动化</h1><p>自动化接口尚未开放，当前保留为能力预告。</p></div>
        <button type="button" disabled>即将开放</button>
      </header>
      <div class="yh-panel"><p class="yh-empty-text">后续可接每日更新大纲、章节完成后自动审查、每周灵感报告等后台任务。</p></div>
    </section>
  `;
}

async function createProjectFromTrend(item) {
  const bookType = getActiveBookType();
  const title = item.title || item.book_title || item.name || '基于热点的新故事';
  const prompt = item.prompt || item.summary || item.trend || '';
  const project = await createDashboardProject({ title, bookType, writingStyle: getActiveWritingStyle(), seed: item });
  await runDashboardWorkflow(
    { id: 'official_guided_novel', name: '基于热点生成设定', steps: [{ step_key: 'core_settings' }] },
    {
      stepKey: 'core_settings',
      instruction: `基于热点灵感创建书籍：${title}\n\n参考信息：${prompt}`,
      trend_seed: item
    }
  );
  await loadProjectDataAndEnter(project);
}

async function renderInspirationPage() {
  const view = ensureView('viewInspiration');
  if (!view) return;
  if (!dashboardState.trends?.inspirations?.length && !dashboardState.errors.trends) {
    await loadDashboardTrends(trendGenderFromBookType());
  }
  const inspirations = dashboardState.trends?.inspirations || [];
  const books = dashboardState.trends?.hot_books || dashboardState.trends?.books || [];
  const items = [
    ...books.map((item) => ({ ...item, type: 'book', title: item.title || item.book_title, prompt: item.summary || item.trend || item.tags })),
    ...inspirations.map((item) => ({ ...item, type: 'inspiration' }))
  ];

  view.innerHTML = `
    <section class="yh-inspire-page">
      <header class="yh-inspire-head">
        <div><h1>灵感库</h1><p>从热点书籍和趋势灵感直接生成新书，带入受众、标签和爆点。</p></div>
        <button type="button" id="showFavoritesOnly">我的收藏</button>
      </header>
      <div class="yh-inspire-toolbar">
        <div class="yh-filter-row">${BOOK_TYPE_OPTIONS.map((item) => `<button class="${item.value === getActiveBookType() ? 'is-active dark' : ''}" type="button" data-book-type="${item.value}">${item.label}</button>`).join('')}</div>
        <label class="yh-search"><span>⌕</span><input id="inspirationSearchInput" placeholder="搜索灵感、关键词、题材..."></label>
        <button type="button" class="yh-sort" id="refreshInspirations">刷新</button>
      </div>
      <h2 class="yh-inline-title">为你推荐</h2>
      <div class="yh-inspire-grid" id="inspirationGrid">
        ${dashboardState.errors.trends ? `<p class="yh-empty-text">灵感接口暂不可用：${escapeHtml(dashboardState.errors.trends)}</p>` : ''}
        ${!dashboardState.errors.trends && items.length === 0 ? '<p class="yh-empty-text">暂无真实灵感数据，请稍后刷新。</p>' : ''}
        ${items.map((item, index) => renderInspirationCard(item, index)).join('')}
      </div>
    </section>
  `;
  bindInspirationPage(view, items);
}

function renderInspirationCard(item, index) {
  const key = item.id || item.title || `inspiration-${index}`;
  const isFavorite = dashboardState.favoriteInspirations.has(key);
  return `
    <article class="yh-inspire-card" data-inspiration-card data-key="${escapeHtml(key)}" data-index="${index}" data-search="${escapeHtml(`${item.title || ''} ${item.meta || ''} ${item.prompt || ''}`)}">
      <img src="assets/images/pen-illustration.png" alt="">
      <div>
        <h3>${escapeHtml(item.title || '未命名灵感')}</h3>
        <div class="yh-card-tags"><span>${escapeHtml(item.type === 'book' ? '热点书籍' : (item.meta || '趋势灵感'))}</span></div>
        <p>${escapeHtml(item.prompt || '点击后可作为创作输入。')}</p>
        <footer>
          <span>${escapeHtml(item.popularity || item.heat || '热度更新中')}</span>
          <button type="button" data-create-from-trend="${index}">基于此生成新书</button>
          <button type="button" data-favorite-key="${escapeHtml(key)}">${isFavorite ? '已收藏' : '收藏'}</button>
        </footer>
      </div>
    </article>
  `;
}

function bindInspirationPage(view, items) {
  const applyFilter = () => {
    const keyword = (view.querySelector('#inspirationSearchInput')?.value || '').trim().toLowerCase();
    const favoriteOnly = view.dataset.favoriteOnly === '1';
    view.querySelectorAll('[data-inspiration-card]').forEach((card) => {
      const matchesKeyword = card.dataset.search.toLowerCase().includes(keyword);
      const matchesFavorite = !favoriteOnly || dashboardState.favoriteInspirations.has(card.dataset.key);
      card.style.display = matchesKeyword && matchesFavorite ? '' : 'none';
    });
  };
  view.querySelector('#inspirationSearchInput')?.addEventListener('input', applyFilter);
  view.querySelector('#showFavoritesOnly')?.addEventListener('click', () => {
    view.dataset.favoriteOnly = view.dataset.favoriteOnly === '1' ? '0' : '1';
    applyFilter();
  });
  view.querySelector('#refreshInspirations')?.addEventListener('click', async () => {
    await loadDashboardTrends(trendGenderFromBookType());
    await renderInspirationPage();
  });
  view.querySelectorAll('[data-book-type]').forEach((button) => {
    button.addEventListener('click', async () => {
      state.bookType = button.dataset.bookType;
      state.gender = trendGenderFromBookType(button.dataset.bookType);
      await loadDashboardTrends(state.gender);
      await renderInspirationPage();
    });
  });
  view.querySelectorAll('[data-create-from-trend]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await createProjectFromTrend(items[Number(button.dataset.createFromTrend)]);
        showToast('已基于热点创建新书，并启动设定生成。');
      } catch (error) {
        showToast(error?.message || '基于热点创建新书失败。');
      }
    });
  });
  view.querySelectorAll('[data-favorite-key]').forEach((button) => {
    button.addEventListener('click', () => {
      const active = toggleFavoriteInspiration(button.dataset.favoriteKey);
      button.textContent = active ? '已收藏' : '收藏';
      showToast(active ? '已加入收藏。' : '已取消收藏。');
    });
  });
}

async function renderTrashPage() {
  const view = ensureView('viewTrash');
  if (!view) return;
  if (dashboardState.projects.length === 0 && !dashboardState.errors.projects) {
    await loadDashboardProjects();
  }
  const archived = getArchivedProjects();
  view.innerHTML = `
    <section class="yh-trash-page">
      <header class="yh-slim-title">
        <div><h1>回收站</h1><p>管理已归档的书籍，支持恢复或彻底删除。</p></div>
        <button type="button" id="refreshTrashProjects">刷新</button>
      </header>
      <div class="yh-panel yh-trash-panel">
        <div class="yh-trash-list">
          ${archived.length === 0 ? '<p class="yh-empty-text">暂无已删除书籍。</p>' : archived.map((item) => `
            <article class="yh-trash-item">
              <span>×</span>
              <div><strong>${escapeHtml(item.title)}</strong><small>${getBookTypeLabel(item.book_type)} / ${getStyleLabel(item.writing_style)}</small></div>
              <em>${escapeHtml(item.updated_at || '')}</em>
              <button type="button" data-restore-project="${escapeHtml(item.id)}">恢复</button>
              <button type="button" data-hard-delete-project="${escapeHtml(item.id)}">彻底删除</button>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
  view.querySelector('#refreshTrashProjects')?.addEventListener('click', async () => {
    await loadDashboardProjects();
    await renderTrashPage();
  });
  view.querySelectorAll('[data-restore-project]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await restoreDashboardProject(button.dataset.restoreProject);
        await renderTrashPage();
        showToast('书籍已恢复。');
      } catch (error) {
        showToast(error?.message || '恢复失败。');
      }
    });
  });
  view.querySelectorAll('[data-hard-delete-project]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await hardDeleteDashboardProject(button.dataset.hardDeleteProject);
        await renderTrashPage();
        showToast('书籍已彻底删除。');
      } catch (error) {
        showToast(error?.message || '彻底删除失败。');
      }
    });
  });
}

async function renderPages() {
  await renderBooksPage();
  await renderAnalyticsPage();
  await renderWorkflowPage();
  renderAutomationPage();
  await renderInspirationPage();
  await renderTrashPage();
  await renderStudioRightPanel();
}

document.addEventListener('click', (event) => {
  const routeButton = event.target.closest('[data-route]');
  if (!routeButton) return;
  const route = routeButton.getAttribute('data-route');
  const routes = {
    home: 'viewHomepage',
    books: 'viewBooks',
    analytics: 'viewAnalytics',
    inspiration: 'viewInspiration',
    workflow: 'viewWorkflows',
    automation: 'viewAutomation',
    trash: 'viewTrash'
  };
  if (!routes[route]) return;
  document.body.dataset.yhRoute = route;
  document.body.classList.remove('layout-mode-studio', 'layout-mode-writing', 'body-sidebar-collapsed');
  document.body.classList.add('layout-mode-home');
  document.querySelectorAll('.yh-nav-item, .nav-menu-item').forEach((item) => {
    item.classList.toggle('is-active', item.getAttribute('data-route') === route);
    item.classList.toggle('active', item.getAttribute('data-route') === route);
  });
  renderPages();
  window.setTimeout(() => switchView(routes[route]), 0);
}, true);

document.addEventListener('studio-layout-ready', () => window.setTimeout(renderPages, 20));
document.addEventListener('DOMContentLoaded', () => window.setTimeout(renderPages, 420));
document.addEventListener('dashboard-context-refresh', () => window.setTimeout(renderStudioRightPanel, 20));
