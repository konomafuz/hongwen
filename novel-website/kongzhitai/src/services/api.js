const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  window.localStorage?.getItem('hongwen-api-base-url') ||
  'http://localhost:8000/api'
).replace(/\/$/, '');
const ENABLE_MOCK_FALLBACK = String(import.meta.env.VITE_ENABLE_MOCK_FALLBACK || '').toLowerCase() === 'true';
const MOCK_AUTH_MODE = 'mock';
const MOCK_ACCESS_TOKEN = '__hongwen_mock_access_token__';
const MOCK_DEV_USER = {
  email: 'dev@example.com',
  nickname: 'Developer',
  role: 'pro'
};

let accessToken = window.localStorage?.getItem('hongwen-access-token') || '';

function isMockAuthActive() {
  return ENABLE_MOCK_FALLBACK && window.localStorage?.getItem('hongwen-auth-mode') === MOCK_AUTH_MODE;
}

function authHeaders() {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
}

function setAccessToken(token) {
  accessToken = token || '';
  try {
    if (accessToken) {
      window.localStorage?.setItem('hongwen-access-token', accessToken);
    } else {
      window.localStorage?.removeItem('hongwen-access-token');
    }
  } catch (e) {
    // localStorage may be unavailable in restricted contexts.
  }
}

async function request(path, options = {}) {
  const headers = {
    Accept: 'application/json',
    ...authHeaders(),
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body
  });

  if (response.status === 204) return null;
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const error = new Error(data?.detail || data?.message || `API request failed: ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export async function initAuth() {
  if (!accessToken) return null;
  try {
    return await getCurrentUser();
  } catch (error) {
    if (error.status === 401) {
      setAccessToken('');
      return null;
    }
    throw error;
  }
}

export async function getCurrentUser() {
  if (isMockAuthActive()) {
    return { ...MOCK_DEV_USER };
  }
  return request('/users/me');
}

export async function login(email, password) {
  const auth = await request('/auth/login', {
    method: 'POST',
    body: { email, password }
  });
  setAccessToken(auth.access_token);
  window.localStorage?.removeItem('hongwen-auth-mode');
  return auth.user;
}

export async function register(email, password, nickname = '') {
  const auth = await request('/auth/register', {
    method: 'POST',
    body: { email, password, nickname }
  });
  setAccessToken(auth.access_token);
  window.localStorage?.removeItem('hongwen-auth-mode');
  return auth.user;
}

export async function devLogin() {
  try {
    const auth = await request('/auth/dev-login', {
      method: 'POST'
    });
    setAccessToken(auth.access_token);
    window.localStorage?.removeItem('hongwen-auth-mode');
    return auth.user || { ...MOCK_DEV_USER };
  } catch (error) {
    if (!ENABLE_MOCK_FALLBACK) throw error;
    setAccessToken(MOCK_ACCESS_TOKEN);
    window.localStorage?.setItem('hongwen-auth-mode', MOCK_AUTH_MODE);
    return { ...MOCK_DEV_USER };
  }
}

export function logout() {
  setAccessToken('');
  window.localStorage?.removeItem('hongwen-auth-mode');
}

export async function getProjects() {
  if (isMockAuthActive()) {
    return [];
  }
  return request('/projects');
}

export async function createProject(title, mode = 'guide', extra = {}) {
  return request('/projects', {
    method: 'POST',
    body: {
      title,
      mode,
      genre: extra.genre || 'female_novel',
      format: extra.format || 'novel'
    }
  });
}

export async function updateProject(projectId, patch) {
  return request(`/projects/${projectId}`, {
    method: 'PUT',
    body: patch
  });
}

export async function deleteProject(projectId) {
  return request(`/projects/${projectId}`, {
    method: 'DELETE'
  });
}

export async function restoreProject(projectId) {
  return request(`/projects/${projectId}/restore`, {
    method: 'POST'
  });
}

export async function hardDeleteProject(projectId) {
  return request(`/projects/${projectId}/hard`, {
    method: 'DELETE'
  });
}

export async function getTrends(gender = 'female') {
  return request(`/trends?gender=${encodeURIComponent(gender)}`);
}

export async function refreshTrends() {
  return request('/trends/refresh', { method: 'POST' });
}

export async function getSettings(projectId) {
  try {
    return await request(`/projects/${projectId}/settings`);
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

export async function createSettings(projectId, settings) {
  return request(`/projects/${projectId}/settings`, {
    method: 'POST',
    body: settings
  });
}

export async function updateSettings(projectId, settings) {
  return request(`/projects/${projectId}/settings`, {
    method: 'PUT',
    body: settings
  });
}

export async function getChapters(projectId) {
  return request(`/projects/${projectId}/chapters`);
}

export async function createChapter(projectId, chapter) {
  return request(`/projects/${projectId}/chapters`, {
    method: 'POST',
    body: {
      chapter_number: chapter.chapter_number,
      title: chapter.title,
      outline: chapter.outline || '',
      content: chapter.content || '',
      status: chapter.status || 'outline'
    }
  });
}

export async function updateChapter(projectId, chapterId, patch) {
  return request(`/projects/${projectId}/chapters/${chapterId}`, {
    method: 'PUT',
    body: patch
  });
}

export async function generateAI(prompt, mode = 'continue', context = '', options = {}) {
  return request('/ai/generate', {
    method: 'POST',
    body: {
      prompt,
      mode,
      context,
      provider: options.provider || 'deepseek',
      model: options.model || 'deepseek-chat'
    }
  });
}

export async function agentChat({ projectId, message, conversationId = null, workflowId = 'official_novel_v1' }) {
  return request('/agent/chat', {
    method: 'POST',
    body: {
      project_id: projectId,
      message,
      conversation_id: conversationId,
      workflow_id: workflowId,
      provider: 'deepseek',
      model: 'deepseek-chat'
    }
  });
}

export async function createAgentRun({ projectId, conversationId = null, stepKey = null, input = {} }) {
  return request('/agent/runs', {
    method: 'POST',
    body: {
      project_id: projectId,
      conversation_id: conversationId,
      step_key: stepKey,
      input,
      provider: 'deepseek',
      model: 'deepseek-chat'
    }
  });
}

export async function getAgentRun(runId) {
  return request(`/agent/runs/${runId}`);
}

export async function getArtifact(artifactId) {
  return request(`/artifacts/${artifactId}`);
}

export function openAgentRunEvents(runId) {
  const url = new URL(`${API_BASE_URL}/agent/runs/${runId}/events`);
  if (accessToken) url.searchParams.set('token', accessToken);
  return new EventSource(url.toString());
}

export async function confirmArtifact(artifactId) {
  return request(`/artifacts/${artifactId}/confirm`, { method: 'POST' });
}

export async function selectArtifactCandidate(artifactId, candidateKey) {
  return request(`/artifacts/${artifactId}/select`, {
    method: 'POST',
    body: { candidate_key: candidateKey }
  });
}

export async function rejectArtifact(artifactId, feedback) {
  return request(`/artifacts/${artifactId}/reject`, {
    method: 'POST',
    body: { feedback }
  });
}

export async function patchArtifact(artifactId, payload) {
  return request(`/artifacts/${artifactId}/patch`, {
    method: 'POST',
    body: payload
  });
}

export async function getWorkflows() {
  return request('/workflows');
}

export async function getApprovalRequests(projectId = null) {
  const q = projectId ? `?project_id=${encodeURIComponent(projectId)}` : '';
  return request(`/approval-requests${q}`);
}

export async function exportWord(projectId, includeOutline = false) {
  const response = await fetch(`${API_BASE_URL}/projects/${encodeURIComponent(projectId)}/export/word`, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify({ include_outline: includeOutline })
  });

  if (!response.ok) {
    let detail = `API request failed: ${response.status}`;
    try {
      const maybeJson = await response.json();
      detail = maybeJson?.detail || detail;
    } catch (e) {
      // Keep fallback message.
    }
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }

  const blob = await response.blob();
  const disposition = response.headers.get('content-disposition') || '';
  const matched = disposition.match(/filename\*?=(?:UTF-8'')?\"?([^\";]+)\"?/i);
  const filename = matched ? decodeURIComponent(matched[1]) : `project-${projectId}.docx`;

  const downloadUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = downloadUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(downloadUrl);
}
