import * as apiClient from '../services/api.js';
import { createEmptyTrends, getMockTrends } from './fallbackData.js';

function normalizeTrendPayload(payload) {
  if (!payload) return createEmptyTrends();

  return {
    hot_books: Array.isArray(payload.hot_books) ? payload.hot_books : [],
    hot_tags: Array.isArray(payload.hot_tags) ? payload.hot_tags : [],
    inspirations: Array.isArray(payload.inspirations) ? payload.inspirations : [],
    meta: payload.meta || createEmptyTrends().meta
  };
}

export async function loadTrends(gender) {
  try {
    const payload = await apiClient.getTrends(gender);
    const normalized = normalizeTrendPayload(payload);
    if (!normalized.hot_books || normalized.hot_books.length === 0) {
      return getMockTrends(gender);
    }
    return normalized;
  } catch (err) {
    console.warn("获取在线趋势数据失败，自动切换为本地静态假数据：", err);
    return getMockTrends(gender);
  }
}

export async function refreshTrends(gender) {
  try {
    await apiClient.refreshTrends();
  } catch (err) {
    console.warn("调用刷新趋势接口失败：", err);
  }
  await new Promise(resolve => setTimeout(resolve, 1500));
  return loadTrends(gender);
}

export function hasLiveTrendData(trends, key) {
  const meta = trends?.meta || {};
  if (meta.healthy === false) return false;
  return Array.isArray(trends?.[key]) && trends[key].length > 0;
}

