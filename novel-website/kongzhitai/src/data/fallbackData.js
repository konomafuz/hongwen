export const emptyTrends = Object.freeze({
  hot_books: [],
  hot_tags: [],
  inspirations: [],
  meta: {
    data_source: 'empty',
    healthy: false,
    counts: { books: 0, tags: 0, inspirations: 0 },
    notes: 'No live trend data loaded.'
  }
});

export const emptyProjectSettings = Object.freeze({
  genre: '',
  world_view: '',
  characters: { list: [] },
  relationship_map: { list: [] },
  conflict_system: { list: [] },
  raw_content: ''
});

export const emptyWorkbenchText = Object.freeze({
  noCharacters: '暂无人物设定，请先在项目设置中生成或补充人物。',
  noWorldview: '暂无世界观设定，请先在项目设置中生成或补充世界观。',
  noConflicts: '暂无冲突设定，请先在项目设置中生成或补充冲突线。',
  noEmotions: '暂无情绪张力数据，请先在项目设置中生成或补充关系线。',
  noOutline: '（大纲尚未生成，请先生成章节大纲。）',
  noBody: '（正文尚无内容，请先生成或继续创作正文。）',
  noConcept: '暂无核心设定，请先通过项目设置或 AI 工作流生成。',
  noTrends: '暂无足够真实榜单数据，请刷新或稍后再试。'
});

export function createEmptyTrends() {
  return {
    hot_books: [],
    hot_tags: [],
    inspirations: [],
    meta: { ...emptyTrends.meta, counts: { ...emptyTrends.meta.counts } }
  };
}

export function createEmptyProjectSettings() {
  return {
    ...emptyProjectSettings,
    characters: { list: [] },
    relationship_map: { list: [] },
    conflict_system: { list: [] }
  };
}
