import { createEmptyProjectSettings, emptyWorkbenchText } from './fallbackData.js';

function safeJsonParse(value, fallback) {
  if (!value) return fallback;
  if (typeof value !== 'string') return value;

  try {
    return JSON.parse(value);
  } catch (err) {
    console.warn('Failed to parse project settings JSON.', err);
    return fallback;
  }
}

function listFrom(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.list)) return value.list;
  return [];
}

function normalizeSettings(settings) {
  return settings || createEmptyProjectSettings();
}

export function getWorkbenchViewModel(appState) {
  const settings = normalizeSettings(appState?.projectSettings);
  const worldview = safeJsonParse(settings.world_view, { factions: [], rules: [] });

  return {
    concept: settings.raw_content || emptyWorkbenchText.noConcept,
    characters: listFrom(settings.characters),
    worldview: {
      factions: Array.isArray(worldview?.factions) ? worldview.factions : [],
      rules: Array.isArray(worldview?.rules) ? worldview.rules : []
    },
    conflicts: listFrom(settings.conflict_system),
    emotions: listFrom(settings.relationship_map),
    chapters: Array.isArray(appState?.chapters) ? appState.chapters : []
  };
}

export function getChapterByNumber(appState, chapterNumber) {
  const chapters = Array.isArray(appState?.chapters) ? appState.chapters : [];
  const num = Number(chapterNumber) || 1;
  return chapters.find(chapter => Number(chapter.chapter_number) === num) || chapters[num - 1] || null;
}

export function getCurrentChapter(appState) {
  const chapters = Array.isArray(appState?.chapters) ? appState.chapters : [];
  if (!appState?.currentChapterId) return chapters[0] || null;
  return chapters.find(chapter => chapter.id === appState.currentChapterId) || chapters[0] || null;
}

export function getSectionText(chapter, sectionNum) {
  if (!chapter?.content) return '';
  const regex = new RegExp(`###\\s*${sectionNum}[\\s\\S]*?(?=\\n###\\s*\\d+\\.\\d+|$)`, 'i');
  const match = chapter.content.match(regex);
  return match ? match[0].trim() : '';
}

export function buildEmptyChapterView(chapterNum = 1, title = '') {
  return {
    name: title || `第 ${chapterNum} 章`,
    focusText: emptyWorkbenchText.noOutline,
    outline: emptyWorkbenchText.noOutline,
    body: emptyWorkbenchText.noBody,
    mood: '待生成',
    conflict: '0%'
  };
}
