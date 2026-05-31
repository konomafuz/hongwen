(function(SS){
  SS.legacyChunks = SS.legacyChunks || [];
  SS.legacyChunks.push(String.raw`/* ==========================================================================
   萤火写作 · Custom Vanilla Javascript Controller (Merged App Flow)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Elements Selection
  const body = document.body;
  const btnUndo = document.getElementById('btnUndo');
  const btnRedo = document.getElementById('btnRedo');
  const btnEditFocus = document.getElementById('btnEditFocus');
  const focusTextContent = document.getElementById('focusTextContent');
  const focusTextTextarea = document.getElementById('focusTextTextarea');
  const btnEditText = btnEditFocus ? btnEditFocus.querySelector('.btn-edit-text') : null;
  const btnSendMessage = document.getElementById('btnSendMessage');
  const chatInput = document.getElementById('chatInput');
  const btnAddKeyword = document.getElementById('btnAddKeyword');
  const btnGoHome = document.getElementById('btnGoHome');
  const btnLoginRegister = document.getElementById('btnLoginRegister');
  const storyGenreSelect = document.getElementById('storyGenreSelect');
  const storyAudienceSelect = document.getElementById('storyAudienceSelect');
  
  // Homepage Elements
  const inspirationInput = document.getElementById('inspirationInput');
  const btnSendInspiration = document.getElementById('btnSendInspiration');
  const tagsList = document.getElementById('tagsList');
  const btnRefreshTags = document.getElementById('btnRefreshTags');
  const btnRefreshRecs = document.getElementById('btnRefreshRecs');
  const btnRefreshTrending = document.getElementById('btnRefreshTrending');
  const recGrid = document.getElementById('recGrid');
  const trendingList = document.getElementById('trendingList');
  const genderToggleCapsule = document.getElementById('genderToggleCapsule');
  const themeSelectGroup = document.getElementById('themeSelectGroup');
  const formatSelectGroup = document.getElementById('formatSelectGroup');
  const storiesList = document.getElementById('storiesList');
  
  // Cinematic Loader Elements
  const cinematicLoader = document.getElementById('cinematicLoader');
  const morphLoaderText = document.getElementById('morphLoaderText');

  // Mobile drawer controls
  const btnToggleLeft = document.getElementById('btnToggleLeft');
  const btnToggleRight = document.getElementById('btnToggleRight');
  const sidebarLeft = document.querySelector('.sidebar-left');
  const sidebarRight = document.querySelector('.sidebar-right');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const navItems = document.querySelectorAll('.nav-item-btn');
  
  // Sidebar toggle button for writing mode
  const sidebarToggle = document.getElementById('sidebarToggle');
  
  // Body sidebar toggle
  const bodySidebarToggle = document.getElementById('bodySidebarToggle');
  const bodySidebarCollapsedTrigger = document.getElementById('bodySidebarCollapsedTrigger');

  // State Management
  let stateStack = [];
  let redoStack = [];
  let currentStepIndex = 1;
  let currentTheme = 'light'; // 'light', 'purewhite', 'nightblue', 'eyecare'
  let currentGender = 'female'; // 'female' or 'male'
  let currentFormat = 'long';   // 'long', 'short', 'script'

  // ==========================================================================
  // Custom Datasets (核心灵感、角色、世界观、冲突与情绪数据库)
  // ==========================================================================
  const conceptData = {
    romance: {
      title: "核心概念",
      desc: "《她重生后，决定毁灭最爱她的人》是一部高张力的豪门虐恋复仇剧本。主角林晚在前世被深爱的顾沉伤透，家族破产，坠楼身亡。今生重生回三年前，林晚决定带着所有的恨意，布下一个长达数年的商业与情感迷局，将高高在上的顾沉一步步拉下神坛，即使伤人伤己，也在所不惜。"
    },
    scifi: {
      title: "核心概念",
      desc: "《废土拾荒：我的属性无限爆》是一部末世科幻爽文。主角林凡作为钢骨聚居地最低微的属性拾荒者，在辐射风暴中觉醒了“神级提取系统”，能够提取废墟中遗留物资的源力属性。从基因锁开启到对抗古代防御机械潮，主角一步步完成机械飞升，重整废土世界。"
    }
  };

  const charactersData = {
    romance: [
      { name: "林晚", role: "女主 / 复仇核心", desc: "林氏集团千金，经历前世悲惨背叛后重生。表面柔弱顺从，内心冰冷坚毅，视复仇为唯一信仰。", avatar: "👩", status: "复仇意志: 90%" },
      { name: "顾沉", role: "男主 / 偏执财阀", desc: "顾氏财阀掌控者。性格冷酷残忍，唯独对林晚有着近乎病态的占有欲。前世与林晚误会重重，今生誓死不放手。", avatar: "🧑", status: "偏执度: 95%" },
      { name: "陆子修", role: "男二 / 温润医生", desc: "顶级私人医院院长，林晚青梅竹马。前世为保护林晚遭遇意外，今生是他默默在暗中提供医疗与情报支持。", avatar: "👨", status: "信任度: 85%" },
      { name: "林欣然", role: "女二 / 阴险白莲花", desc: "林晚的异母妹妹。外表纯洁无瑕，实则贪婪阴狠，前世侵吞林家家产的推手之一。对林晚极度嫉恨。", avatar: "👧", status: "嫉恨值: 80%" },
      { name: "顾临风", role: "男三 / 顾氏宿敌", desc: "顾沉的堂弟，顾氏集团旁支继承人。野心勃勃，私下与林晚达成密约，试图夺取顾沉的掌权人位置。", avatar: "👱", status: "野心值: 75%" },
      { name: "周管家", role: "关键证人", desc: "顾家别墅的老管家。掌握着当年林晚母亲死亡车祸的关键证据，目前持观望态度。", avatar: "👴", status: "开口几率: 30%" }
    ],
    scifi: [
      { name: "林凡", role: "男主 / 觉醒拾荒者", desc: "钢骨聚居地底层拾荒者，觉醒提取系统，能够不断强化自身属性，低调发育，行事稳健冷静。", avatar: "🧑", status: "源力等级: Lv.15" },
      { name: "雷刃", role: "聚居地守卫队长 / 盟友", desc: "性格刚毅的战斗改造人，手持高频振动战刀，前期怀疑林凡，后被其战力折服成为坚实后盾。", avatar: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"3\" y=\"11\" width=\"18\" height=\"10\" rx=\"2\"></rect><circle cx=\"8.5\" cy=\"16.5\" r=\"1.5\"></circle><circle cx=\"15.5\" cy=\"16.5\" r=\"1.5\"></circle><path d=\"M6 7V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3\"></path><path d=\"M12 4v3\"></path></svg>", status: "改造度: 75%" },
      { name: "独眼", role: "黑市铺主 / 恶霸", desc: "垄断交易市集的义眼商人，贪婪残忍，试图强行盘剥林凡的稀有拾荒材料，被利索反杀。", avatar: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><circle cx=\"12\" cy=\"12\" r=\"3\"></circle><path d=\"M12 1a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z\"></path></svg>", status: "威胁度: 20%" },
      { name: "索菲亚", role: "天才机械师 / 助手", desc: "天才少女，精通古文明废墟遗留机关，在遗迹探索中为林凡提供技术支持与战力辅助。", avatar: "👩", status: "好感度: 80%" }
    ]
  };

  const worldviewData = {
    romance: {
      factions: [
        { name: "顾氏财阀", role: "掌控者势力", desc: "庞大的跨国金融巨鳄，掌控城市的核心产业，等级分明，保安及法务团队极其强悍。" },
        { name: "林氏集团", role: "危机企业", desc: "主营百货与房地产的传统豪门，林晚家族产业。内忧外患，在林晚重生前已被顾氏暗中蚕食大半。" },
        { name: "白夜会所", role: "中立情报地", desc: "高阶豪门专属会所，暗流涌动。许多重大的商业密约与情感试探都在此处的雨夜发生。" }
      ],
      rules: [
        "契约锁死：顾沉与林晚的婚姻契约是各方关注的核心，林晚一旦撕毁契约，顾氏将直接发起对林氏的毁灭性清算。",
        "情感壁垒：林晚的重生是绝对秘密，她的复仇底牌在于顾沉对她盲目的爱。但若她对顾沉再次动摇，复仇计划将宣告失败。",
        "利益锁链：商战博弈完全符合现实金融逻辑，包含恶意收购、内幕交易、股权质押爆仓等手段。"
      ]
    },
    scifi: {
      factions: [
        { name: "钢骨聚居地", role: "生存大本营", desc: "依靠废弃军事防空掩体建立的人类聚居地，资源匮乏，受到荒野变异兽与失控古代机械的双重包围。" },
        { name: "黑星商会", role: "垄断黑市商会", desc: "黑市交易与义体改造成的掌控者，唯利是图，暗中搜集古文明芯片以达到垄断科技目的。" },
        { name: "古代防御者", role: "失控机械狂潮", desc: "大灾变前遗留下来的智能防卫机械，失去控制指令，无差别击杀所有生命体。" }
      ],
      rules: [
        "属性提取：主角独有能力，碰触蕴含能量 of 古文明遗存，可永久增加自身的体能或源力属性值。",
        "基因锁链：废土世界的强者阶梯，通过基因纯化冲破桎梏，共分为九阶，每阶获得跨越式战力增幅。",
        "超限辐射：强烈的辐射尘埃与酸雨交织，若无防毒面具与防护服，普通人类生存无法超过三小时。"
      ]
    }
  };

  const conflictsData = {
    romance: [
      { title: "会所雨夜重逢", status: "进行中", desc: "林晚重生第一天，在白夜会所门口遭遇暴雨。她必须在顾沉面前克制颤抖，扮演好‘依然深爱他’的温顺金丝雀。", intensity: 72 },
      { title: "白银宴会掌掴林欣然", status: "未开始", desc: "林欣然试图用前世的老套路，用一杯下药的酒陷害林晚名誉扫地。林晚将反客为主，借顾沉的手重创林欣然。", intensity: 85 },
      { title: "林氏股权保卫战", status: "未开始", desc: "顾沉的堂弟顾临风暗中联系林晚，建议以股权交换情报。林晚需要权衡是否要与虎谋皮，利用顾临风牵制顾沉。", intensity: 90 }
    ],
    scifi: [
      { title: "交易所反击独眼", status: "进行中", desc: "林凡携带高纯度闪光体材料进入市集，面临独眼的恶意压价和武力威胁，他需要展示实力震慑宵小。", intensity: 75 },
      { title: "地下遗迹争夺战", status: "未开始", desc: "黑星商会精锐小队也盯上了防空洞遗迹的核心能源，林凡必须利用地形在机械防卫兵合围中突围。", intensity: 88 },
      { title: "聚居地防守战", status: "未开始", desc: "古代机甲首领率领机械怪物潮合围钢骨防线，林凡需在前线力挽狂澜，操控领主核心解除危机。", intensity: 95 }
    ]
  };

  const emotionsData = {
    romance: [
      { name: "林晚的复仇意志", value: 90 },
      { name: "对顾沉的抗拒与动摇", value: 45 },
      { name: "顾沉的偏执掌控欲", value: 95 },
      { name: "林欣然的嫉恨值", value: 80 }
    ],
    scifi: [
      { name: "林凡的基因纯化度", value: 45 },
      { name: "提取系统解析进度", value: 30 },
      { name: "聚居地防守战备值", value: 65 },
      { name: "古代防御者狂暴度", value: 80 }
    ]
  };

  // Homepage Datasets (首页配置标签与灵感池)
  const femaleTagsPool = ['# 痛娇', '# 追妻火葬场', '# 双强', '# 无限流', '# 伪装者', '# 救赎向', '# 重生逆袭', '# 团宠', '# 甜宠', '# 师徒恋', '# 大女主'];
  const maleTagsPool = ['# 废柴逆袭', '# 幕后黑手', '# 赛博朋克', '# 升级流', '# 无敌流', '# 游戏入侵', '# 模拟器', '# 苟道流', '# 召唤流', '# 系统绑定', '# 兵王', '# 历史权谋', '# 凡人流'];

  const homepageRecs = {
    female: [
      { title: "如果反派知道自己只是小说角色？", meta: "高烈反转 · Meta叙事", popularity: "8.2k 人气", colorClass: "card-pink", prompt: "如果反派知道自己只是小说角色？高烈度反转，探讨命运与自由意志。" },
      { title: "她重生后，决定毁灭最爱她的人", meta: "豪门虐恋 · 致命复仇", popularity: "12.4k 人气", colorClass: "card-purple", prompt: "她重生后，决定毁灭最爱她的人。豪门虐恋，女主重生复仇顾沉。" },
      { title: "大小姐的贴身保镖是敌国卧底", meta: "禁忌之恋 · 双向伪装", popularity: "9.5k 人气", colorClass: "card-peach", prompt: "大小姐的贴身保镖是敌国卧底。相爱相杀，极致拉扯。" }
    ],
    male: [
      { title: "废土拾荒：我的属性无限爆", meta: "辐射废土 · 系统拾荒", popularity: "15.8k 人气", colorClass: "card-blue", prompt: "废土拾荒：我的属性无限爆。主角林凡在辐射废墟拾荒获得属性加成。" },
      { title: "全宗门读我心声后，人设集体崩塌了", meta: "修真咸鱼 · 心声泄露", popularity: "18.2k 人气", colorClass: "card-green", prompt: "全宗门读我心声后，人设集体崩塌了。搞笑修仙爽文。" },
      { title: "深渊领主：从提取细胞开始", meta: "基因进化 · 领主争霸", popularity: "11.4k 人气", colorClass: "card-cyan", prompt: "深渊领主：从提取细胞开始。基因提取，深渊崛起。" }
    ]
  };

  const trendingItemsData = {
    female: [
      { rank: 1, title: "闪婚后，偏执大叔每天都在吃醋", pop: "25.4w 人气", trend: "up", prompt: "闪婚后，偏执大叔每天都在吃醋。先婚后爱，甜宠文。" },
      { rank: 2, title: "凤回巢：庶女毒妃不好惹", pop: "21.2w 人气", trend: "up", prompt: "凤回巢：庶女毒妃不好惹。重生宅斗爽文。" },
      { rank: 3, title: "玫瑰禁区：顾总，别来无恙", pop: "18.9w 人气", trend: "down", prompt: "玫瑰禁区：顾总，别来无恙。都市虐恋，破镜重圆。" },
      { rank: 4, title: "诡异降临：我在怪谈里看小抄", pop: "14.5w 人气", trend: "up", prompt: "诡异降临：我在怪谈里看小抄。通关死亡副本。" },
      { rank: 5, title: "模拟器：我能看见爆款未来", pop: "11.2w 人气", trend: "neutral", prompt: "模拟器：我能看见爆款未来。金手指爽文。" },
      { rank: 6, title: "我用美食征服星际野兽", pop: "9.3w 人气", trend: "up", prompt: "我用美食征服星际野兽。星际种植升级流。" }
    ],
    male: [
      { rank: 1, title: "独步荒原：从机械飞升开始", pop: "28.6w 人气", trend: "up", prompt: "独步荒原：从机械飞升开始。废土飞升爽文。" },
      { rank: 2, title: "修仙：我能提取万物属性", pop: "24.1w 人气", trend: "up", prompt: "修仙：我能提取万物属性。凡人流修仙。" },
      { rank: 3, title: "星际佣兵：我的战机无限进化", pop: "19.5w 人气", trend: "neutral", prompt: "星际佣兵：我的战机无限进化。机甲星战文。" },
      { rank: 4, title: "诡异降临：我在怪谈里看小抄", pop: "14.5w 人气", trend: "up", prompt: "诡异降临：我在怪谈里看小抄。通关死亡副本。" },
      { rank: 5, title: "模拟器：我能看见爆款未来", pop: "11.2w 人气", trend: "neutral", prompt: "模拟器：我能看见爆款未来。金手指爽文。" },
      { rank: 6, title: "我用美食征服星际野兽", pop: "9.3w 人气", trend: "up", prompt: "我用美食征服星际野兽。星际种植升级流。" }
    ]
  };

  // Detailed document source data for the right sidebar reader
  const outlineSourceTexts = {
    "romance_2": \`### 第二章：决意复仇 · 设定大纲原文
【大纲定位】本章属于起承转合中的“起”，重在交代女主林晚重生后的复仇意志以及与顾沉的首次会面冲突。
【核心情节】
1. 林晚从前世死亡的噩梦中惊醒，确认自己回到了三年前与顾沉联姻的前夕。
2. 在白夜会所门口，林晚故意在大雨中等待顾沉，利用顾沉的强占有欲与偏执欲，主动示弱，答应重归于好。
3. 借力打力，在回顾家别墅的途中，引诱顾沉针对林欣然，拉开复仇大幕。
【冲突级别】B级，情感拉扯与内心抗衡，无剧烈物理冲突。
【行文基调】压抑、暗色、冷冽雨夜风。\`,
    "romance_3": \`### 第三章：暗流涌动 · 设定大纲原文
【大纲定位】商业做空与联姻续约，女主正式打入顾氏商业版图外围。
【核心情节】
1. 顾沉抛出数额巨大的注资协议，逼迫林家继续联姻。
2. 林晚在协议书前，看似妥协，实则利用林氏的代持漏洞，布下反向吞噬的商战陷阱。
3. 联合顾临风在二级市场建仓，准备阻击顾氏股票。
【冲突级别】A级，涉及恶意收购与内幕交易。\`,
    "romance_4": \`### 第四章：初见端倪 · 设定大纲原文
【大纲定位】线索收集与外力合作，男二陆医生正式切入局中。
【核心情节】
1. 陆子修将一份顾氏医疗项目的绝密材料交予林晚。
2. 材料揭示了顾沉私下秘密搜寻她母亲车祸线索的行为，林晚开始动摇对前世死因的认知。
3. 顾沉在暗中调查并阻挠林晚与陆子修的见面。
【冲突级别】B+级，多角猜忌与悬疑铺陈。\`,
    "romance_5": \`### 第五章：试探与反击 · 设定大纲原文
【大纲定位】首战告捷，林欣然炮灰出局。
【核心情节】
1. 宴会风波：林欣然勾结侍应生设计给林晚下药，意图名誉扫地。
2. 林晚以退为进，诱骗顾沉出面当场封杀林欣然。
3. 顾沉偏执爆表，亲手处置林欣然，林晚借刀杀人手法初显锋芒。
【冲突级别】S级，剧烈社交对立与爽快打脸。\`,
    "scifi_1": \`### 第一章：属性拾荒 · 设定大纲原文
【大纲定位】系统激活与基础生存，展示废土世界的荒凉与主角金手指。
【核心情节】
1. 主角林凡在辐射风暴余波中清理废墟，发现古文明闪光体。
2. 碰触光团，系统觉醒，提取“机体源力属性”，属性提升。
3. 击杀荒原鬣蜥，获取生存补给。
【冲突级别】B+级，人与废土环境、辐射怪物的搏斗。\`,
    "scifi_2": \`### 第二章：废土猎杀 · 设定大纲原文
【大纲定位】主角战力初步展现，与荒野危机正面交锋。
【核心情节】
1. 林凡利用身法深入废墟地带，搜寻变异水源。
2. 遭遇鬣蜥群合围，林凡沉着迎战，开启基因觉醒初阶。
3. 夺取水源并带回流浪营地。
【冲突级别】A级，动作与战斗。\`,
    "scifi_3": \`### 第三章：聚居地风云 · 设定大纲原文
【大纲定位】势力冲突显现，主角打入聚居地交易市集。
【核心情节】
1. 主角携带战利品进入“钢骨聚居地”交易所。
2. 遭遇地头蛇“独眼”的低价盘剥，双方发生口角与冲突。
3. 主角凭借实力反制对方，引起聚居地掌控者的注意。
【冲突级别】B+级，人际冲突与利益争夺。\`,
    "scifi_4": \`### 第四章：遗迹探秘 · 设定大纲原文
【大纲定位】世界观拓展，古文明遗迹探索。
【核心情节】
1. 聚居地首领邀请林凡加入地下防空洞遗迹 of 探索队伍。
2. 探索过程中遭遇古代防御机械兵。
3. 主角发现前世科技资料，解锁核心模块。
【冲突级别】A+级，机关解密与人机对战。\`,
    "scifi_5": \`### 第五章：机械狂潮 · 设定大纲原文
【大纲定位】高潮爆发，聚居地抵御机械怪物潮。
【核心情节】
1. 警报拉响，大批失控的古代防御机械涌向钢骨聚居地。
2. 主角率领防守小队在前线死守。
3. 主角利用金手指操控核心机械领主，平息危机，成为聚居地英雄。
【冲突级别】S级，战争级别防守战。\`
  };

  const bodySourceTexts = {
    "romance_2.1": \`### 2.1 夜色中的对话 · 正文手稿原文
暴雨无情地砸在白夜会所的钢筋玻璃穹顶上，发出令人烦躁的闷响。
林晚紧紧抓着手提包的链条，指甲深陷在皮质里。她的风衣已经有些湿了，冷风吹过来，激起一层细密的战栗。但她没有动，目光死死盯着红毯尽头那辆黑色的迈巴赫。
车门推开，黑色的雨伞撑起，顾沉挺拔的身影从水雾中走出来。他英俊的脸上没有任何表情，唯独看向林晚时，黑眸深处翻涌着令人心悸的占有欲。
“晚晚，你在惩罚我，还是在作践你自己？”他的声音低沉而沙哑，在雨声中显得极有质感。
林晚抬起头，雨水顺着她苍白的面颊滑落，让人分不清那是泪还是水。她前世临死前坠楼的恐惧在这一刻消散在无边的恨意中。她逼着自己弯下唇角，露出前世他最爱的温柔笑容：
“阿沉，我只是想明白了一些事。我想回家了，带我走，好不好？”
顾沉的指骨在伞柄上骤然捏紧，呼吸微滞。她有多久没用这样温顺的语气叫他了？明知道眼前这可能是一个美丽的深渊，他却依然控制不住地想要沉沦。\`,
    "romance_2.2": \`### 2.2 决定的代价 · 正文手稿原文
豪华车内一片死寂，只有暖气静静吐信。
林晚靠在座椅上，用顾沉的大衣裹紧身体，低声道：“阿沉，林氏集团的采购渠道链，我希望能由我的团队来对接。作为交换，我会在联姻协议上签下我的名字。”
顾沉侧脸隐没在路灯划过的阴影中，冷笑道：“晚晚，你在跟我做交易？你觉得你现在还有筹码吗？”
“我的筹码是你对我的不甘心。”林晚直视着他。
顾沉猛地倾身，将她逼至车门角落，修长的手指捏住她的下巴，逼迫她对视：“很好，那就让让我看看，你的妥协能换来什么。”\`,
    "romance_2.3": \`### 2.3 计划的第一步 · 正文手稿原文
林晚在夜里三点被惊醒，浑身被冷汗浸透。
她拉开抽屉，翻出暗藏的U盘，里面录入着顾氏集团在西区开发案中所有的漏洞与违规数据。
“第一步，先拿到西区的物资集散主导权……”林晚轻抚着锁骨上的伤疤，眼神在月色下犹如冰冻的潭水。
翌日，顾氏在发布会上意外宣布，林晚以项目合伙人身份正式入职管理层。所有人都以为林家千金依靠顾沉的偏爱登堂入室，唯有林欣然在屏幕前咬碎了牙关。\`,
    "scifi_1.1": \`### 1.1 属性拾荒者 · 正文手稿原文
风沙打在锈蚀的装甲板上，发出沙沙的声响。
林凡拉了拉防毒面具的系带，手里的多功能撬棍熟练地拨开一块废墟瓦砾。这是第三十七号辐射区，白天温度高达四十五度，几乎没有活物能在此生存。
突然，他的撬棍碰到了一个冰冷的硬物。拨开沙尘，那是一枚泛着微光的银色徽章，上面雕刻着古文明的齿轮标志。
【检测到可提取能量。源力属性 +1】
一行淡蓝色的光幕在林凡眼前闪过，紧接着，一股温暖 of 洪流涌入四肢百骸，原本疲惫不堪的肌肉瞬间充满了狂暴的爆发力。他握紧撬棍，嘴角微微上扬——在这该死的废土上，他终于有了活下去的本钱。\`,
    "scifi_1.2": \`### 1.2 基因锁开启 · 正文手稿原文
源力的流动越来越快，宛如一条灼热的火龙在林凡的经脉中奔腾。
他闭上双眼，感受着体内深处有一层无形的桎梏正在被狠狠冲撞。
咔哒。
一声轻响在灵魂深处响起，系统的红色警告骤然转绿：【检测到宿主基因序列重组，一阶基因锁已开启，力量增幅15%】。
睁开眼，视界变得前所未有的清晰，甚至能看清沙尘暴中每一颗微粒的轨迹。\`,
    "scifi_1.3": \`### 1.3 鬣蜥肉汤的滋味 · 正文手稿原文
简陋的铁锅里，水正咕嘟咕嘟地沸腾着。
几块洗净的鬣蜥肉在滚水中翻滚，散发出一种混杂着泥土与野性霸气的奇异香气。
在废土上，这是难得的奢侈品。林凡用木勺盛起一小口吹凉送入嘴里，虽然略显粗糙，但那股实打实的能量感迅速补充着消耗 of 体能。
吃饱喝足，他看着锅底倒映出的双眼，亮如夜星。\`
  };

  // 1. Navigation View Switcher (全局视图切换)
  function switchView(viewId) {
    const views = document.querySelectorAll('.workspace-view');
    views.forEach(v => {
      v.classList.remove('active');
      if (v.id === viewId) {
        v.classList.add('active');
      }
    });
  }

  // 2. Sidebar Tree Label Dynamic Update (动态更新侧边栏目录)
  function updateSidebarTree(projectType) {
    const isSciFi = (projectType === 'scifi');
    
    // Select outline branch headers
    const branchHeaders = document.querySelectorAll('.outline-tree .tree-node.branch > .tree-node-header .tree-node-title');
    if (branchHeaders.length >= 2) {
      branchHeaders[0].textContent = isSciFi ? '卷一 · 废土生存' : '卷一 · 重生之始';
      branchHeaders[1].textContent = isSciFi ? '卷二 · 深入禁区' : '卷二 · 迷雾之中';
    }

    // Select outline leaf nodes
    const leafNodes = document.querySelectorAll('.outline-tree .tree-node.leaf .tree-node-title');
    const scifiChapterTitles = [
      '第1章 属性拾荒',
      '第2章 废土猎杀',
      '第3章 聚居地风云',
      '第4章 遗迹探秘',
      '第5章 机械狂潮'
    ];
    const romanceChapterTitles = [
      '第1章 两夜重生',
      '第2章 决意复仇',
      '第3章 暗流涌动',
      '第4章 初见端倪',
      '第5章 试探与反击'
    ];
    
    leafNodes.forEach((node, idx) => {
      if (isSciFi) {
        if (scifiChapterTitles[idx]) node.textContent = scifiChapterTitles[idx];
      } else {
        if (romanceChapterTitles[idx]) node.textContent = romanceChapterTitles[idx];
      }
    });

    // Select body item header
    const bodyHeader = document.querySelector('.body-list .body-item-header span');
    if (bodyHeader) {
      bodyHeader.textContent = isSciFi ? '第1章 属性拾荒' : '第2章 决意复仇';
    }

    // Select body nodes
    const bodyNodes = document.querySelectorAll('.body-list .body-node');
    const scifiSectionTitles = [
      '1.1 属性拾荒者',
      '1.2 基因锁开启',
      '1.3 鬣蜥肉汤的滋味'
    ];
    const romanceSectionTitles = [
      '2.1 夜色中的对话',
      '2.2 决定的代价',
      '2.3 计划的第一步'
    ];

    bodyNodes.forEach((node, idx) => {
      if (isSciFi) {
        if (scifiSectionTitles[idx]) {
          node.textContent = scifiSectionTitles[idx];
          node.setAttribute('data-section', \`1.\${idx+1}\`);
        }
      } else {
        if (romanceSectionTitles[idx]) {
          node.textContent = romanceSectionTitles[idx];
          node.setAttribute('data-section', \`2.\${idx+1}\`);
        }
      }
    });
  }

  // 3. Refresh Active Reader Pane Content (刷新当前阅读原文)
  function refreshActiveContent() {
    const activeLeaf = document.querySelector('.outline-tree .tree-node.leaf.active');
    const activeBody = document.querySelector('.body-list .body-node.active');
    
    if (activeBody) {
      const sectionNum = activeBody.getAttribute('data-section');
      const title = activeBody.textContent;`);
})(window.StoryStudio);
