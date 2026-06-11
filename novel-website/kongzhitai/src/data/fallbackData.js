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
    { rank: 1, title: "闪婚后，偏执大叔每天都在吃醋", pop: "25.4w 人气", trend: "up", prompt: "闪婚后，偏执大叔每天都在吃醋。先婚后爱，甜宠文。" },
    { rank: 2, title: "凤回巢：庶女毒妃不好惹", pop: "21.2w 人气", trend: "up", prompt: "凤回巢：庶女毒妃不好惹。重生宅斗爽文。" },
    { rank: 3, title: "玫瑰禁区：顾总，别来无恙", pop: "18.9w 人气", trend: "down", prompt: "玫瑰禁区：顾总，别来无恙。都市虐恋，破镜重圆。" },
    { rank: 4, title: "诡异降临：我在怪谈里看小抄", pop: "14.5w 人气", trend: "up", prompt: "诡异降临：我在怪谈里看小抄。通关死亡副本。" },
    { rank: 5, title: "模拟器：我能看见爆款未来", pop: "11.2w 人气", trend: "neutral", prompt: "模拟器：我能看见爆款未来。金手指爽文。" },
    { rank: 6, title: "我用美食征服星际野兽", pop: "9.3w 人气", trend: "up", prompt: "我用美食征服星际野兽。星际种植升级流。" }
  ],
  hot_tags: ['# 痛娇', '# 追妻火葬场', '# 双强', '# 无限流', '# 伪装者', '# 救赎向', '# 重生逆袭', '# 团宠', '# 甜宠', '# 师徒恋', '# 大女主'],
  inspirations: [
    { title: "如果反派知道自己只是小说角色？", meta: "高烈反转 · Meta叙事", popularity: "8.2k 人气", colorClass: "card-pink", prompt: "如果反派知道自己只是小说角色？高烈度反转，探讨命运与自由意志。" },
    { title: "她重生后，决定毁灭最爱她的人", meta: "豪门虐恋 · 致命复仇", popularity: "12.4k 人气", colorClass: "card-purple", prompt: "她重生后，决定毁灭最爱她的人。豪门虐恋，女主重生复仇顾沉。" },
    { title: "大小姐的贴身保镖是敌国卧底", meta: "禁忌之恋 · 双向伪装", popularity: "9.5k 人气", colorClass: "card-peach", prompt: "大小姐的贴身保镖是敌国卧底。相爱相杀，极致拉扯。" },
    { title: "穿成反派白月光后我跑路了", meta: "穿书逆袭 · 欢喜冤家", popularity: "10.1k 人气", colorClass: "card-green", prompt: "穿成反派白月光后我跑路了。系统宿命，爆笑沙雕文。" },
    { title: "病娇帝尊的掌心娇宠", meta: "仙侠甜宠 · 独占欲强", popularity: "14.2k 人气", colorClass: "card-blue", prompt: "病娇帝尊的掌心娇宠。生生世世只爱一人。" }
  ],
  meta: {
    data_source: 'mock',
    healthy: true,
    counts: { books: 6, tags: 11, inspirations: 5 },
    notes: 'Loaded local mock trends.'
  }
});

export const mockTrendsMale = Object.freeze({
  hot_books: [
    { rank: 1, title: "独步荒原：从机械飞升开始", pop: "28.6w 人气", trend: "up", prompt: "独步荒原：从机械飞升开始。废土飞升爽文。" },
    { rank: 2, title: "修仙：我能提取万物属性", pop: "24.1w 人气", trend: "up", prompt: "修仙：我能提取万物属性。凡人流修仙。" },
    { rank: 3, title: "星际佣兵：我的战机无限进化", pop: "19.5w 人气", trend: "neutral", prompt: "星际佣兵：我的战机无限进化。机甲星战文。" },
    { rank: 4, title: "诡异降临：我在怪谈里看小抄", pop: "14.5w 人气", trend: "up", prompt: "诡异降临：我在怪谈里看小抄。通关死亡副本。" },
    { rank: 5, title: "模拟器：我能看见爆款未来", pop: "11.2w 人气", trend: "neutral", prompt: "模拟器：我能看见爆款未来。金手指爽文。" },
    { rank: 6, title: "我用美食征服星际野兽", pop: "9.3w 人气", trend: "up", prompt: "我用美食征服星际野兽。星际种植升级流。" }
  ],
  hot_tags: ['# 废柴逆袭', '# 幕后黑手', '# 赛博朋克', '# 升级流', '# 无敌流', '# 游戏入侵', '# 模拟器', '# 苟道流', '# 召唤流', '# 系统绑定', '# 兵王', '# 历史权谋', '# 凡人流'],
  inspirations: [
    { title: "废土拾荒：我的属性无限爆", meta: "辐射废土 · 系统拾荒", popularity: "15.8k 人气", colorClass: "card-blue", prompt: "废土拾荒：我的属性无限爆。主角林凡在辐射废墟拾荒获得属性加成。" },
    { title: "全宗门读我心声后，人设集体崩塌了", meta: "修真咸鱼 · 心声泄露", popularity: "18.2k 人气", colorClass: "card-green", prompt: "全宗门读我心声后，人设集体崩塌了。搞笑修仙爽文。" },
    { title: "深渊领主：从提取细胞开始", meta: "基因进化 · 领主争霸", popularity: "11.4k 人气", colorClass: "card-cyan", prompt: "深渊领主：从提取细胞开始。基因提取，深渊崛起。" },
    { title: "开局一座避难所，我打造机械天庭", meta: "科幻基建 · 赛博飞升", popularity: "16.5k 人气", colorClass: "card-purple", prompt: "开局一座避难所，我打造机械天庭。硬核科幻基建爽文。" },
    { title: "诡秘复苏：我能窃取神明权柄", meta: "克苏鲁风 · 幕后黑手", popularity: "13.9k 人气", colorClass: "card-pink", prompt: "诡秘复苏：我能窃取神明权柄。神话降临，暗黑扮演爽文。" }
  ],
  meta: {
    data_source: 'mock',
    healthy: true,
    counts: { books: 6, tags: 12, inspirations: 5 },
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

