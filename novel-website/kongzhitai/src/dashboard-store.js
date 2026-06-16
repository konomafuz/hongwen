import * as apiClient from './services/api.js';
import { state, loadProjectData } from './main.js';
import { createEmptyTrends } from './data/fallbackData.js';

const DEFAULT_TITLE = '新的萤火故事';

export const dashboardState = {
  user: null,
  projects: [],
  trends: createEmptyTrends(),
  loading: {
    user: false,
    projects: false,
    trends: false
  },
  errors: {
    user: '',
    projects: '',
    trends: ''
  }
};

function normalizeProject(project) {
  return {
    ...project,
    title: project?.title || DEFAULT_TITLE,
    status: project?.status || 'draft',
    updated_at: project?.updated_at || project?.created_at || ''
  };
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
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))
    .slice(0, limit);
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

export async function createDashboardProject({ title, mode = 'guide', genre, format } = {}) {
  const cleanTitle = (title || '').trim() || DEFAULT_TITLE;
  const project = normalizeProject(await apiClient.createProject(cleanTitle, mode, {
    genre: genre || (state.gender === 'male' ? 'male_novel' : 'female_novel'),
    format: format || state.format || 'novel'
  }));
  dashboardState.projects = [project, ...dashboardState.projects.filter((item) => item.id !== project.id)];
  state.activeProject = project;
  state.activeProjectId = project.id;
  state.activeConversationId = null;
  return project;
}

export async function openDashboardProject(projectId) {
  const project = dashboardState.projects.find((item) => String(item.id) === String(projectId));
  if (project) {
    state.activeProject = project;
    state.activeProjectId = project.id;
    state.activeConversationId = null;
    await loadProjectData(project.id, state.gender || 'female');
  }
  return project || null;
}
