import * as apiClient from '../services/api.js';
import { createEmptyTrends } from './fallbackData.js';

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
  const payload = await apiClient.getTrends(gender);
  return normalizeTrendPayload(payload);
}

export async function refreshTrends(gender) {
  await apiClient.refreshTrends();
  await new Promise(resolve => setTimeout(resolve, 1500));
  return loadTrends(gender);
}

export function hasLiveTrendData(trends, key) {
  const meta = trends?.meta || {};
  const source = meta.data_source || meta.overall_data_source;
  if (source && source !== 'live') return false;
  if (meta.healthy === false) return false;
  return Array.isArray(trends?.[key]) && trends[key].length > 0;
}
