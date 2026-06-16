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

export const mockTrendsFemale = Object.freeze({
  hot_books: [
    { rank: 1, title: '闪婚后，偏执大佬每天都在吃醋', pop: '25.4w 人气', trend: 'up', prompt: '先婚后爱、甜宠、误会与追妻火葬场。' },
    { rank: 2, title: '她重生后，决定毁灭最爱她的人', pop: '21.2w 人气', trend: 'up', prompt: '重生复仇、豪门虐恋、女主清醒成长。' }
  ],
  hot_tags: ['反转剧情', '高能爽点', '强设定', '成长逆袭', '悬疑推理', '群像故事'],
  inspirations: [
    { title: '如果反派知道自己只是小说角色？', meta: '高热反转 · Meta 叙事', popularity: '8.2k 人气', prompt: '如果反派知道自己只是小说角色，会如何改写命运？' },
    { title: '她重生后，决定毁灭最爱她的人', meta: '豪门虐恋 · 致命复仇', popularity: '12.4k 人气', prompt: '女主重生后发现最爱她的人才是一切悲剧源头。' }
  ],
  meta: {
    data_source: 'mock',
    healthy: true,
    counts: { books: 2, tags: 6, inspirations: 2 },
    notes: 'Loaded local mock trends.'
  }
});

export const mockTrendsMale = Object.freeze({
  hot_books: [
    { rank: 1, title: '废土拾荒：我的属性无限分', pop: '28.6w 人气', trend: 'up', prompt: '废土升级、机械飞升、资源争夺。' },
    { rank: 2, title: '修仙：我能提取万物属性', pop: '24.1w 人气', trend: 'up', prompt: '凡人流修仙、属性提取、宗门逆袭。' }
  ],
  hot_tags: ['废土逆袭', '幕后黑手', '赛博朋克', '升级流', '无限流', '系统绑定'],
  inspirations: [
    { title: '废土拾荒：我的属性无限分', meta: '辐射废土 · 系统拾荒', popularity: '15.8k 人气', prompt: '主角在废土墓场拾荒，意外获得属性加成。' },
    { title: '全宗门读我心声后，人设集体崩塌了', meta: '修真群像 · 心声泄露', popularity: '18.2k 人气', prompt: '小师妹心声被全宗门听见后，隐藏秘密全部翻车。' }
  ],
  meta: {
    data_source: 'mock',
    healthy: true,
    counts: { books: 2, tags: 6, inspirations: 2 },
    notes: 'Loaded local mock trends.'
  }
});

export function getMockTrends(gender) {
  return gender === 'male' ? { ...mockTrendsMale } : { ...mockTrendsFemale };
}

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
