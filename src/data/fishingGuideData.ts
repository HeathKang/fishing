export type LessonId =
  | 'underwater'
  | 'gear'
  | 'bait'
  | 'current-lab'
  | 'knots'
  | 'tackle-box'
  | 'sonar';

export interface LessonMeta {
  id: LessonId;
  number: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  keyTakeaway: string;
}

export const LESSONS: LessonMeta[] = [
  {
    id: 'underwater',
    number: '01',
    title: '水下到底长什么样？',
    shortTitle: '水下世界',
    subtitle: '先看懂大海流场、海底地形与黄鱼藏身水层，再对比静水台钓',
    badge: '核心打底',
    keyTakeaway:
      '出海钓黄鱼面对的是“会横向流动、15~30米深、底部有泥沙或暗礁”的立体海域；黄鱼大多贴着海底向上 0.5~2 米活动，所以用铅坠沉底 + 串钩比用浮漂有效得多。',
  },
  {
    id: 'gear',
    number: '02',
    title: '5 大钓组实验室与拆解',
    shortTitle: '钓组实验室',
    subtitle: '船钓串钩 · 岸钓天平 · 路亚 · 浮游矶钓 · 台钓 3D 爆炸视图',
    badge: '海钓黄鱼',
    keyTakeaway:
      '船钓黄鱼讲究“短、轻、竿尖灵敏”：1.8~2.4米船竿 + 2500~3000纺车轮或计数轮 + PE主线 + 碳前导 + 成品3钩串钩 + 水滴铅坠；岸边礁石与追击掠食鱼则分别对应浮游矶钓与路亚。',
  },
  {
    id: 'bait',
    number: '03',
    title: '钓饵怎么选、怎么挂不掉',
    shortTitle: '选饵挂钩',
    subtitle: '沙蚕、鲜虾仁、鱿鱼条谁最抗小鱼偷吃？3D 放大看穿钩秘诀',
    badge: '全新重点',
    keyTakeaway:
      '黄鱼靠嗅觉吃荤腥！活沙蚕最万能、鲜虾仁最鲜嫩、鱿鱼条最耐咬防小鱼闹钩；挂好饵的关键是“顺穿或横穿两下+露出钩尖”，甩竿才不容易飞掉。',
  },
  {
    id: 'current-lab',
    number: '04',
    title: '水下物理实验室',
    shortTitle: '水流配铅',
    subtitle: '拖动海流速度与铅坠克重，实操敲底逗鱼、防挂底与看竿尖鱼讯',
    badge: '灵魂交互',
    keyTakeaway:
      '流急配重铅、流缓用轻铅。铅坠一触底马上收紧余线并每隔几十秒轻挑半米“敲底逗鱼”；见到软竿稍先轻颤再重顿，顺势稳抬手腕别暴力猛抽（黄鱼嘴薄）！',
  },
  {
    id: 'knots',
    number: '05',
    title: '5 种高频绑结 3D 慢放',
    shortTitle: '3D 绑结',
    subtitle: '电车结、克林奇结、帕洛玛结、串钩分支、绑钩——支持步进对齐视角',
    badge: '高频实操',
    keyTakeaway:
      '海钓用 PE 主线必须接一段 1~2 米透明碳素前导线（防礁石磨断和隐蔽），学会电车结、帕洛玛结和克林奇结就能应付 95% 的出海场景。',
  },
  {
    id: 'tackle-box',
    number: '06',
    title: '出海钓黄鱼 3D 装备箱',
    shortTitle: '出海清单',
    subtitle: '除了竿线饵，哪些小物件忘了会后悔？支持船钓/岸钓/台钓一键打包',
    badge: '行前必备',
    keyTakeaway:
      '船钓最容易忽略的是：备用不同克重的铅坠和成品串钩（挂底备胎）、保温箱+冰袋（黄鱼出水易腐）、控鱼器/摘钩器（防被鱼鳍扎手）、晕船贴和防滑鞋。',
  },
  {
    id: 'sonar',
    number: '07',
    title: '探鱼器声呐模拟器',
    shortTitle: '探鱼器',
    subtitle: '左看真实海底 3D 场景，右看实时声呐屏：一秒读懂鱼群弧线与礁石底',
    badge: '船钓进阶',
    keyTakeaway:
      '探鱼器上经典的“倒月牙弧线（Fish Arch）”并不是鱼真的弯着游，而是鱼穿过扇形声呐波束锥时“远→近→远”的距离变化；底线发红加粗代表硬礁石，既藏大鱼也最容易挂底！',
  },
];

export type TacklePresetId = 'boat' | 'shore' | 'tai';
export type GearKitId = 'boat' | 'shore' | 'lure' | 'iso' | 'tai';

export interface GearPartItem {
  id: string;
  name: string;
  spec: string;
  role: string;
  buyTip: string;
  focusPos: [number, number, number];
  explodeOffset: [number, number, number];
}

export const GEAR_KITS: Record<
  GearKitId,
  {
    label: string;
    tag: string;
    summary: string;
    parts: GearPartItem[];
  }
> = {
  boat: {
    label: '⛵ 船钓黄鱼套装（主推）',
    tag: '最适合你们这次出海',
    summary:
      '船钓是站在船舷旁把钓组垂直放进 15~30 米深的海底，不需要把竿做很长，重点是竿稍足够灵敏、能扛得住 60~200g 铅坠。',
    parts: [
      {
        id: 'boat-rod',
        name: '船竿 / 实心尾小筏竿',
        spec: '长度 1.8m ~ 2.4m · 调性 73 或 64 · 推荐实心荧光竿稍',
        role: '负责传导水下十几米传来的“轻颤鱼讯”，同时腰力足够把成串黄鱼提上船。',
        buyTip: '别买太硬的粗笨海竿！选尾部涂有荧光橙/黄漆的实心细尾船竿，看黄鱼轻口超清晰。',
        focusPos: [-0.9, 1.0, 0],
        explodeOffset: [-0.55, 0.25, 0],
      },
      {
        id: 'boat-reel',
        name: '纺车轮 或 计数水滴/鼓轮',
        spec: '2500~3000型纺车轮 或 带电子计米的小鼓轮（防海水轴承）',
        role: '储线放线、中鱼后匀速摇回。带计米功能的轮子能直接看清线放到了第几米。',
        buyTip: '入门直接用 3000 型纺车轮最省心不炸线；如果常坐船深水钓，再加个带米数的轮子。',
        focusPos: [-1.15, 0.55, 0.15],
        explodeOffset: [-0.7, -0.35, 0.35],
      },
      {
        id: 'pe-line',
        name: 'PE 编织主线',
        spec: '1.5号 ~ 2.5号（彩色每10米换色更佳）',
        role: '几乎没有弹性（零延展），水下 20 米鱼轻啄一口，你的竿尖立刻能抖给你看！',
        buyTip: '买五彩分段 PE 线（10米一色），就算轮子没计米器，数颜色也能大概知道水深。',
        focusPos: [0.05, 0.85, 0],
        explodeOffset: [0.15, 0.35, 0],
      },
      {
        id: 'carbon-leader',
        name: '碳素前导线 + 别针八字环',
        spec: '4号 ~ 6号碳线（约 1~1.5 米）+ 强力带别针转环',
        role: 'PE 线遇石头一磨就断，水下接一段耐磨又透明的碳线能防磨断、也减少鱼的警惕；八字环防止串钩旋转缠线。',
        buyTip: '别买太小号便宜转环，买 4~6 号不锈钢滚珠转环，挂串钩一扣就换。',
        focusPos: [0.25, 0.2, 0],
        explodeOffset: [0.35, 0.1, 0.2],
      },
      {
        id: 'string-hooks',
        name: '成品海钓串钩（2~4 枚）',
        spec: '丸世 14~16 号 或 千又 1~3 号 · 子线 2~3 号',
        role: '一条主干分出 3 枚钩，同时覆盖离底 0.3~1.5 米不同高度，经常一竿拉上来两三条“双飞”！',
        buyTip: '黄鱼嘴小且唇薄，钩条不要太粗！买带夜光珠或鱼皮丝的成品串钩，深水弱光区更诱鱼。',
        focusPos: [0.45, -0.5, 0],
        explodeOffset: [0.55, -0.1, 0.25],
      },
      {
        id: 'teardrop-sinker',
        name: '水滴形 / 茄子形铅坠',
        spec: '船钓备齐 60g / 100g / 150g / 200g（按水流现换）',
        role: '整套线组的“锚”，保证串钩能快速沉到海底，顶住横向海流不被冲飘。',
        buyTip: '水滴流线型最不易卡进石头缝！每次出海至少多带 5~8 个铅坠当消耗品。',
        focusPos: [0.28, -1.25, 0],
        explodeOffset: [0.25, -0.65, 0],
      },
    ],
  },
  shore: {
    label: '🪨 岸钓随缘套装（防波堤/码头）',
    tag: '平时周末去海边也能玩',
    summary:
      '岸边水浅且近岸多乱石，需要把钩饵用力抛到 30~60 米外的深水沟里，所以竿子要长、线组要能抗甩不缠绕。',
    parts: [
      {
        id: 'shore-rod',
        name: '海竿 / 远投抛竿',
        spec: '长度 3.6m ~ 4.5m · 铅负荷 20~30 号（约可抛 50~100g）',
        role: '长竿臂借力才能把铅坠甩得够远，越过近岸浅滩直达鱼窝。',
        buyTip: '随缘岸钓选 3.6 米伸缩海竿最方便放进汽车后备箱，不用买太重的专业滩钓竿。',
        focusPos: [-1.1, 1.05, 0],
        explodeOffset: [-0.6, 0.25, 0],
      },
      {
        id: 'shore-reel',
        name: '中大号远投纺车轮',
        spec: '3000 ~ 4000 型（浅线杯更易出线）',
        role: '装 150 米以上 2 号 PE 线或 3~4 号尼龙线，甩得远、收线快。',
        buyTip: '海边盐雾重，回家后一定用淡水花洒轻轻冲一下线杯外侧并擦干。',
        focusPos: [-1.25, 0.55, 0.15],
        explodeOffset: [-0.7, -0.35, 0.3],
      },
      {
        id: 'anti-tangle-boom',
        name: '防缠绕天平 + 通心活铅',
        spec: 'L 型不锈钢海钓天平 + 40g~80g 铅坠',
        role: '远投大力甩竿时，金属天平把子线和主线撑开，避免半空中打成麻花；活铅让鱼咬钩感觉不到阻力。',
        buyTip: '岸边礁石多别用太长串钩（极易挂底），用天平挂 1~2 枚钩最省心！',
        focusPos: [0.35, -0.25, 0],
        explodeOffset: [0.5, 0, 0.25],
      },
      {
        id: 'shore-hooks',
        name: '长柄海钓钩（丸世/流线钩）',
        spec: '丸世 13~15 号 · 子线 2.5~3 号碳线',
        role: '长钩柄方便挂整条沙蚕或大块虾仁，鱼吞进嘴也容易用摘钩器取下来。',
        buyTip: '岸边遇到不认识的海鱼别直接用手捏，先用控鱼器夹住。',
        focusPos: [0.65, -0.8, 0.1],
        explodeOffset: [0.65, -0.35, 0.2],
      },
    ],
  },
  tai: {
    label: '🎋 台钓手竿对照（偶尔静水用）',
    tag: '顺便看懂和海钓的本质区别',
    summary:
      '湖泊/鱼塘没有大流也没有深水，不需要轮子和重铅，靠一根轻手竿+高灵敏度浮漂就能看清几克重的轻微咬钩。',
    parts: [
      {
        id: 'hand-rod',
        name: '碳素手竿（无渔轮）',
        spec: '4.5米综合竿 · 28调（前20%弯、后80%硬）',
        role: '直接把主线系在竿稍红绳上，靠手臂挥竿抛投和竿身弹性遛鱼。',
        buyTip: '新手买 4.5 米 28 调最万金油，不沉手又能兼顾鲫鱼和中小鲤鱼。',
        focusPos: [-1.1, 1.0, 0],
        explodeOffset: [-0.55, 0.2, 0],
      },
      {
        id: 'bobber',
        name: '立式浮漂 + 漂座',
        spec: '吃铅 1.5~2.5g 纳米芦苇漂',
        role: '台钓的“眼睛”！静水池塘靠浮漂上下点动几毫米来判断鱼咬钩。',
        buyTip: '海钓因为波浪和水流会把浮漂吹歪冲没，所以大多放弃浮漂改看竿尖。',
        focusPos: [0.15, 0.5, 0],
        explodeOffset: [0.3, 0.35, 0],
      },
      {
        id: 'lead-sheet',
        name: '太空豆 + 铅皮座（微调克重）',
        spec: '1.5~3g 卷铅皮（用剪刀一毫米一毫米剪）',
        role: '和海钓一次换 80g/120g 铅坠不同，台钓用剪刀修剪 0.1g 铅皮来平衡浮漂目数。',
        buyTip: '直接买穿好太空豆的成品主线组，省去自己穿线麻烦。',
        focusPos: [0.2, -0.35, 0],
        explodeOffset: [0.35, -0.1, 0.2],
      },
      {
        id: 'double-hooks',
        name: '八字环 + 一长一短双子线钩',
        spec: '袖钩 3~5 号（无倒刺方便摘鱼）',
        role: '上钩挂饵雾化诱鱼、下钩触底等鱼吸食。',
        buyTip: '注意淡水小钩不要拿去海里硬扛大鱼，容易被海鱼拉直或咬断。',
        focusPos: [0.35, -1.0, 0],
        explodeOffset: [0.4, -0.45, 0.15],
      },
    ],
  },
  lure: {
    label: '🎯 路亚钓组（假饵搜鱼）',
    tag: '不沾腥饵 · 干净酷炫',
    summary:
      '路亚不挂真鱼饵，靠收线和抽竿让塑料/金属假饵在水下扭动，模仿受伤小鱼吸引海鲈、大口黑鲈、马鲛等掠食鱼咬钩。',
    parts: [
      {
        id: 'lure-rod',
        name: '直柄路亚竿（L / ML / M 调性）',
        spec: '长度 2.1m ~ 2.4m · 硬度 ML（中等偏软最万金油）',
        role: '整天反复抛投上百次，竿子必须极轻且弹性干脆，方便精准甩出 5~20 克假饵。',
        buyTip: '海边泛用路亚选 2.13~2.4m ML 调直柄竿，比枪柄水滴轮入门更不容易炸线。',
        focusPos: [-0.95, 0.95, 0],
        explodeOffset: [-0.55, 0.25, 0],
      },
      {
        id: 'lure-reel',
        name: '浅线杯纺车轮',
        spec: '2500 ~ 3000 型（高齿比 6.0:1 以上收线更快）',
        role: '快速把假饵摇回来制造游姿，顶部卸力旋钮在中大鱼时自动放线保护细线不断。',
        buyTip: '把卸力拧到“用手用力拉线能顺滑出线、但不会松垮”的状态。',
        focusPos: [-1.25, 0.55, 0.15],
        explodeOffset: [-0.65, -0.35, 0.3],
      },
      {
        id: 'lure-leader',
        name: 'PE 线 + 碳素前导 + 别针',
        spec: '1.0~1.5号 PE + 3~4号碳前导 + 路亚快拆别针',
        role: '细 PE 保证甩得够远、信号不衰减；前端接一段耐磨碳线并用别针实现“10 秒换假饵”。',
        buyTip: '直接绑别针用上面第 5 课的“帕洛玛结”，几乎不会滑脱！',
        focusPos: [0.22, 0.35, 0],
        explodeOffset: [0.3, 0.15, 0.15],
      },
      {
        id: 'lure-baits',
        name: '三大核心假饵（米诺 / 铁板 / 铅头软虫）',
        spec: '米诺 7~10g · 金属铁板 10~20g · T尾软虫 5~10g',
        role: '米诺靠前嘴透明压舌板潜入中层摆尾；铁板甩最远全泳层闪光诱鱼；软虫贴底跳跃仿小虾小鱼。',
        buyTip: '新手先买 2 个金属亮片/小铁板和几条白色 T 尾软虫+铅头钩，挂底丢了不心疼！',
        focusPos: [0.35, -0.65, 0],
        explodeOffset: [0.45, -0.35, 0.2],
      },
    ],
  },
  iso: {
    label: '🌊 浮游矶钓（礁石顺流）',
    tag: '海边防波堤/礁石高阶乐趣',
    summary:
      '面对海边防波堤和礁石带，用带孔的阿波浮漂顺着海流飘进鱼窝，结合“水中漂”把钩饵送到半水或接近底部，专攻黑鲷、黄鱼和海鲫。',
    parts: [
      {
        id: 'iso-rod',
        name: '长柄矶钓竿 + 纺车轮',
        spec: '长度 4.5m ~ 5.3m（1.5号~2号）+ 2500型手刹/纺车轮',
        role: '长竿身能架过面前乱石把线控在海面上，防鱼线被岸边海浪和礁石割断。',
        buyTip: '防波堤随缘玩选 4.5 米 1.5 号矶竿最轻巧，比 5.3 米省力得多。',
        focusPos: [-1.0, 1.0, 0],
        explodeOffset: [-0.55, 0.25, 0],
      },
      {
        id: 'iso-stopper',
        name: '棉线结 + 半圆挡豆',
        spec: '亮色棉线结（可穿过矶竿细导环）+ 挡豆',
        role: '因为矶钓要钓 3~8 米深，普通太空豆过不去细导环，必须用软棉线结来定位阿波停在几米水深！',
        buyTip: '记口诀：“半圆挡豆平面朝棉线结，圆弧面卡住阿波小孔”。',
        focusPos: [0.22, 0.92, 0],
        explodeOffset: [0.25, 0.45, 0],
      },
      {
        id: 'iso-abo',
        name: '阿波浮漂（中通球漂）',
        spec: '2B / 3B / 5B / 1.0号（看水流选吃铅）',
        role: '主线从阿波中心圆孔穿过去！圆球形极其抗风浪，鱼吞饵时整个红橙阿波会瞬间“咻”地沉进水里。',
        buyTip: '海面浪大选 3B~0.8 号，水流缓选轻号更灵敏。',
        focusPos: [0.22, 0.45, 0],
        explodeOffset: [0.35, 0.25, 0.2],
      },
      {
        id: 'iso-subfloat',
        name: '卡拉棒 + 水中漂（助沉乘流）',
        spec: '橙色缓冲卡拉棒 + 匹配阿波的 -2B/-3B 水中漂',
        role: '卡拉棒负责垫在阿波和转环之间防撞碎；水中漂表面有凹槽，能像降落伞一样兜住水流把钩饵带进鱼窝。',
        buyTip: '口诀：阿波用 +3B 浮力，水中就配 -3B（或略小一档）来平衡！',
        focusPos: [0.22, -0.2, 0],
        explodeOffset: [0.38, -0.05, 0.2],
      },
      {
        id: 'iso-hook',
        name: '长碳子线 + 咬铅 + 千又钩',
        spec: '1.5~2.5号碳素长子线（1.5~3米）+ B/2B小咬铅 + 千又1~2号钩',
        role: '长子线让南极虾饵在海流里自然飘荡；夹在子线上的微小“咬铅”用来压稳饵料不被暗流吹浮起来。',
        buyTip: '咬铅用手指或专用钳轻夹在子线上即可，别用牙齿咬伤碳线！',
        focusPos: [0.3, -1.0, 0],
        explodeOffset: [0.45, -0.45, 0.15],
      },
    ],
  },
};

export type BaitId = 'sandworm' | 'shrimp' | 'squid' | 'dough';

export interface BaitGuideItem {
  id: BaitId;
  name: string;
  nickname: string;
  sceneBadge: string;
  smellScore: number; // 1..5
  durabilityScore: number; // 1..5
  targetFish: string;
  pros: string;
  cons: string;
  hookMethodTitle: string;
  hookSteps: string[];
  avoidMistake: string;
}

export const BAIT_GUIDE: BaitGuideItem[] = [
  {
    id: 'sandworm',
    name: '沙蚕（海蚯蚓 / 青虫）',
    nickname: '海钓万能王',
    sceneBadge: '船钓/岸钓黄鱼首选',
    smellScore: 5,
    durabilityScore: 3,
    targetFish: '大小黄鱼、黑鲷、海鲈、石斑等几乎所有底层海鱼',
    pros: '活体入水后不断扭动+自带浓烈海腥体液，对谨慎的野生黄鱼吸引力最强！',
    cons: '咬手（头上有小黑牙夹子）、怕高温暴晒易死、小杂鱼多时会被很快啃光。',
    hookMethodTitle: '「穿针式」防甩飞挂法',
    hookSteps: [
      '1. 从沙蚕头部下方约 1cm 处刺入钩尖（避开硬嘴防夹手）。',
      '2. 像穿袜子一样把沙蚕顺着钩弯和钩柄往上推，直到包裹住大部分钩柄。',
      '3. 在虫身中段把钩尖穿出来露出一点点钩尖，尾巴留 2~3cm 在水里自然摆动！',
    ],
    avoidMistake: '千万别只从腰部横穿挂一点点！不然水底暗流一冲或抛竿一甩，沙蚕直接掉进海里变空钩。',
  },
  {
    id: 'shrimp',
    name: '鲜虾仁 / 南极磷虾',
    nickname: '白皙嫩肉王',
    sceneBadge: '船钓黄鱼高效备饵',
    smellScore: 5,
    durabilityScore: 2,
    targetFish: '大/小黄鱼、梅童鱼、真鲷、海鲫鱼',
    pros: '菜市场买鲜海虾剥壳就能用，白嫩肉质在浑浊海底也极其显眼，黄鱼吞食几乎不犹豫。',
    cons: '肉质较软，如果岸边小杂鱼多，两三口就会把虾仁啄掉；甩竿太猛容易甩飞。',
    hookMethodTitle: '「贯穿弯折」锁肉挂法',
    hookSteps: [
      '1. 鲜海虾去头去壳（或切掉虾头留尾），按钩门大小切成指甲盖到花生米大小。',
      '2. 从虾仁背部弧面把鱼钩扎进去，顺着弯度穿到接近腹部。',
      '3. 最后让钩尖微微挑出虾肉 2mm（串钩也可多穿两折增加摩擦力），并用一点食盐/虾粉略微腌脱水会更耐甩！',
    ],
    avoidMistake: '虾肉切太大块会让小嘴黄鱼只咬边角不吃钩！大小控制在能包住钩弯即可。',
  },
  {
    id: 'squid',
    name: '鱿鱼条 / 秋刀鱼片',
    nickname: '防盗饵耐咬王',
    sceneBadge: '杂鱼闹钩救星',
    smellScore: 4,
    durabilityScore: 5,
    targetFish: '黄鱼、带鱼、石斑、海鳗、真鲷',
    pros: '韧性超强！水里怎么冲怎么甩都不掉，小河豚小杂鱼啄半天也扯不走；一条经常能连钓两三条鱼。',
    cons: '死饵不会自己扭动，需要靠你偶尔抬竿“逗钓”让鱿鱼条在水里像小鱼游动一样飘起来。',
    hookMethodTitle: '「斜裁单穿飘尾」挂法',
    hookSteps: [
      '1. 把新鲜管鱿（小鱿鱼）切成长约 4~5cm、宽 0.6cm 的细长白条（一头尖像小鱼尾巴）。',
      '2. 在较宽的一头距边缘约 0.5cm 处单次刺穿，甚至可来回穿两次“缝”在钩上。',
      '3. 露出锐利钩尖，让长长的白条尾巴留在后面随海流自由摆动诱鱼。',
    ],
    avoidMistake: '别把整块鱿鱼把钩尖全包死！鱿鱼皮很韧，钩尖被包死会严重影响刺鱼。',
  },
  {
    id: 'dough',
    name: '台钓面饵 / 嫩玉米',
    nickname: '静水聚鱼饵（对照）',
    sceneBadge: '仅淡水静水台钓',
    smellScore: 3,
    durabilityScore: 2,
    targetFish: '淡水鲫鱼、鲤鱼、草鱼',
    pros: '粉饵入水后会像烟雾一样散开（雾化），把池塘鱼聚到浮漂下方吃饵。',
    cons: '碰到海里流动的海水几秒钟就被冲散光了！所以海钓几乎不用淡水面饵。',
    hookMethodTitle: '台钓「双饵轻挂」',
    hookSteps: [
      '1. 面饵加对应比例水搅拌成团（拉饵或搓饵），捏成黄豆大小。',
      '2. 鱼钩轻轻包进饵球中心即可，入水 1~3 分钟会自动散开诱鱼。',
      '3. 若用玉米粒钓大鱼，从玉米胚芽处横向穿过露出钩尖。',
    ],
    avoidMistake: '去海边船钓时别带淡水商品饵，海鱼不认甜香面粉味，还是沙蚕/虾仁/鱿鱼管用。',
  },
];

export interface TackleItem {
  id: string;
  name: string;
  category: '必备主装备' | '海钓消耗品' | '护鱼与安全' | '舒适保鲜';
  presets: TacklePresetId[];
  whyNeed: string;
  tip: string;
  color: string;
  position: [number, number, number];
}

export const TACKLE_BOX_ITEMS: TackleItem[] = [
  {
    id: 'backup-sinkers',
    name: '多克重备用铅坠 (6~8颗)',
    category: '海钓消耗品',
    presets: ['boat', 'shore'],
    whyNeed: '海流随时在变，60g 刚合适结果半小时涨潮流急就飘了，必须现换 120g/150g；且礁石底极易挂底丢坠。',
    tip: '船钓至少备齐 60g/100g/150g 各 2~3 个；别只带 1 个克重出海！',
    color: '#64748b',
    position: [-1.8, 0.25, -0.7],
  },
  {
    id: 'ready-rigs',
    name: '成品串钩 & 八字环备包',
    category: '海钓消耗品',
    presets: ['boat', 'shore'],
    whyNeed: '在摇晃的船上重新手绑 3 枚串钩非常晕船费时！挂底断线或线缠死时，直接拿成品串钩别针一扣 10 秒恢复战斗。',
    tip: '选丸世 14~16 号或千又 2 号成品串钩，一次备 5~8 包。',
    color: '#0284c7',
    position: [-0.9, 0.25, -0.7],
  },
  {
    id: 'fish-gripper',
    name: '控鱼器（夹鱼嘴钳）',
    category: '护鱼与安全',
    presets: ['boat', 'shore'],
    whyNeed: '海鱼很多带锋利背鳍刺、鳃盖刺甚至尖牙（如海鳗/石斑/黄姑鱼），徒手抓鱼非常容易被扎伤流血！',
    tip: '上鱼后先用控鱼器夹稳下嘴唇，再用摘钩器取钩最安全。',
    color: '#0d9488',
    position: [0.0, 0.25, -0.7],
  },
  {
    id: 'dehooker',
    name: '长柄摘钩器 / 路亚钳',
    category: '护鱼与安全',
    presets: ['boat', 'shore', 'tai'],
    whyNeed: '黄鱼有时吞饵很深，手指伸进嘴里既怕鱼挣扎被钩反刺，又可能捏坏鱼内脏；路亚钳还能剪 PE 线、开别针。',
    tip: '海钓买带剪 PE 线锯齿口的不锈钢钳，用完擦干防生锈。',
    color: '#f59e0b',
    position: [0.9, 0.25, -0.7],
  },
  {
    id: 'scissors',
    name: 'PE 专用锯齿剪刀',
    category: '海钓消耗品',
    presets: ['boat', 'shore', 'tai'],
    whyNeed: '普通剪刀根本剪不断柔韧的 PE 编织线，还越剪越起毛！换前导和剪线头必须用锯齿剪。',
    tip: '用失手绳挂在救生衣或腰包上，否则掉进海里或船板缝最常见。',
    color: '#ef4444',
    position: [1.8, 0.25, -0.7],
  },
  {
    id: 'gloves',
    name: '防滑防刺钓鱼手套',
    category: '护鱼与安全',
    presets: ['boat', 'shore'],
    whyNeed: '抓海鱼防刺、挂沙蚕防被咬、收重铅拉 PE 线防勒伤手指（PE 线紧绷时非常割手！）。',
    tip: '选露两指或三指的防晒防滑款，方便绑结又护手心。',
    color: '#3b82f6',
    position: [-1.8, 0.25, 0.15],
  },
  {
    id: 'cooler',
    name: '保温钓箱 + 冰袋',
    category: '舒适保鲜',
    presets: ['boat', 'shore'],
    whyNeed: '黄鱼离开水很快死亡且极易变质发腥！放进加了冰袋的海水冰水箱（冰水浴）保鲜，带回家吃肉质像活杀一样嫩。',
    tip: '提前一晚冻好 3~4 个大冰袋或矿泉水瓶冰块放进保温箱。',
    color: '#0ea5e9',
    position: [-0.7, 0.35, 0.2],
  },
  {
    id: 'life-jacket',
    name: '海上救生衣 + 哨子',
    category: '护鱼与安全',
    presets: ['boat', 'shore'],
    whyNeed: '出海铁律第一条！船上风浪晃动、礁石滑腻，穿好自动/手动充气或浮力救生衣保平安。',
    tip: '出发前确认船家是否提供，若去礁石岸钓也强烈建议自备。',
    color: '#f97316',
    position: [0.45, 0.35, 0.2],
  },
  {
    id: 'non-slip-shoes',
    name: '防滑涉水鞋 / 胶底鞋',
    category: '护鱼与安全',
    presets: ['boat', 'shore'],
    whyNeed: '船甲板沾了鱼鳞海水、防波堤长满青苔像涂了油一样滑，穿普通运动鞋或拖鞋极易滑倒。',
    tip: '带深纹防滑底的防水鞋，岸钓礁石甚至可以穿毛毡防滑鞋。',
    color: '#334155',
    position: [1.6, 0.25, 0.15],
  },
  {
    id: 'seasick',
    name: '晕船贴 / 晕船药',
    category: '舒适保鲜',
    presets: ['boat'],
    whyNeed: '低头绑钩挂饵最容易晕船！一晕船整趟出海体验直接归零。',
    tip: '上船前 30 分钟提前吃好晕船药或贴耳后晕船贴，尽量看远处海平线少低头刷手机。',
    color: '#10b981',
    position: [-1.45, 0.25, 0.95],
  },
  {
    id: 'polarized',
    name: '偏光太阳镜 + 防晒帽',
    category: '舒适保鲜',
    presets: ['boat', 'shore', 'tai'],
    whyNeed: '海面紫外线和反光比陆地强几倍！偏光镜不仅护眼，还能滤掉水面反光看清水下浅滩礁石和跟饵的鱼。',
    tip: '加一根眼镜防掉挂绳，低头摘鱼时眼镜才不会“扑通”掉进大海。',
    color: '#6366f1',
    position: [-0.45, 0.25, 0.95],
  },
  {
    id: 'headlamp',
    name: '防水头灯（若夜钓黄鱼）',
    category: '舒适保鲜',
    presets: ['boat', 'shore'],
    whyNeed: '黄鱼非常喜欢黄昏和夜晚开口！船上或堤坝上挂饵、解线全靠头灯腾出双手。',
    tip: '带红光/弱光档更好，换饵时不惊吓水面浅层鱼，也记得充好电。',
    color: '#eab308',
    position: [0.55, 0.25, 0.95],
  },
  {
    id: 'bait-box',
    name: '保温活饵盒 + 毛巾擦手布',
    category: '舒适保鲜',
    presets: ['boat', 'shore', 'tai'],
    whyNeed: '沙蚕晒热了会迅速死掉发臭；每次挂完虫或摸完虾手都是腥粘粘的，挂块小毛巾在腰间幸福感暴增。',
    tip: '活沙蚕盒放在阴凉处或靠着冰袋旁边降温保湿。',
    color: '#14b8a6',
    position: [1.55, 0.25, 0.95],
  },
];
