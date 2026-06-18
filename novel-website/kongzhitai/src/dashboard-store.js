import * as apiClient from './services/api.js';
import { state, loadProjectData } from './main.js';
import { createEmptyTrends } from './data/fallbackData.js';

const DEFAULT_TITLE = '新的萤火故事';
const DEFAULT_BOOK_TYPE = 'female_novel';
const DEFAULT_STYLE = 'modern_romance';
const DEFAULT_WORKFLOW_ID = 'official_guided_novel';

export const BOOK_TYPE_OPTIONS = [
  { value: 'female_novel', label: '女频长篇', gender: 'female', format: 'novel' },
  { value: 'male_novel', label: '男频长篇', gender: 'male', format: 'novel' },
  { value: 'short_story', label: '短篇故事', gender: 'female', format: 'short_story' },
  { value: 'short_drama', label: '短剧剧本', gender: 'female', format: 'short_drama' }
];

export const STYLE_OPTIONS = [
  { value: 'ancient_elegant', label: '古言雅致' },
  { value: 'modern_romance', label: '现言甜宠' },
  { value: 'humor_tucao', label: '幽默吐槽' },
  { value: 'suspense_cold', label: '悬疑冷峻' },
  { value: 'hot_blood', label: '热血爽文' },
  { value: 'custom', label: '自定义文风' }
];

export const dashboardState = {
  user: null,
  projects: [],
  workflows: [],
  approvalRequests: [],
  trends: createEmptyTrends(),
  volumes: [],
  ragNotes: [],
  selectedRagNotes: [],
  favoriteInspirations: new Set(),
  loading: {
    user: false,
    projects: false,
    trends: false,
    workflows: false,
    context: false,
    rag: false
  },
  errors: {
    user: '',
    projects: '',
    trends: '',
    workflows: '',
    context: '',
    rag: ''
  }
};

function normalizeProject(project) {
  const bookType = project?.book_type || project?.genre || DEFAULT_BOOK_TYPE;
  const option = BOOK_TYPE_OPTIONS.find((item) => item.value === bookType) || BOOK_TYPE_OPTIONS[0];
  return {
    ...project,
    title: project?.title || DEFAULT_TITLE,
    status: project?.status || 'drafting',
    book_type: bookType,
    genre: bookType,
    format: project?.format || option.format || 'novel',
    writing_style: project?.writing_style || DEFAULT_STYLE,
    workflow_id: project?.workflow_id || DEFAULT_WORKFLOW_ID,
    updated_at: project?.updated_at || project?.created_at || ''
  };
}

export function getBookTypeLabel(bookType) {
  return BOOK_TYPE_OPTIONS.find((item) => item.value === bookType)?.label || '女频长篇';
}

export function getStyleLabel(style) {
  return STYLE_OPTIONS.find((item) => item.value === style)?.label || '现言甜宠';
}

export function getActiveBookType() {
  return state.activeProject?.book_type || state.bookType || (state.gender === 'male' ? 'male_novel' : DEFAULT_BOOK_TYPE);
}

export function getActiveWritingStyle() {
  return state.activeProject?.writing_style || state.writingStyle || DEFAULT_STYLE;
}

export function getDisplayName(user = dashboardState.user) {
  if (!user) return '未登录';
  return user.nickname || (user.email ? user.email.split('@')[0] : '已登录用户');
}

export function getRoleLabel(user = dashboardState.user) {
  const map = {
    free: '普通版',
    basic: '基础版',
    pro: '专业版',
    premium: '旗舰版',
    vip: '内测用户'
  };
  return map[user?.role] || '普通版';
}

export function getRecentProjects(limit = 4) {
  return dashboardState.projects
    .map(normalizeProject)
    .filter((project) => project.status !== 'archived')
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))
    .slice(0, limit);
}

export function getArchivedProjects() {
  return dashboardState.projects
    .map(normalizeProject)
    .filter((project) => project.status === 'archived')
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
}

export async function loadDashboardUser() {
  dashboardState.loading.user = true;
  dashboardState.errors.user = '';
  try {
    dashboardState.user = await apiClient.initAuth();
  } catch (error) {
    dashboardState.user = null;
    dashboardState.errors.user = error?.message || '用户信息加载失败';
  } finally {
    dashboardState.loading.user = false;
  }
  state.currentUser = dashboardState.user;
  return dashboardState.user;
}

export async function devLoginDashboard() {
  dashboardState.loading.user = true;
  dashboardState.errors.user = '';
  try {
    dashboardState.user = await apiClient.devLogin();
    state.currentUser = dashboardState.user;
    return dashboardState.user;
  } catch (error) {
    dashboardState.user = null;
    dashboardState.errors.user = error?.message || '开发登录失败';
    throw error;
  } finally {
    dashboardState.loading.user = false;
  }
}

export async function loadDashboardProjects() {
  dashboardState.loading.projects = true;
  dashboardState.errors.projects = '';
  try {
    const projects = await apiClient.getProjects();
    dashboardState.projects = Array.isArray(projects) ? projects.map(normalizeProject) : [];
    if (!state.activeProjectId && dashboardState.projects.length > 0) {
      state.activeProject = dashboardState.projects[0];
      state.activeProjectId = dashboardState.projects[0].id;
      syncProjectState(state.activeProject);
    }
  } catch (error) {
    dashboardState.projects = [];
    dashboardState.errors.projects = error?.message || '项目加载失败';
  } finally {
    dashboardState.loading.projects = false;
  }
  return dashboardState.projects;
}

export async function loadDashboardTrends(gender = state.gender || 'female') {
  dashboardState.loading.trends = true;
  dashboardState.errors.trends = '';
  try {
    const trends = await apiClient.getTrends(gender);
    dashboardState.trends = trends || createEmptyTrends();
  } catch (error) {
    dashboardState.trends = createEmptyTrends();
    dashboardState.errors.trends = error?.message || '趋势灵感加载失败';
  } finally {
    dashboardState.loading.trends = false;
  }
  return dashboardState.trends;
}

export async function loadDashboardWorkflows() {
  dashboardState.loading.workflows = true;
  dashboardState.errors.workflows = '';
  try {
    const workflows = await apiClient.getWorkflows();
    dashboardState.workflows = Array.isArray(workflows) ? workflows : [];
  } catch (error) {
    dashboardState.workflows = [];
    dashboardState.errors.workflows = error?.message || '工作流加载失败';
  } finally {
    dashboardState.loading.workflows = false;
  }
  return dashboardState.workflows;
}

export async function copyDashboardWorkflow(workflowId, name = '') {
  const workflow = await apiClient.copyWorkflow(workflowId, name);
  dashboardState.workflows = [workflow, ...dashboardState.workflows.filter((item) => item.id !== workflow.id)];
  return workflow;
}

export async function updateDashboardWorkflow(workflowId, patch) {
  const workflow = await apiClient.updateWorkflow(workflowId, patch);
  dashboardState.workflows = dashboardState.workflows.map((item) => item.id === workflow.id ? workflow : item);
  return workflow;
}

export async function updateDashboardWorkflowStep(workflowId, stepKey, patch) {
  const step = await apiClient.updateWorkflowStep(workflowId, stepKey, patch);
  dashboardState.workflows = dashboardState.workflows.map((workflow) => {
    if (workflow.id !== workflowId) return workflow;
    return {
      ...workflow,
      steps: (workflow.steps || []).map((item) => item.step_key === stepKey ? step : item)
    };
  });
  return step;
}

export async function importDashboardLocalSkills() {
  const workflow = await apiClient.importLocalSkills();
  dashboardState.workflows = [workflow, ...dashboardState.workflows.filter((item) => item.id !== workflow.id)];
  return workflow;
}

export async function createDashboardProject({ title, mode = 'guide', bookType, genre, format, writingStyle, workflowId, seed } = {}) {
  const cleanTitle = (title || '').trim() || DEFAULT_TITLE;
  const selectedBookType = bookType || genre || getActiveBookType();
  const option = BOOK_TYPE_OPTIONS.find((item) => item.value === selectedBookType) || BOOK_TYPE_OPTIONS[0];
  const project = normalizeProject(await apiClient.createProject(cleanTitle, mode, {
    book_type: selectedBookType,
    genre: selectedBookType,
    format: format || option.format || 'novel',
    writing_style: writingStyle || getActiveWritingStyle(),
    workflow_id: workflowId || DEFAULT_WORKFLOW_ID
  }));
  dashboardState.projects = [project, ...dashboardState.projects.filter((item) => item.id !== project.id)];
  state.activeProject = project;
  state.activeProjectId = project.id;
  state.activeConversationId = null;
  syncProjectState(project);
  if (seed) state.projectSeed = seed;
  return project;
}

export async function ensureDashboardProject(title = DEFAULT_TITLE) {
  if (state.activeProjectId) return state.activeProject;
  if (dashboardState.projects.length > 0) {
    const first = dashboardState.projects.find((project) => project.status !== 'archived') || dashboardState.projects[0];
    state.activeProject = first;
    state.activeProjectId = first.id;
    syncProjectState(first);
    return first;
  }
  return createDashboardProject({ title });
}

export async function runDashboardWorkflow(workflow, extraInput = {}) {
  const name = workflow?.name || workflow?.title || '写作工作流';
  const project = await ensureDashboardProject(name);
  const firstStep = Array.isArray(workflow?.steps) && workflow.steps.length > 0 ? workflow.steps[0] : null;
  const workflowId = workflow?.id || project.workflow_id || DEFAULT_WORKFLOW_ID;
  return apiClient.createAgentRun({
    projectId: project.id,
    workflowId,
    stepKey: extraInput.stepKey || firstStep?.step_key || null,
    input: {
      instruction: extraInput.instruction || `运行工作流：${name}`,
      workflow_id: workflowId,
      workflow_name: name,
      book_type: project.book_type,
      writing_style: project.writing_style,
      rag_notes: dashboardState.selectedRagNotes,
      ...extraInput
    }
  });
}

export async function openDashboardProject(projectId) {
  const project = dashboardState.projects.find((item) => String(item.id) === String(projectId));
  if (project) {
    state.activeProject = project;
    state.activeProjectId = project.id;
    state.activeConversationId = null;
    syncProjectState(project);
    await loadProjectData(project.id, state.gender || 'female');
  }
  return project || null;
}

export async function updateActiveProjectMeta(patch) {
  if (!state.activeProjectId) return null;
  const updated = normalizeProject(await apiClient.updateProject(state.activeProjectId, patch));
  dashboardState.projects = dashboardState.projects.map((item) => String(item.id) === String(updated.id) ? updated : item);
  state.activeProject = updated;
  syncProjectState(updated);
  return updated;
}

export async function archiveDashboardProject(projectId) {
  const updated = normalizeProject(await apiClient.deleteProject(projectId));
  dashboardState.projects = dashboardState.projects.map((item) => String(item.id) === String(projectId) ? updated : item);
  if (String(state.activeProjectId) === String(projectId)) {
    state.activeProjectId = null;
    state.activeProject = null;
  }
  return updated;
}

export async function restoreDashboardProject(projectId) {
  const updated = normalizeProject(await apiClient.restoreProject(projectId));
  dashboardState.projects = dashboardState.projects.map((item) => String(item.id) === String(projectId) ? updated : item);
  return updated;
}

export async function hardDeleteDashboardProject(projectId) {
  await apiClient.hardDeleteProject(projectId);
  dashboardState.projects = dashboardState.projects.filter((item) => String(item.id) !== String(projectId));
  if (String(state.activeProjectId) === String(projectId)) {
    state.activeProjectId = null;
    state.activeProject = null;
  }
}

export async function loadDashboardContext(projectId = state.activeProjectId) {
  dashboardState.loading.context = true;
  dashboardState.errors.context = '';
  if (!projectId) {
    dashboardState.approvalRequests = [];
    dashboardState.volumes = [];
    dashboardState.loading.context = false;
    return { settings: null, volumes: [], chapters: [], approvals: [] };
  }
  try {
    const [settings, volumes, chapters, approvals] = await Promise.all([
      apiClient.getSettings(projectId),
      apiClient.getVolumes(projectId),
      apiClient.getChapters(projectId),
      apiClient.getApprovalRequests(projectId)
    ]);
    state.projectSettings = settings;
    state.volumes = Array.isArray(volumes) ? volumes : [];
    state.chapters = Array.isArray(chapters) ? chapters : [];
    dashboardState.volumes = state.volumes;
    dashboardState.approvalRequests = Array.isArray(approvals) ? approvals : [];
    return { settings, volumes: state.volumes, chapters: state.chapters, approvals: dashboardState.approvalRequests };
  } catch (error) {
    dashboardState.approvalRequests = [];
    dashboardState.volumes = [];
    dashboardState.errors.context = error?.message || '上下文加载失败';
    return { settings: null, volumes: [], chapters: [], approvals: [] };
  } finally {
    dashboardState.loading.context = false;
  }
}

export async function searchDashboardRag(query) {
  dashboardState.loading.rag = true;
  dashboardState.errors.rag = '';
  try {
    const data = await apiClient.searchRag(query);
    dashboardState.ragNotes = Array.isArray(data?.results) ? data.results : [];
    return dashboardState.ragNotes;
  } catch (error) {
    dashboardState.ragNotes = [];
    dashboardState.errors.rag = error?.message || 'RAG 小抄检索失败';
    return [];
  } finally {
    dashboardState.loading.rag = false;
  }
}

export function addSelectedRagNote(note) {
  if (!note) return;
  const key = note.filename || note.message || note.content;
  if (!dashboardState.selectedRagNotes.some((item) => (item.filename || item.message || item.content) === key)) {
    dashboardState.selectedRagNotes = [...dashboardState.selectedRagNotes, note].slice(-5);
  }
}

export function clearSelectedRagNotes() {
  dashboardState.selectedRagNotes = [];
}

export function toggleFavoriteInspiration(key) {
  if (!key) return false;
  if (dashboardState.favoriteInspirations.has(key)) {
    dashboardState.favoriteInspirations.delete(key);
    return false;
  }
  dashboardState.favoriteInspirations.add(key);
  return true;
}

function syncProjectState(project) {
  const option = BOOK_TYPE_OPTIONS.find((item) => item.value === project?.book_type) || BOOK_TYPE_OPTIONS[0];
  state.bookType = project?.book_type || DEFAULT_BOOK_TYPE;
  state.gender = option.gender;
  state.format = project?.format || option.format || 'novel';
  state.writingStyle = project?.writing_style || DEFAULT_STYLE;
}
