(function(SS){
  // API Base Configuration
  SS.API_BASE = window.location.origin; // 默认当前域名，也可以设置为 'http://localhost:8000'

  // ==================== 工具函数 ====================
  
  // 获取存储的 token
  function getToken() {
    return localStorage.getItem('hongwen_token');
  }

  // 存储 token
  function setToken(token) {
    localStorage.setItem('hongwen_token', token);
  }

  // 清除 token
  function clearToken() {
    localStorage.removeItem('hongwen_token');
  }

  // 获取当前用户
  function getCurrentUser() {
    const userStr = localStorage.getItem('hongwen_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // 存储当前用户
  function setCurrentUser(user) {
    localStorage.setItem('hongwen_user', JSON.stringify(user));
  }

  // 清除当前用户
  function clearCurrentUser() {
    localStorage.removeItem('hongwen_user');
  }

  // ==================== 通用 API 请求封装 ====================
  
  async function apiRequest(endpoint, options = {}) {
    const url = `${SS.API_BASE}${endpoint}`;
    const token = getToken();
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);
      
      // 处理 401 Unauthorized
      if (response.status === 401) {
        clearToken();
        clearCurrentUser();
        SS.showToast && SS.showToast('登录已过期，请重新登录');
        return { success: false, error: 'Unauthorized', status: 401 };
      }

      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        return { 
          success: false, 
          error: data.detail || data.message || '请求失败', 
          status: response.status,
          data 
        };
      }

      return { success: true, data, status: response.status };
    } catch (error) {
      console.error('API request failed:', error);
      return { 
        success: false, 
        error: error.message || '网络错误', 
        status: 0 
      };
    }
  }

  // ==================== 认证 API ====================
  
  SS.authAPI = {
    // 注册
    async register(email, password, nickname) {
      return await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, nickname })
      });
    },

    // 登录
    async login(email, password) {
      return await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
    },

    // 刷新 token
    async refresh() {
      return await apiRequest('/api/auth/refresh', {
        method: 'POST'
      });
    },

    // 登出
    logout() {
      clearToken();
      clearCurrentUser();
    },

    // 获取当前用户
    getCurrentUser,

    // 获取 token
    getToken,

    // 是否登录
    isLoggedIn() {
      return !!getToken() && !!getCurrentUser();
    }
  };

  // ==================== 用户 API ====================
  
  SS.userAPI = {
    // 获取用户信息
    async getProfile() {
      return await apiRequest('/api/users/me', {
        method: 'GET'
      });
    },

    // 更新用户信息
    async updateProfile(data) {
      return await apiRequest('/api/users/me', {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    // 获取项目统计
    async getProjectCount() {
      return await apiRequest('/api/users/me/project-count', {
        method: 'GET'
      });
    }
  };

  // ==================== 项目 API ====================
  
  SS.projectAPI = {
    // 获取项目列表
    async list() {
      return await apiRequest('/api/projects', {
        method: 'GET'
      });
    },

    // 获取单个项目
    async get(projectId) {
      return await apiRequest(`/api/projects/${projectId}`, {
        method: 'GET'
      });
    },

    // 创建项目
    async create(title, mode = 'guide') {
      return await apiRequest('/api/projects', {
        method: 'POST',
        body: JSON.stringify({ title, mode })
      });
    },

    // 更新项目
    async update(projectId, data) {
      return await apiRequest(`/api/projects/${projectId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    // 删除项目
    async delete(projectId) {
      return await apiRequest(`/api/projects/${projectId}`, {
        method: 'DELETE'
      });
    },

    // 复制项目
    async duplicate(projectId) {
      return await apiRequest(`/api/projects/${projectId}/duplicate`, {
        method: 'POST'
      });
    }
  };

  // ==================== 卷 API ====================
  
  SS.volumeAPI = {
    // 获取卷列表
    async list(projectId) {
      return await apiRequest(`/api/projects/${projectId}/volumes`, {
        method: 'GET'
      });
    },

    // 创建卷
    async create(projectId, data) {
      return await apiRequest(`/api/projects/${projectId}/volumes`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    // 更新卷
    async update(projectId, volumeId, data) {
      return await apiRequest(`/api/projects/${projectId}/volumes/${volumeId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    // 删除卷
    async delete(projectId, volumeId) {
      return await apiRequest(`/api/projects/${projectId}/volumes/${volumeId}`, {
        method: 'DELETE'
      });
    }
  };

  // ==================== 章节 API ====================
  
  SS.chapterAPI = {
    // 获取章节列表
    async list(projectId) {
      return await apiRequest(`/api/projects/${projectId}/chapters`, {
        method: 'GET'
      });
    },

    // 获取单个章节
    async get(projectId, chapterId) {
      return await apiRequest(`/api/projects/${projectId}/chapters/${chapterId}`, {
        method: 'GET'
      });
    },

    // 创建章节
    async create(projectId, data) {
      return await apiRequest(`/api/projects/${projectId}/chapters`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    // 更新章节
    async update(projectId, chapterId, data) {
      return await apiRequest(`/api/projects/${projectId}/chapters/${chapterId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    // 删除章节
    async delete(projectId, chapterId) {
      return await apiRequest(`/api/projects/${projectId}/chapters/${chapterId}`, {
        method: 'DELETE'
      });
    }
  };

  // ==================== AI API ====================
  
  SS.aiAPI = {
    // 通用 AI 生成
    async generate(data) {
      return await apiRequest('/api/ai/generate', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    // 章节草稿生成
    async draft(data) {
      return await apiRequest('/api/ai/draft', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    // RAG 搜索
    async ragSearch(query) {
      return await apiRequest(`/api/ai/rag?q=${encodeURIComponent(query)}`, {
        method: 'GET'
      });
    },

    // 流式生成（支持 SSE 和取消）
    generateStream(data, onChunk, onComplete, onError) {
      const url = `${SS.API_BASE}/api/ai/generate/stream`;
      const token = getToken();
      let aborted = false;
      let reader = null;

      const abort = () => {
        aborted = true;
        if (reader) {
          reader.cancel();
        }
      };

      const promise = new Promise(async (resolve, reject) => {
        try {
          const response = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': token ? `Bearer ${token}` : ''
            },
            body: JSON.stringify(data)
          });

          if (!response.ok) {
            const errorData = await response.json();
            onError && onError(errorData.detail || '生成失败');
            reject(new Error(errorData.detail || '生成失败'));
            return;
          }

          reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          while (true) {
            if (aborted) {
              onComplete && onComplete({ aborted: true });
              resolve({ aborted: true });
              return;
            }

            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop();

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const dataStr = line.slice(6);
                if (dataStr === '[DONE]') {
                  onComplete && onComplete();
                  resolve({ completed: true });
                  return;
                }
                try {
                  const chunk = JSON.parse(dataStr);
                  if (chunk.error) {
                    onError && onError(chunk.error);
                    reject(new Error(chunk.error));
                    return;
                  }
                  onChunk && onChunk(chunk);
                } catch (e) {
                  // 忽略解析错误
                }
              }
            }
          }

          onComplete && onComplete();
          resolve({ completed: true });
        } catch (error) {
          if (!aborted) {
            onError && onError(error.message || '网络错误');
            reject(error);
          }
        }
      });

      return { abort, promise };
    },

    // 章节草稿流式生成
    draftStream(data, onChunk, onComplete, onError) {
      const url = `${SS.API_BASE}/api/ai/draft/stream`;
      const token = getToken();
      let aborted = false;
      let reader = null;

      const abort = () => {
        aborted = true;
        if (reader) {
          reader.cancel();
        }
      };

      const promise = new Promise(async (resolve, reject) => {
        try {
          const response = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': token ? `Bearer ${token}` : ''
            },
            body: JSON.stringify(data)
          });

          if (!response.ok) {
            const errorData = await response.json();
            onError && onError(errorData.detail || '生成失败');
            reject(new Error(errorData.detail || '生成失败'));
            return;
          }

          reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          while (true) {
            if (aborted) {
              onComplete && onComplete({ aborted: true });
              resolve({ aborted: true });
              return;
            }

            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop();

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const dataStr = line.slice(6);
                if (dataStr === '[DONE]') {
                  onComplete && onComplete();
                  resolve({ completed: true });
                  return;
                }
                try {
                  const chunk = JSON.parse(dataStr);
                  if (chunk.error) {
                    onError && onError(chunk.error);
                    reject(new Error(chunk.error));
                    return;
                  }
                  onChunk && onChunk(chunk);
                } catch (e) {
                  // 忽略解析错误
                }
              }
            }
          }

          onComplete && onComplete();
          resolve({ completed: true });
        } catch (error) {
          if (!aborted) {
            onError && onError(error.message || '网络错误');
            reject(error);
          }
        }
      });

      return { abort, promise };
    }
  };

  // ==================== 导出 API ====================
  
  SS.exportAPI = {
    // 导出项目
    async exportProject(projectId, format = 'docx') {
      return await apiRequest(`/api/export/project/${projectId}?format=${format}`, {
        method: 'GET'
      });
    }
  };

  // ==================== 工具函数导出 ====================
  SS.apiUtils = {
    setToken,
    setCurrentUser,
    clearToken,
    clearCurrentUser
  };

  console.log('✅ API 客户端已加载');
})(window.StoryStudio);
