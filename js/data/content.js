// 演示内容库：所有文案均为原型阶段的待验证假设，不构成医学诊断或治疗建议。
// 后续可由特教督导、家长与儿童顾问逐条审阅修改。

export const APP_META = {
  name: '星畔',
  slogan: '让表达有出口，让生活有支持',
  version: '0.2.0 原型',
};

export const AI_NOTICE = 'AI 辅助信息，仅供老师与家长参考，不构成医学诊断或治疗建议。';

/* ------------------------------------------------------------------ */
/* 儿童端 · 常驻核心词（任何表达方式下都固定可见）                        */
/* 低龄、前识字儿童优先需要的核心沟通词，短词 + 图标 + 语音 + 颜色区分      */
/* ------------------------------------------------------------------ */

export const CORE_WORDS = [
  { id: 'stop', label: '停一停', speak: '停一停', icon: 'hand', tone: 'clay' },
  { id: 'help', label: '帮帮我', speak: '帮帮我', icon: 'hands', tone: 'gold' },
  { id: 'no', label: '不要', speak: '不要', icon: 'x', tone: 'ink' },
  { id: 'more', label: '还要', speak: '还要', icon: 'plus', tone: 'sage' },
  { id: 'done', label: '好了', speak: '好了', icon: 'check', tone: 'sky' },
  { id: 'again', label: '再来一次', speak: '再来一次', icon: 'refresh', tone: 'sand' },
];

/* ------------------------------------------------------------------ */
/* 儿童端 · 真实图片型（图片卡）                                         */
/* ------------------------------------------------------------------ */

export const EXPRESSION_CATEGORIES = [
  {
    id: 'want',
    label: '我要',
    icon: 'hand',
    thumb: 'water',
    tone: 'sage',
    hint: '点一张图，说出你想要什么',
    items: [
      { id: 'water', label: '喝水', speak: '我要喝水', img: 'water' },
      { id: 'snack', label: '吃东西', speak: '我要吃东西', img: 'snack' },
      { id: 'rest', label: '休息一下', speak: '我想休息一下', img: 'rest' },
      { id: 'outside', label: '出去玩', speak: '我要出去玩', img: 'outside' },
      { id: 'toilet', label: '上厕所', speak: '我要上厕所', img: 'toilet' },
      { id: 'music', label: '听音乐', speak: '我要听音乐', img: 'music' },
      { id: 'hug', label: '抱抱', speak: '我想要抱抱', img: 'hug' },
      { id: 'quiet', label: '安静一会儿', speak: '我想安静一会儿', img: 'quiet' },
    ],
  },
  {
    id: 'like',
    label: '我喜欢',
    icon: 'heart',
    thumb: 'park',
    tone: 'clay',
    hint: '点一张图，说出你喜欢什么',
    items: [
      { id: 'music', label: '听音乐', speak: '我喜欢听音乐', img: 'music' },
      { id: 'hug', label: '抱抱', speak: '我喜欢抱抱', img: 'hug' },
      { id: 'park', label: '去公园', speak: '我喜欢去公园', img: 'park' },
      { id: 'toys', label: '玩拼图和玩具', speak: '我喜欢玩拼图和玩具', img: 'toys' },
      { id: 'books', label: '看书画画', speak: '我喜欢看书和画画', img: 'books' },
      { id: 'snack', label: '吃小点心', speak: '我喜欢吃小点心', img: 'snack' },
      { id: 'outside', label: '出去玩', speak: '我喜欢出去玩', img: 'outside' },
      { id: 'quiet', label: '安静的地方', speak: '我喜欢安静的地方', img: 'quiet' },
    ],
  },
  {
    id: 'dislike',
    label: '我不喜欢',
    icon: 'cloudRain',
    thumb: 'loud',
    tone: 'sky',
    hint: '点一张图，说出你不喜欢什么',
    items: [
      { id: 'loud', label: '太吵了', speak: '我不喜欢太吵了', img: 'loud' },
      { id: 'bright', label: '太亮了', speak: '我不喜欢太亮了', img: 'bright' },
      { id: 'rush', label: '被催促', speak: '我不喜欢被催促', img: 'rush' },
      { id: 'crowd', label: '人太多', speak: '我不喜欢人太多', img: 'crowd' },
    ],
  },
  {
    id: 'dontwant',
    label: '我不想',
    icon: 'hand',
    thumb: 'stop',
    tone: 'sand',
    hint: '点一张图，说出你不想做什么',
    items: [
      { id: 'bed', label: '睡觉', speak: '我不想睡觉', img: 'bed' },
      { id: 'bath', label: '洗澡', speak: '我不想洗澡', img: 'bath' },
      { id: 'toothbrush', label: '刷牙', speak: '我不想刷牙', img: 'toothbrush' },
      { id: 'clothes', label: '换衣服', speak: '我不想换衣服', img: 'clothes' },
      { id: 'outside', label: '出门', speak: '我不想出门', img: 'outside' },
      { id: 'park', label: '回家', speak: '我不想回家', img: 'park' },
    ],
  },
  {
    id: 'feel',
    label: '我的感受',
    icon: 'smile',
    thumb: 'happy',
    tone: 'sage',
    hint: '点一张图，告诉我你现在的感受',
    items: [
      { id: 'happy', label: '开心', speak: '我现在很开心', img: 'happy' },
      { id: 'sad', label: '难过', speak: '我现在有点难过', img: 'sad' },
      { id: 'angry', label: '生气', speak: '我现在有点生气', img: 'angry' },
      { id: 'scared', label: '害怕', speak: '我现在有点害怕', img: 'scared' },
      { id: 'tired', label: '累了', speak: '我累了', img: 'tired' },
      { id: 'unwell', label: '不舒服', speak: '我不舒服', img: 'unwell' },
      { id: 'loud', label: '太吵了，难受', speak: '太吵了，我很难受', img: 'loud' },
      { id: 'calm', label: '平静', speak: '我现在很平静', img: 'calm' },
    ],
  },
  {
    id: 'help',
    label: '我需要帮助',
    icon: 'hands',
    thumb: 'help',
    tone: 'clay',
    hint: '点一张图，告诉别人你需要什么帮助',
    items: [
      { id: 'help', label: '帮帮我', speak: '我需要帮助，请帮帮我', img: 'help' },
      { id: 'hug', label: '抱抱我', speak: '我需要一个抱抱', img: 'hug' },
      { id: 'quiet', label: '让我安静一会儿', speak: '我想安静一会儿，可以吗', img: 'quiet' },
      { id: 'rest', label: '我想休息', speak: '我需要休息一下', img: 'rest' },
      { id: 'unwell', label: '我不舒服', speak: '我不舒服，需要帮忙', img: 'unwell' },
      { id: 'toilet', label: '陪我去上厕所', speak: '我想去上厕所，可以陪我吗', img: 'toilet' },
    ],
  },
  {
    id: 'other',
    label: '我想说',
    icon: 'message',
    thumb: 'thumbsup',
    tone: 'ink',
    hint: '还有一些话，也可以用图片说',
    items: [
      { id: 'thumbsup', label: '好的', speak: '好的，可以', img: 'thumbsup' },
      { id: 'stop', label: '不要，停一下', speak: '不要，停一下', img: 'stop' },
      { id: 'wait', label: '等一等', speak: '请等一等', img: 'wait' },
      { id: 'heart', label: '我爱你', speak: '我爱你', img: 'heart' },
      { id: 'books', label: '我想画画', speak: '我想画画或者看书', img: 'books' },
      { id: 'toys', label: '再来一次', speak: '再来一次', img: 'toys' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* 儿童端 · 我的身体（感觉与身体状态 + 可以怎么帮我）                    */
/* 这是低龄儿童表达感觉、请求支持与自我倡导的图卡，不是感统训练或治疗。   */
/* ------------------------------------------------------------------ */

export const BODY_SENSATIONS = [
  { id: 'loud', label: '太吵了', speak: '太吵了，我很难受', img: 'loud', tone: 'clay' },
  { id: 'bright', label: '太亮了', speak: '太亮了，我眼睛不舒服', img: 'bright', tone: 'sand' },
  { id: 'crowd', label: '人太多了', speak: '人太多了，我有点紧张', img: 'crowd', tone: 'sky' },
  { id: 'hot', label: '太热了', speak: '太热了，我不舒服', img: 'hot', tone: 'clay' },
  { id: 'cold', label: '太冷了', speak: '太冷了，我不舒服', img: 'cold', tone: 'sky' },
  { id: 'move', label: '想动一动', speak: '我想动一动', img: 'move', tone: 'sage' },
  { id: 'quiet', label: '想安静', speak: '我想安静一下', img: 'quiet', tone: 'sage' },
  { id: 'squeeze', label: '想被抱紧', speak: '我想要抱紧一点', img: 'hug', tone: 'clay' },
  { id: 'tired', label: '累了', speak: '我累了', img: 'tired', tone: 'sand' },
  { id: 'unwell', label: '不舒服', speak: '我身体不舒服', img: 'unwell', tone: 'clay' },
  { id: 'hungry', label: '肚子饿了', speak: '我肚子饿了', img: 'snack', tone: 'sand' },
  { id: 'stop', label: '想停下来', speak: '我想停一停', img: 'stop', tone: 'ink' },
];

export const BODY_SUPPORTS = [
  { id: 'earmuffs', label: '戴耳罩', speak: '请帮我戴上耳罩', img: 'earmuffs', tone: 'sage' },
  { id: 'quietCorner', label: '去安静角', speak: '我想去安静角待一会儿', img: 'quiet', tone: 'sage' },
  { id: 'hug', label: '抱抱我', speak: '请抱抱我', img: 'hug', tone: 'clay' },
  { id: 'water', label: '喝口水', speak: '我想喝口水', img: 'water', tone: 'sky' },
  { id: 'dim', label: '把灯调暗', speak: '请把灯调暗一点', img: 'nightlight', tone: 'sand' },
  { id: 'move', label: '动一动', speak: '我想动一动身体', img: 'move', tone: 'sage' },
  { id: 'rest', label: '休息一下', speak: '我想休息一下', img: 'rest', tone: 'sky' },
  { id: 'walk', label: '走一走', speak: '我想走一走', img: 'outside', tone: 'sand' },
  { id: 'tellAdult', label: '告诉大人', speak: '我不舒服，请帮我告诉大人', img: 'doctor', tone: 'clay' },
];

/* ------------------------------------------------------------------ */
/* 儿童端 · 创意互动型（创意台）                                         */
/* ------------------------------------------------------------------ */

export const CREATIVE_TOKENS = [
  { id: 'play', label: '我想玩', speak: '我想玩', icon: 'blocks', img: 'toys', tone: 'sage' },
  { id: 'rest', label: '我想休息', speak: '我想休息一下', icon: 'moon', img: 'rest', tone: 'sky' },
  { id: 'music', label: '我想听音乐', speak: '我想听音乐', icon: 'music', img: 'music', tone: 'clay' },
  { id: 'hug', label: '我想抱抱', speak: '我想要抱抱', icon: 'heart', img: 'hug', tone: 'clay' },
  { id: 'outside', label: '我想出去', speak: '我想出去玩', icon: 'map', img: 'outside', tone: 'sage' },
  { id: 'quiet', label: '我想安静一下', speak: '我想安静一下', icon: 'leaf', img: 'quiet', tone: 'sage' },
  { id: 'noTalk', label: '我现在不想说话', speak: '我现在不想说话', icon: 'mute', tone: 'ink' },
  { id: 'sad', label: '我有点难过', speak: '我现在有点难过', icon: 'cloudRain', img: 'sad', tone: 'sky' },
  { id: 'happy', label: '我很开心', speak: '我现在很开心', icon: 'sun', img: 'happy', tone: 'sand' },
  { id: 'help', label: '我需要帮助', speak: '我需要帮助', icon: 'hands', img: 'help', tone: 'clay' },
  { id: 'draw', label: '我想画画', speak: '我想画画', icon: 'palette', tone: 'clay' },
  { id: 'story', label: '我想听故事', speak: '我想听故事', icon: 'book', img: 'books', tone: 'sand' },
];

export const CREATIVE_CHARACTERS = [
  { id: 'fox', name: '小狐', tone: 'clay', note: '好奇，喜欢问为什么' },
  { id: 'whale', name: '小鲸', tone: 'sky', note: '安静，唱歌很好听' },
  { id: 'bear', name: '小熊', tone: 'sand', note: '慢热，抱起来很暖' },
  { id: 'star', name: '小星', tone: 'gold', note: '喜欢发光和做梦' },
];

export const CREATIVE_SCENES = [
  { id: 'room', name: '我的房间', tone: 'sand' },
  { id: 'meadow', name: '草地', tone: 'sage' },
  { id: 'sea', name: '海边', tone: 'sky' },
  { id: 'night', name: '星空', tone: 'ink' },
];

export const STUDIO_STICKERS = [
  { id: 'star', name: '星星' },
  { id: 'moon', name: '月亮' },
  { id: 'sun', name: '太阳' },
  { id: 'cloud', name: '云朵' },
  { id: 'flower', name: '小花' },
  { id: 'tree', name: '小树' },
  { id: 'heart', name: '爱心' },
  { id: 'balloon', name: '气球' },
  { id: 'rainbow', name: '彩虹' },
  { id: 'music', name: '音符' },
  { id: 'book', name: '绘本' },
  { id: 'boat', name: '小船' },
];

/* ------------------------------------------------------------------ */
/* 家长端 · 情境与帮助方式                                               */
/* ------------------------------------------------------------------ */

export const SCENARIOS = [
  {
    id: 'emotion',
    title: '情绪问题',
    short: '哭闹、崩溃、停不下来',
    icon: 'waves',
    tone: 'clay',
    intro: '情绪很满的时候，先让身体安全，再慢慢找回连接。',
  },
  {
    id: 'refuse',
    title: '拒绝活动',
    short: '不想做、不配合、拖延',
    icon: 'hand',
    tone: 'sage',
    intro: '拒绝也是一种表达。先接住“不想”，再一起找下一步。',
  },
  {
    id: 'communicate',
    title: '沟通困难',
    short: '说不出、看不懂、总是猜',
    icon: 'message',
    tone: 'sky',
    intro: '说不出来，不等于没有想法。我们可以换一种方式听懂他。',
  },
  {
    id: 'selfcare',
    title: '生活自理',
    short: '吃饭、洗漱、穿衣、如厕',
    icon: 'home',
    tone: 'sand',
    intro: '把大任务拆成小步，让孩子能参与、能选择、也能停下来。',
  },
  {
    id: 'outside',
    title: '外出困难',
    short: '出门、坐车、逛超市、走亲访友',
    icon: 'map',
    tone: 'sage',
    intro: '提前知道会发生什么，会让人安心一点。',
  },
  {
    id: 'other',
    title: '其他问题',
    short: '说不清，也可以直接告诉我',
    icon: 'dots',
    tone: 'ink',
    intro: '不用先想清楚问题是什么。从你看到的一件小事开始就好。',
  },
];

export const HELP_TYPES = [
  {
    id: 'now',
    title: '现在告诉我怎么做',
    short: '给我 3 个可以立刻做的小步骤',
    icon: 'steps',
    tone: 'sage',
  },
  {
    id: 'understand',
    title: '帮我理解可能发生了什么',
    short: '列出几种可能，不贴标签',
    icon: 'compass',
    tone: 'sky',
  },
  {
    id: 'methods',
    title: '给我一些可以尝试的方法',
    short: '2–3 个可以慢慢试的办法',
    icon: 'lightbulb',
    tone: 'clay',
  },
  {
    id: 'record',
    title: '帮我记录，之后与老师讨论',
    short: '把刚才的情况整理成一段话',
    icon: 'notebook',
    tone: 'sand',
  },
  {
    id: 'tired',
    title: '我现在很累，只想获得简单支持',
    short: '不解释、不分析，只说最少的事',
    icon: 'cup',
    tone: 'ink',
  },
];

/* ------------------------------------------------------------------ */
/* 家长端 · 分步支持内容（6 个情境 × 5 种帮助方式）                       */
/* ------------------------------------------------------------------ */

export const SUPPORT = {
  emotion: {
    steps: [
      {
        title: '先把环境降下来',
        text: '关掉或调小让你和孩子都紧绷的声音、灯光，请旁边的人稍微退开一点。这时少说话，句子越短越好。',
      },
      {
        title: '陪在旁边，保证安全',
        text: '蹲下来，和孩子差不多高，保持一点距离。他愿意被抱就抱，不愿意就安静待在旁边。先不讲道理，也不问“为什么”。',
      },
      {
        title: '等身体慢下来，再连接',
        text: '等哭声或动作缓下来，递一张感受卡或一杯水，只说一句：“我在这里。”他不想互动也没关系，继续等一会儿。',
      },
    ],
    safety: '如果有撞头、咬自己、跑向危险的地方，先移开危险物，用最少的话保护身体安全；必要时寻求身边人帮助或就医。',
    understand: {
      intro: '孩子不是在“故意闹”。情绪很满时，身体往往比语言先反应。下面只是几种常见的可能，不是结论：',
      possibilities: [
        { title: '感官过载', text: '声音、灯光、人多、衣服触感，让身体先受不了了。' },
        { title: '表达受挫', text: '想要什么却说不出来，或者别人没有听懂。' },
        { title: '计划被打断', text: '正在做的事被突然叫停，或和预想的不一样。' },
        { title: '身体不舒服', text: '饿了、累了、疼、没睡好，也会让情绪更容易满出来。' },
      ],
      notice: '事后可以留意：爆发前 5 分钟发生了什么？当时的声音、光线和周围的人是什么样的？',
    },
    methods: [
      {
        title: '安静角（不是惩罚）',
        text: '在家的一角放软垫、耳罩、喜欢的书或玩具。平时就去坐坐，让它成为孩子自己可以选的“充电站”，而不是不听话才去的地方。',
      },
      {
        title: '感受卡 + 二选一',
        text: '等情绪稍缓，拿出“开心 / 难过 / 生气 / 害怕 / 累”的图片卡，问：“是像这个，还是像这个？”一次只给两个选择。可以在儿童端“我的感受”里找到这些图卡。',
      },
      {
        title: '提前预告 + 过渡物',
        text: '对可预见的转变提前 5 分钟说，配合计时器或图片。出门、洗澡时带上一个熟悉的物件，让变化有东西陪着。',
      },
    ],
    tired: {
      lead: '你现在不需要再做得很完美。孩子情绪很满的时候，你已经做了很多。',
      oneThing: '把声音关小一点，坐在孩子旁边，什么都不说，陪 30 秒。',
      close: '如果连这也很累，就先照顾你自己：喝口水、深呼吸。其他事情可以等一下。',
    },
    record: {
      guide: '不用写得很完整。选几个关键词，或者用一段话、一段语音记下刚才的情况，我会把它整理成可以给老师看的观察记录。',
      placeholder: '例如：刚刚发生了什么？你做了什么？孩子后来怎么样了？',
      tags: ['突然发生', '有提前预告', '持续较久', '已经平复', '不确定原因', '我也很累'],
      routineLinks: [],
    },
  },

  refuse: {
    steps: [
      {
        title: '先接住“不想”',
        text: '说一句：“你现在不想做，我知道了。”拒绝本身也是一种表达，不等于故意作对。先不急着说服。',
      },
      {
        title: '给两个都可以接受的选择',
        text: '比如：“你想先穿左脚，还是先穿右脚？”“你想再玩 2 分钟，还是现在把玩具放进盒子？”选择要具体、有限。',
      },
      {
        title: '把任务变小，或允许暂停',
        text: '只做第一步：“我们先把牙刷拿起来”“先坐到门口”。允许暂停 1 分钟再回来，常常比硬拉更有效。',
      },
    ],
    safety: '如果不做会涉及安全（比如过马路、碰危险物品），先保证安全，可以直接抱开并简短说明。',
    understand: {
      intro: '孩子说“不”的时候，可能有很多原因。下面几种可能，帮我们换一个角度看：',
      possibilities: [
        { title: '转换困难', text: '从喜欢的事切换到另一件事，对大脑来说像是突然刹车。' },
        { title: '任务太难或太模糊', text: '“快点穿衣服”其实包含很多步骤，他可能不知道从哪开始。' },
        { title: '想要一点掌控感', text: '说“不”是他能表达“我自己来决定”的方式。' },
        { title: '身体状态', text: '困、饿、累或感官不舒服时，配合度自然会下降。' },
      ],
      notice: '看看孩子拒绝的是“这件事本身”，还是“被要求的方式”。换一种说法或换一个时间，结果可能不同。',
    },
    methods: [
      {
        title: '视觉流程卡',
        text: '把要做的事拆成 3 步图片，贴在对应的地方，让孩子自己指下一步。大人不用反复口头催。可以在“生活流程图片”里找到洗漱、出门、睡前等流程。',
      },
      {
        title: '先…再… + 计时器',
        text: '“先刷牙，再听一首歌。”用沙漏或手机计时器，把“等一下”变成看得见的时间。',
      },
      {
        title: '把选择放进流程',
        text: '在必须做的事里留一个小选择：先洗脸还是先刷牙、用蓝毛巾还是黄毛巾，让孩子有一点参与感。',
      },
    ],
    tired: {
      lead: '孩子拒绝时，先不用把它当成一场必须赢的拉扯。',
      oneThing: '蹲下来，说一句“我知道你不想”，然后安静地等 10 秒。',
      close: '如果今天实在没力气，允许这件事晚一点，或者只完成最小的一步。',
    },
    record: {
      guide: '选几个关键词或写一句就好，不用把事情想清楚。',
      placeholder: '例如：他不想做什么？当时你怎么说？后来怎么结束的？',
      tags: ['不想出门', '不想洗澡/刷牙', '不想吃饭', '不想睡觉', '玩得正开心被打断', '要求来得太突然', '我已经说了很多遍'],
      routineLinks: ['wake', 'wash', 'outside'],
    },
  },

  communicate: {
    steps: [
      {
        title: '先换一种方式：看看和指一指',
        text: '如果孩子说不出，先别追问“你要什么”。拿出 2 张相关的图片或实物放在他面前：“是这个，还是这个？”',
      },
      {
        title: '等 10 秒，不替他说完',
        text: '给孩子一点时间。看、指、伸手、发出声音、拉你过去，都是表达。他表达后立刻回应，并帮他说出来：“哦，你要喝水。”',
      },
      {
        title: '把猜测变成确认',
        text: '不确定时，说：“我猜你想……对吗？”点头、看一眼、没有推开，都可以当作回应。不用逼他说“是”。',
      },
    ],
    safety: '',
    understand: {
      intro: '说不出来，不代表没有想法。下面这些情况都可能让表达卡住：',
      possibilities: [
        { title: '紧张时提取困难', text: '越着急越找不到词，尤其在不熟悉的人面前。' },
        { title: '缺少顺手的工具', text: '没有合适的词卡，或者图卡不在手边。' },
        { title: '感受太强', text: '急、累、吵的时候，大脑更难组织语言。' },
        { title: '信号没被读懂', text: '拉手、看某个方向、发出固定的声音，可能都是他在表达。' },
      ],
      notice: '试着记下孩子最常用的 3 种“信号”，下次会更容易读懂。',
    },
    methods: [
      {
        title: '随身表达卡',
        text: '把最常用的 6–8 张需求卡（喝水、帮忙、不要、等等、休息）放在餐桌、客厅和包里，孩子随时拿得到。也可以直接打开儿童端的“图片卡”。',
      },
      {
        title: '示范 + 等待',
        text: '大人先指一下卡片说“我要喝水”，然后等 10 秒。不要求孩子马上模仿，示范本身就是语言输入。',
      },
      {
        title: '扩充一点点',
        text: '孩子说或指“水”，你回应：“喝水。我要喝水。”只加一个词，不要求他跟读，慢慢把句子变长。',
      },
    ],
    tired: {
      lead: '沟通卡住时，你已经很努力地在猜了。',
      oneThing: '拿一张最常用的卡（比如“喝水”）放在孩子手边，然后接受他任何形式的表达。',
      close: '你今天不用教会他新词，只要让他知道：你听得到他。',
    },
    record: {
      guide: '把这次“没听懂 → 后来听懂了”的过程记下来，老师更容易看到孩子常用的表达方式。',
      placeholder: '例如：孩子想要什么？他用了什么方式？你是怎么猜到的？',
      tags: ['指了指', '发出了声音', '拉我过去', '我看不懂', '图卡不在身边', '后来用图片卡说清楚了', '孩子主动说了短句'],
      routineLinks: [],
    },
  },

  selfcare: {
    steps: [
      {
        title: '拆成看得见的小步',
        text: '把“去洗漱”拆成：走进卫生间 → 拿杯子 → 挤牙膏 → 刷。一次只说一步，或者让孩子自己点流程卡。',
      },
      {
        title: '让孩子选顺序或工具',
        text: '“先刷牙还是先洗脸？”“用蓝色杯子还是黄色杯子？”给两个都能接受的选择。',
      },
      {
        title: '参与就算数，不追求全做完',
        text: '孩子自己挤了一点牙膏、自己擦了脸，都是参与。剩下的可以由大人完成，不用每一次都变成考验。',
      },
    ],
    safety: '',
    understand: {
      intro: '生活自理卡住时，常常不是“不会”，而是下面这些原因之一：',
      possibilities: [
        { title: '步骤太多', text: '“洗漱”“穿衣”是很多动作的组合，孩子不知道从哪里开始。' },
        { title: '触感敏感', text: '牙刷、毛巾、衣服标签，可能真的让他不舒服。' },
        { title: '被打断', text: '正在玩却被叫去做别的事，转换本身很难。' },
        { title: '想自己来', text: '大人帮得太多，反而让他失去掌控感。' },
      ],
      notice: '留意孩子是卡在哪一步：开始、具体动作，还是收尾？',
    },
    methods: [
      {
        title: '生活流程图片',
        text: '用本应用里的流程图片（起床、洗漱、吃早餐、出门、超市、睡前），贴在对应位置，和孩子一起指下一步。',
      },
      {
        title: '前置预告 + 计时器',
        text: '提前 5 分钟说“再玩一会儿就要刷牙了”，配合沙漏或计时器，减少突然切换。',
      },
      {
        title: '能自己做的就让他来',
        text: '把杯子、毛巾、衣服放在孩子够得到的地方，多留 2 分钟让他自己试。弄湿、弄乱都没关系。',
      },
    ],
    tired: {
      lead: '今天不用把自理变成一场训练。',
      oneThing: '把牙刷或毛巾递到孩子手里，让他自己拿一会儿。',
      close: '如果他愿意刷一下、擦一下，就已经很好了。剩下的你来也可以。',
    },
    record: {
      guide: '选几个生活环节，写一句今天的情况就可以。',
      placeholder: '例如：今天在哪个环节最顺利？哪里卡住了？你用了什么办法？',
      tags: ['吃饭', '洗漱', '穿衣', '如厕', '愿意自己来', '需要大人帮忙', '中途跑开', '今天有进步'],
      routineLinks: ['wake', 'wash', 'breakfast', 'bedtime'],
    },
  },

  outside: {
    steps: [
      {
        title: '出门前先“演”一遍',
        text: '用 3 张图或一句话说清路线：出门 → 坐车/走路 → 到超市 → 回家。让孩子知道会发生什么、什么时候结束。',
      },
      {
        title: '带一个熟悉的安抚物',
        text: '耳罩或耳机、喜欢的小玩具、水杯或小零食。到了陌生或吵的地方，孩子可以随时用。',
      },
      {
        title: '提前想好“退出方案”',
        text: '如果孩子开始难受，可以先去安静的地方待 2 分钟，或者直接缩短行程。离开不是失败，是在保护他。',
      },
    ],
    safety: '孩子跑开、冲向马路或在人群中说不清需求时，先保证人身安全，必要时提前结束行程。',
    understand: {
      intro: '外出时环境变化很多，孩子说不出来，只能用行为告诉你。可能是：',
      possibilities: [
        { title: '感官过载', text: '太吵、太亮、人太多，身体先受不了。' },
        { title: '不确定感', text: '不知道接下来去哪里、什么时候能回家。' },
        { title: '被期待“表现好”', text: '在陌生环境里要一直配合，压力很大。' },
        { title: '基本需求', text: '饿了、累了、想上厕所，却说不出来。' },
      ],
      notice: '留意是哪个环节开始难受：出门前、路上、进店，还是准备回家时？',
    },
    methods: [
      {
        title: '出门前看一遍流程',
        text: '用“生活流程图片”里的“出门”和“超市”两张，边看边说，让孩子点一下“下一步”。',
      },
      {
        title: '约定一个“休息信号”',
        text: '比如握住你的手、指向耳机，或者说/指出“等等”，就一起去安静角落休息，不追问原因。',
      },
      {
        title: '缩短行程，先成功一次',
        text: '第一次只去 10 分钟，买一样东西就回。把“能出门并安全回来”当作成功，而不是逛完整个超市。',
      },
    ],
    tired: {
      lead: '出门这件事，今天可以只做一半。',
      oneThing: '把孩子的耳罩或喜欢的小物件放进包里。',
      close: '如果到了门口就不想走，也可以先回来。你已经为下一次出门做了准备。',
    },
    record: {
      guide: '记录一次外出的经过，哪怕只是“到了门口又回来了”，也很有价值。',
      placeholder: '例如：去了哪里？在哪个环节开始不舒服？你们怎么处理的？',
      tags: ['出门前拒绝', '路上还好', '到人多的地方开始难受', '提前回家了', '用了安抚物', '安全回家', '用了图片流程'],
      routineLinks: ['outside', 'market'],
    },
  },

  other: {
    steps: [
      {
        title: '先描述你看到的',
        text: '不用急着定义“问题是什么”。说出一两句事实：“刚刚发生了什么，孩子的反应是什么。”',
      },
      {
        title: '照顾你自己的感受',
        text: '如果你现在也烦、累、难过，这很正常。先承认它，不用同时处理所有事。',
      },
      {
        title: '把一件事留给下一次',
        text: '选一个最小的下一步：观察、问老师，或者先记下来。现在不需要有答案。',
      },
    ],
    safety: '如果涉及健康、安全或你认为紧急的情况，请优先联系专业人员或就医。',
    understand: {
      intro: '没有具体情境也没关系。下面这些方向可以帮你慢慢理一理：',
      possibilities: [
        { title: '环境或节奏变了', text: '换了地方、换了照护人、作息改变，都可能带来不安。' },
        { title: '身体状态', text: '没睡好、不舒服、最近压力比较多，会让孩子更难调节。' },
        { title: '在学新东西', text: '新环境、新要求，有时会先出现退步或抗拒。' },
        { title: '需要更多确定感', text: '固定的流程、可预期的陪伴，本身就有支持作用。' },
      ],
      notice: '如果情况持续让你担心，可以记录 3–5 天，再与老师或专业人员讨论；涉及健康或安全时请及时就医。',
    },
    methods: [
      {
        title: '先记录，不急着解决',
        text: '用本页的记录功能，写下时间、发生了什么、孩子和你的反应。几天后回看，可能更容易发现规律。',
      },
      {
        title: '和老师一起看',
        text: '把记录分享给老师，约一个简短沟通，听听老师在机构里是否看到类似的情况。',
      },
      {
        title: '给日常一个确定的锚点',
        text: '保留一两个固定的小仪式（睡前故事、出门前击掌），在变化多的时期提供稳定感。',
      },
    ],
    tired: {
      lead: '没关系的，说不清也可以先停在这里。',
      oneThing: '深呼吸三次，或者喝口水。',
      close: '如果愿意，可以点开记录，只写一句“今天有点累”也可以。',
    },
    record: {
      guide: '想到什么就记什么，一句话、一段语音都可以。',
      placeholder: '例如：最近让你在意的一件事是什么？',
      tags: ['说不清', '担心健康', '睡眠或饮食变化', '最近换了环境', '想和老师聊聊', '只是有点累'],
      routineLinks: [],
    },
  },
};

/* ------------------------------------------------------------------ */
/* 家长端 · 生活流程图片与家庭辅助材料                                    */
/* ------------------------------------------------------------------ */

export const ROUTINES = [
  {
    id: 'wake',
    title: '起床',
    subtitle: '从醒来，到准备好走出房间',
    cover: 'morning',
    tone: 'sand',
    intro: '可以按你们家的顺序调整，也可以只保留其中两三步。',
    steps: [
      { label: '拉开窗帘，看看外面', text: '让光慢慢进来。可以轻声说一句“早上好”。', say: '早上好，天亮了。我们看看外面。', img: 'morning' },
      { label: '坐起来，伸个懒腰', text: '把今天要穿的衣服放在床边，让孩子看到下一步。', say: '我们先坐起来，伸个懒腰。', img: 'bed' },
      { label: '换好衣服', text: '一次给一件，或让孩子自己选先穿哪一件。', say: '你想先穿上衣，还是先穿裤子？', img: 'clothes' },
      { label: '去刷牙洗脸', text: '指向卫生间的流程卡，不催促。', say: '衣服穿好了，我们去刷牙。', img: 'toothbrush' },
    ],
  },
  {
    id: 'wash',
    title: '洗漱',
    subtitle: '洗手、刷牙、擦干',
    cover: 'washhands',
    tone: 'sage',
    intro: '如果孩子对触感敏感，可以先从玩水、摸毛巾开始。',
    steps: [
      { label: '打开水龙头，打湿小手', text: '水温先由大人试好，让孩子自己伸手。', say: '我们先把小手打湿。', img: 'washhands' },
      { label: '搓一搓，冲干净', text: '可以数数或唱一小段歌，让时间看得见。', say: '搓一搓，冲干净。', img: 'washhands' },
      { label: '用毛巾擦干', text: '毛巾放在固定位置，让孩子自己拿。', say: '用毛巾擦干，小手真干净。', img: 'towel' },
      { label: '去刷牙', text: '把牙刷和杯子递到孩子手里，让他先拿一会儿。', say: '现在轮到牙刷啦。', img: 'toothbrush' },
    ],
  },
  {
    id: 'breakfast',
    title: '吃早餐',
    subtitle: '坐下来，吃一点，再收好',
    cover: 'breakfast',
    tone: 'clay',
    intro: '不追求吃完，先让“坐下来吃一点”变成一件轻松的事。',
    steps: [
      { label: '坐到餐桌前', text: '把早餐放在固定的位置，让孩子知道“吃饭时间到了”。', say: '早餐准备好了，我们坐到餐桌前。', img: 'breakfast' },
      { label: '喝一点水或牛奶', text: '先喝一口，再吃一口，降低开始的门槛。', say: '先喝一口，再吃一口。', img: 'water' },
      { label: '吃自己喜欢的', text: '允许孩子先吃喜欢的那一样，也可以自己决定吃多少。', say: '你想先吃哪一样？', img: 'snack' },
      { label: '擦擦嘴，收好餐具', text: '把擦嘴或送碗当成一个小结束仪式，不要求做得完美。', say: '吃好了，我们擦擦嘴。', img: 'towel' },
    ],
  },
  {
    id: 'outside',
    title: '出门',
    subtitle: '穿好鞋，背上包，一起走',
    cover: 'outside',
    tone: 'sage',
    intro: '出门前先看一遍，会让孩子对接下来发生的事更有底。',
    steps: [
      { label: '先看一眼今天的安排', text: '用一两句话说清楚：去哪里、做什么、什么时候回来。', say: '我们今天去公园，玩一会儿就回家。', img: 'books' },
      { label: '穿好外套', text: '把外套放在孩子看得到的地方，给两个选择。', say: '你想先穿外套，还是先穿鞋？', img: 'clothes' },
      { label: '穿鞋，背上小书包', text: '鞋子放在门口固定位置；可以让孩子自己选带一样小东西。', say: '穿好鞋，背上你的小书包。', img: 'outside' },
      { label: '牵着大人的手，一起走', text: '约定一个“休息信号”，累了或难受时可以随时用。', say: '我们牵着手，一起走。', img: 'park' },
    ],
  },
  {
    id: 'market',
    title: '超市购物',
    subtitle: '看清单、推小车、选一样、去结账',
    cover: 'supermarket',
    tone: 'sky',
    intro: '第一次可以只买一样东西就回家，把“安全回来”当作成功。',
    steps: [
      { label: '出门前看一眼购物清单', text: '用图片或简单文字写下今天要买的两三样东西。', say: '我们今天要买牛奶和苹果。', img: 'books' },
      { label: '推着小购物车', text: '如果超市允许，让孩子推小车或拿一个购物篮。', say: '你来推小车，我跟着你。', img: 'supermarket' },
      { label: '选一样喜欢的', text: '给孩子一个有限选择：“今天选苹果还是香蕉？”', say: '你想选苹果，还是香蕉？', img: 'snack' },
      { label: '排队结账，然后回家', text: '排队时可以看计时器或数数；如果难受，就去安静的地方休息。', say: '我们排好队，结完账就回家。', img: 'checkout' },
    ],
  },
  {
    id: 'bedtime',
    title: '睡前',
    subtitle: '洗澡、换睡衣、讲故事、关灯',
    cover: 'nightlight',
    tone: 'ink',
    intro: '睡前流程尽量每天一样，让身体知道“可以慢下来了”。',
    steps: [
      { label: '洗个温水澡', text: '水温先试好，允许孩子带一个防水的小玩具。', say: '我们洗个温水澡，放松一下。', img: 'bath' },
      { label: '换上睡衣', text: '把睡衣放在固定的位置，让孩子自己选先穿哪一件。', say: '换上睡衣，准备休息了。', img: 'pajamas' },
      { label: '读一本喜欢的书', text: '可以让孩子选书，也可以由你读他熟悉的画面。', say: '今天你想读哪一本？', img: 'books' },
      { label: '打开小夜灯，关掉大灯', text: '提前说好“再听一遍就关灯”，然后按约定结束。', say: '小夜灯亮着，大灯关掉，晚安。', img: 'nightlight' },
    ],
  },
];
