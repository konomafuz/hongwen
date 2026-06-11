import * as api from '../src/services/api.js';

const DEFAULT_API_BASE_URL = 'http://localhost:8000/api';
const VALID_TREND_SOURCES = new Set(['live', 'insufficient', 'unknown']);

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function getApiBaseUrl() {
  return (window.localStorage?.getItem('hongwen-api-base-url') || DEFAULT_API_BASE_URL).replace(/\/$/, '');
}

function getAccessToken() {
  return window.localStorage?.getItem('hongwen-access-token') || '';
}

async function exportWordAndReadHeader(projectId) {
  const response = await fetch(`${getApiBaseUrl()}/projects/${encodeURIComponent(projectId)}/export/word`, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getAccessToken()}`
    },
    body: JSON.stringify({ include_outline: true })
  });

  assert(response.ok, `Word 导出失败，状态码: ${response.status}`);

  const blob = await response.blob();
  const header = Array.from(new Uint8Array(await blob.slice(0, 4).arrayBuffer()))
    .map((byte) => byte.toString(16).padStart(2, '0').toUpperCase())
    .join(' ');

  return { blob, header };
}

export async function runFrontendClosureVerify() {
  const report = [];
  const logStep = (name, detail = '') => {
    const message = detail ? `${name}: ${detail}` : name;
    report.push(message);
    console.log(`[OK] ${message}`);
  };

  console.log('开始前端 9 步闭环 API 验证...');

  const trends = await api.getTrends('female');
  assert(Array.isArray(trends.hot_books), '趋势数据缺少 hot_books 数组');
  assert(Array.isArray(trends.hot_tags), '趋势数据缺少 hot_tags 数组');
  assert(VALID_TREND_SOURCES.has(trends.meta?.data_source), `趋势来源非法: ${trends.meta?.data_source}`);
  logStep('1/9 趋势数据读取通过', `source=${trends.meta?.data_source}`);

  const user = await api.devLogin();
  assert(user?.email, '开发登录未返回用户邮箱');
  logStep('2/9 开发登录通过', user.email);

  const project = await api.createProject(`前端闭环验证 ${Date.now()}`, 'guide', {
    genre: 'romance_revenge',
    format: 'novel'
  });
  assert(project?.id, '项目创建未返回 project.id');
  assert(project.status === 'drafting', `项目状态应为 drafting，实际为 ${project.status}`);
  logStep('3/9 项目创建通过', `projectId=${project.id}`);

  const settingsPayload = {
    genre: 'romance_revenge',
    world_view: JSON.stringify({
      pov: '第三人称',
      time: '雨夜',
      space: '顾家庄园',
      style: '都市复仇',
      audience: '女频读者'
    }),
    raw_content: '女主重生复仇，在雨夜重新面对曾经背叛她的人。'
  };
  const settings = await api.createSettings(project.id, settingsPayload);
  assert(settings?.genre === settingsPayload.genre, '项目设定写入后 genre 不一致');
  logStep('4/9 项目设定写入通过', settings.genre);

  const chat = await api.agentChat({
    projectId: project.id,
    message: '请基于女主重生复仇，生成一个章节创作方向。',
    workflowId: 'official_novel_v1'
  });
  assert(chat && (chat.assistant_message || chat.content || chat.artifact), 'Agent 对话未返回可用内容');
  logStep('5/9 Agent 对话通过');

  const chapter = await api.createChapter(project.id, {
    chapter_number: 1,
    title: '第1章 重生雨夜',
    outline: '女主在雨夜重生，重新面对丈夫与继妹，决定夺回复仇主动权。',
    content: '',
    status: 'outline'
  });
  assert(chapter?.id, '章节创建未返回 chapter.id');
  logStep('6/9 章节大纲写入通过', `chapterId=${chapter.id}`);

  const updatedChapter = await api.updateChapter(project.id, chapter.id, {
    content: '雨声砸在窗棂上，林晚望着镜中年轻的自己，终于确认这不是梦。上一世的背叛仍像刀锋一样清晰，而这一世，她不会再让任何人替她决定命运。'
  });
  assert(updatedChapter?.content?.length > 0, '章节正文更新后内容为空');
  logStep('7/9 章节正文写入通过', `length=${updatedChapter.content.length}`);

  const projects = await api.getProjects();
  assert(projects.some((item) => item.id === project.id), '项目列表中找不到刚创建的项目');
  logStep('8/9 项目列表回读通过');

  const { blob, header } = await exportWordAndReadHeader(project.id);
  assert(header === '50 4B 03 04', `Word 文件头不正确: ${header}`);
  logStep('9/9 Word 导出格式通过', `${header}, ${blob.size} bytes`);

  console.log('前端闭环 API 验证全部通过。可在 Network 面板导出 HAR 作为浏览器网络证据。');
  return {
    ok: true,
    projectId: project.id,
    report
  };
}

window.runFrontendClosureVerify = runFrontendClosureVerify;
