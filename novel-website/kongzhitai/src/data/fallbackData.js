export const emptyTrends = Object.freeze({
  hot_books: [],
  hot_keywords: [],
  hot_tags: [],
  inspirations: [],
  meta: {
    data_source: 'empty',
    healthy: false,
    counts: { books: 0, tags: 0, inspirations: 0 },
    notes: '暂无真实趋势数据。'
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
  noCharacters: '暂无人物设定。请先运行核心设定或补充项目设置。',
  noWorldview: '暂无世界观设定。请先补充故事舞台、规则或势力关系。',
  noConflicts: '暂无冲突设定。请先生成主线矛盾和关键事件。',
  noEmotions: '暂无情绪张力数据。请先补充人物关系或情感线。',
  noOutline: '章节大纲尚未生成。确认章节大纲产物后会写入这里。',
  noBody: '正文尚无内容。确认正文产物后会写入这里。',
  noConcept: '暂无核心设定。请先通过项目设置或 Agent 工作流生成。',
  noTrends: '暂无真实趋势数据。请刷新或稍后再试。'
});

const mockMeta = Object.freeze({
  data_source: 'mock',
  healthy: true,
  notes: '仅开发模式使用的本地示例趋势。'
});

export const mockTrendsFemale = Object.freeze({
  hot_books: [
    { rank: 1, title: '闪婚后，偏执大佬每天都在吃醋', pop: '25.4w 人气', trend: 'up', prompt: '先婚后爱、甜宠误会、追妻火葬场。' },
    { rank: 2, title: '她重生后，决定毁掉最爱她的人', pop: '21.2w 人气', trend: 'up', prompt: '重生复仇、豪门虐恋、女主清醒成长。' }
  ],
  hot_keywords: [
    { rank: 1, word: '先婚后爱', popularity: '98.5万热度' },
    { rank: 2, word: '追妻火葬场', popularity: '92.1万热度' },
    { rank: 3, word: '重生复仇', popularity: '88.4万热度' },
    { rank: 4, word: '病娇偏执', popularity: '85.2万热度' },
    { rank: 5, word: '读心术', popularity: '79.8万热度' },
    { rank: 6, word: '豪门虐恋', popularity: '74.3万热度' },
    { rank: 7, word: '甜宠误会', popularity: '69.1万热度' },
    { rank: 8, word: '女主觉醒', popularity: '65.4万热度' },
    { rank: 9, word: '真假千金', popularity: '58.2万热度' },
    { rank: 10, word: '带球跑', popularity: '51.3万热度' }
  ],
  hot_tags: ['反转剧情', '高能爽点', '强设定', '成长逆袭', '悬疑推理', '群像故事'],
  inspirations: [
    { title: '如果反派知道自己只是小说角色？', meta: '高热反转 · Meta 叙事', popularity: '8.2k 人气', prompt: '如果反派知道自己只是小说角色，会如何改写命运？' },
    { title: '重生后，她放弃复仇选择开局跑路', meta: '女频重生 · 清醒成长', popularity: '12.4k 人气', prompt: '女主重生后发现复仇不是最优解，选择先保命再翻盘。' }
  ],
  meta: { ...mockMeta, counts: { books: 2, tags: 6, inspirations: 2 } }
});

export const mockTrendsMale = Object.freeze({
  hot_books: [
    { rank: 1, title: '废土拾荒：我的属性无限叠加', pop: '28.6w 人气', trend: 'up', prompt: '废土升级、机械飞升、资源争夺。' },
    { rank: 2, title: '修仙：我能提取万物属性', pop: '24.1w 人气', trend: 'up', prompt: '凡人流修仙、属性提取、宗门逆袭。' }
  ],
  hot_keywords: [
    { rank: 1, word: '属性叠加', popularity: '99.2万热度' },
    { rank: 2, word: '修仙升级', popularity: '95.4万热度' },
    { rank: 3, word: '系统绑定', popularity: '91.8万热度' },
    { rank: 4, word: '废土拾荒', popularity: '87.6万热度' },
    { rank: 5, word: '心声外泄', popularity: '83.2万热度' },
    { rank: 6, word: '长生苟道', popularity: '78.4万热度' },
    { rank: 7, word: '神豪系统', popularity: '73.9万热度' },
    { rank: 8, word: '虚拟网游', popularity: '68.2万热度' },
    { rank: 9, word: '机甲进化', popularity: '61.5万热度' },
    { rank: 10, word: '幕后黑手', popularity: '54.8万热度' }
  ],
  hot_tags: ['废土逆袭', '幕后黑手', '赛博朋克', '升级流', '无限流', '系统绑定'],
  inspirations: [
    { title: '废土拾荒者意外获得属性面板', meta: '辐射废土 · 系统拾荒', popularity: '15.8k 人气', prompt: '主角在废土堆场拾荒，意外获得属性加成。' },
    { title: '全宗门听到我的心声后人设崩了', meta: '修真群像 · 心声泄露', popularity: '18.2k 人气', prompt: '小师妹心声被全宗门听见后，隐藏秘密全部翻车。' }
  ],
  meta: { ...mockMeta, counts: { books: 2, tags: 6, inspirations: 2 } }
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
