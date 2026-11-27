import type {
  BaitChoiceId,
  RigSystemId,
  SeaFishingMode,
  SeaTerrainType,
  TargetSpeciesId,
} from '../physics/seaRigPhysics';
import type { SonarScenario } from '../physics/sonarPhysics';

export type AppModeId = 'workbench' | 'components' | 'reference';
export type ComponentsTabId = 'rigs' | 'bait' | 'knots';

export interface AppModeMeta {
  id: AppModeId;
  number: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
}

export const APP_MODES: AppModeMeta[] = [
  {
    id: 'workbench',
    number: '01',
    title: '3D 垂钓物理工作台',
    shortTitle: '垂钓工作台',
    subtitle: '选定目标鱼种实战配方，实时调节海流、铅坠、水深、地形与声呐锥',
    badge: '核心实验',
  },
  {
    id: 'components',
    number: '02',
    title: '装备拆解与手艺工坊',
    shortTitle: '装备拆解',
    subtitle: '6 大钓组 3D 爆炸视图 · 4 类钓饵挂钩秘诀 · 5 种高频绑结动画',
    badge: '手艺百科',
  },
  {
    id: 'reference',
    number: '03',
    title: '出海打包与安全清单',
    shortTitle: '打包清单',
    subtitle: '同步当前目标鱼种出门装备 · 3D 工具箱实物点选与本地勾选记录',
    badge: '行前检查',
  },
];

export interface TargetFishPreset {
  id: TargetSpeciesId;
  name: string;
  badge: string;
  subtitle: string;
  targetLayerText: string;
  recommendedGearText: string;
  keyTakeaway: string;
  antiPitfall: string;
  defaults: {
    seaMode: SeaFishingMode;
    rigType: RigSystemId;
    baitChoice: BaitChoiceId;
    waterDepthMeters: number;
    currentSpeed: number;
    sinkerGrams: number;
    terrain: SeaTerrainType;
    lineControl: number;
    timeOfDay: 'day' | 'night';
    sonarScenario: SonarScenario;
    tacklePreset: TacklePresetId;
  };
}

export type TacklePresetId = 'croaker' | 'hairtail' | 'bream' | 'tai';

export function normalizeTacklePreset(raw: unknown): TacklePresetId {
  if (raw === 'hairtail' || raw === 'bream' || raw === 'tai' || raw === 'croaker') {
    return raw;
  }
  if (raw === 'boat') return 'croaker';
  if (raw === 'shore') return 'bream';
  return 'croaker';
}

export const TARGET_PRESETS: TargetFishPreset[] = [
  {
    id: 'croaker',
    name: '🐟 船钓黄鱼',
    badge: '出海主推',
    subtitle: '贴底 0.3~2m 泥沙海沟 · 口轻唇薄 · 双飞串钩',
    targetLayerText: '海底泥沙沟上方 0.3~1.8 米',
    recommendedGearText: '1.8~2.4m 软尾船竿 + 3000轮 + 五彩PE主线 + 碳前导 + 3钩串钩 + 80~150g水滴坠',
    keyTakeaway:
      '黄鱼靠嗅觉贴底巡游，吃饵轻巧。秘诀是选足重铅坠把线压稳在 25° 内，触底立刻收紧余线并每隔半分钟轻挑半米“敲底”，见荧光竿稍连续轻颤再顺势稳抬！',
    antiPitfall:
      '水流急时最怕偷懒用轻铅：线被冲斜超过 40° 不但完全没手感，放下去还会像风筝一样横扫缠住整排船友的线。',
    defaults: {
      seaMode: 'boat',
      rigType: 'string_rig',
      baitChoice: 'sandworm',
      waterDepthMeters: 22,
      currentSpeed: 4,
      sinkerGrams: 100,
      terrain: 'sand',
      lineControl: 1,
      timeOfDay: 'day',
      sonarScenario: 'croaker_channel',
      tacklePreset: 'croaker',
    },
  },
  {
    id: 'hairtail',
    name: '⚔️ 夜钓带鱼',
    badge: '夜晚高频',
    subtitle: '灯光集鱼半水 7~14m · 竖直悬停 · 必须加钢丝防咬',
    targetLayerText: '中层半水 7~14 米（跟随集鱼灯小鱼群上下）',
    recommendedGearText: '船竿 + 计数鼓轮/纺车轮 + 天亚大单钩(Tenya) + 40cm 包胶钢丝前导 + 秋刀鱼片',
    keyTakeaway:
      '带鱼夜晚受绿/白集鱼灯吸引，常身体垂直朝上悬停在半水 7~14 米伺机偷袭！对照探鱼器锁住鱼群水深，用计数轮把天亚停在同一水层慢抽停顿诱咬。',
    antiPitfall:
      '带鱼满嘴剃刀状尖牙！忘记换“包胶钢丝前导”只用普通碳线，咬一口直接“秒切”丢天亚；上船后必须先用控鱼钳夹住再取钩。',
    defaults: {
      seaMode: 'boat',
      rigType: 'tenya_wire',
      baitChoice: 'saury_squid',
      waterDepthMeters: 24,
      currentSpeed: 3,
      sinkerGrams: 120,
      terrain: 'wreck',
      lineControl: 115,
      timeOfDay: 'night',
      sonarScenario: 'wreck_drop',
      tacklePreset: 'hairtail',
    },
  },
  {
    id: 'bream',
    name: '🪨 岸钓黑鲷',
    badge: '周末防波堤',
    subtitle: '防波堤礁石边缘 · L型防缠天平 · 避开石缝挂底',
    targetLayerText: '近岸礁石坡脚沙泥Pocket（0~1.2 米离底）',
    recommendedGearText: '3.6m 远投海竿 + 3000浅杯轮 + L型防缠天平 + 40~80g通心活铅 + 沙蚕/虾仁',
    keyTakeaway:
      '防波堤近岸全是乱石且水浅，重点是甩过近岸乱石把饵投到礁沙交界带。用 L 型不锈钢天平在空中撑开子线防止甩成麻花。',
    antiPitfall:
      '岸边乱石带千万别下长串钩！每多一枚钩在礁石间拖行就多成倍挂底风险，改用单钩或双钩天平配流线型铅坠最省损耗。',
    defaults: {
      seaMode: 'shore',
      rigType: 'shore_boom',
      baitChoice: 'sandworm',
      waterDepthMeters: 12,
      currentSpeed: 3.5,
      sinkerGrams: 60,
      terrain: 'rock',
      lineControl: 1,
      timeOfDay: 'day',
      sonarScenario: 'rock_reef',
      tacklePreset: 'bream',
    },
  },
  {
    id: 'tai',
    name: '🎋 休闲台钓',
    badge: '静水对照',
    subtitle: '无流池塘湖泊 · 0.1g修剪铅皮 · 立式浮漂看顿口',
    targetLayerText: '静水池底（下钩触底、上钩悬浮雾化）',
    recommendedGearText: '4.5m 28调手竿(无渔轮) + 2g纳米立漂 + 卷铅皮 + 3~5号袖钩双子线 + 面饵',
    keyTakeaway:
      '台钓与海钓物理完全正交：池塘无流，靠修剪 0.1g 铅皮让细漂尾刚露出水面 2 目，鱼轻吸一口漂尖猛顿半目就是黄金提竿时机。',
    antiPitfall:
      '绝不能带这套去大海船钓：2 克立漂在海流和浪花里一秒被拍没，甜香粉饵在海流里几秒钟被冲成白烟。',
    defaults: {
      seaMode: 'shore',
      rigType: 'tai_float',
      baitChoice: 'dough',
      waterDepthMeters: 5,
      currentSpeed: 0,
      sinkerGrams: 2.1,
      terrain: 'sand',
      lineControl: 0,
      timeOfDay: 'day',
      sonarScenario: 'croaker_channel',
      tacklePreset: 'tai',
    },
  },
];

export type GearKitId = 'boat' | 'tenya' | 'shore' | 'lure' | 'iso' | 'tai';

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
    shortLabel: string;
    tag: string;
    summary: string;
    parts: GearPartItem[];
  }
> = {
  boat: {
    label: '⛵ 船钓黄鱼串钩组（主推）',
    shortLabel: '船钓黄鱼',
    tag: '最适合出海钓底栖黄鱼',
    summary:
      '站在船舷将钓组垂直放入 15~30 米深海底，重点不是甩得远，而是竿稍足够灵敏、能扛住 60~200g 铅坠并靠碳线与转环防缠。',
    parts: [
      {
        id: 'boat-rod',
        name: '船竿 / 实心荧光尾小筏竿',
        spec: '长度 1.8m ~ 2.4m · 调性 73 或 64 · 高可视荧光竿尖',
        role: '负责把海底十几米传上来的轻微震动放大呈现，同时保留腰力把“双飞”黄鱼稳稳提上船。',
        buyTip: '别买笨重粗硬的远投大炮竿！选软实心荧光橙竿稍的船竿，看黄鱼轻口超明显。',
        focusPos: [-0.9, 1.0, 0],
        explodeOffset: [-0.55, 0.25, 0],
      },
      {
        id: 'boat-reel',
        name: '纺车轮 或 计数水滴/鼓轮',
        spec: '2500~3000型防海水纺车轮 或 带电子计米鼓轮',
        role: '储线放线、匀速收鱼。带计米器能准确记住刚才哪一米水深刚刚咬过钩。',
        buyTip: '首次出海用 3000 型纺车轮最稳妥不炸线；钓深水与夜钓带鱼更推荐带计米器的小鼓轮。',
        focusPos: [-1.15, 0.55, 0.15],
        explodeOffset: [-0.7, -0.35, 0.35],
      },
      {
        id: 'pe-line',
        name: 'PE 编织主线（五彩分段最佳）',
        spec: '1.5号 ~ 2.5号 · 几乎无延展性',
        role: '零延展把海底微弱颤动原汁原味传到竿尖，线径细还能大幅减小海流推力。',
        buyTip: '买每 10 米换一种颜色的五彩 PE 线，就算没有计米轮也能低头数颜色看水深。',
        focusPos: [0.05, 0.85, 0],
        explodeOffset: [0.15, 0.35, 0],
      },
      {
        id: 'carbon-leader',
        name: '碳素前导线 + 别针八字环',
        spec: '4号 ~ 6号碳线（1~1.5米）+ 滚珠别针转环',
        role: 'PE 线耐拉但一蹭石头就毛，前接一段透明耐磨碳线防磨断；滚珠转环防止串钩旋转缠线。',
        buyTip: '转环一定要买 4~6 号强力不锈钢款，挂成品串钩时别针一扣 10 秒换新。',
        focusPos: [0.25, 0.2, 0],
        explodeOffset: [0.35, 0.1, 0.2],
      },
      {
        id: 'string-hooks',
        name: '成品海钓串钩（3 枚钩）',
        spec: '丸世 14~16 号 或 千又 1~3 号 · 带夜光珠诱鱼',
        role: '纵向覆盖离底 0.3~1.5 米三个高度层，黄鱼群游过时经常一口中两条甚至“一串三”。',
        buyTip: '黄鱼嘴唇薄，选钩条中等带夜光珠的成品串钩即可，一次多买 6~8 包备着挂底替换。',
        focusPos: [0.45, -0.5, 0],
        explodeOffset: [0.55, -0.1, 0.25],
      },
      {
        id: 'teardrop-sinker',
        name: '水滴形 / 茄子形铅坠',
        spec: '按海流现换 60g / 100g / 150g / 200g',
        role: '整套线的“定海神针”，确保线组顶住海流快速到达海底黄鱼层。',
        buyTip: '水滴流线型过石缝最顺畅！多带几个不同克重的当日常消耗品。',
        focusPos: [0.28, -1.25, 0],
        explodeOffset: [0.25, -0.65, 0],
      },
    ],
  },
  tenya: {
    label: '⚔️ 夜钓带鱼天亚 + 钢丝防咬组',
    shortLabel: '带鱼天亚',
    tag: '夜晚半水专攻利器',
    summary:
      '夜钓带鱼必须在普通碳线前端接一段金属钢丝防咬线（防尖牙一咬就断），末端挂自带夜光铅头的天亚大单钩捆绑秋刀鱼片，靠计数轮死守中层鱼带。',
    parts: [
      {
        id: 'tenya-rod',
        name: '中快调太刀鱼船竿 / 轻铁板竿',
        spec: '1.9~2.1m · 82或73硬调 · 竿稍可夹小荧光棒',
        role: '黑夜中需要足够挺拔的腰身快速刺穿带鱼骨感很硬的下颚，并反复上下“挑逗”天亚。',
        buyTip: '竿稍上一定要插或绑一小根绿光夜光棒，夜里盯着亮点停顿跳动最清楚。',
        focusPos: [-0.95, 1.0, 0],
        explodeOffset: [-0.55, 0.25, 0],
      },
      {
        id: 'tenya-reel',
        name: '计数水滴/小鼓轮',
        spec: '数字计米 0~100m · 刹车泄力顺滑',
        role: '带鱼极度讲究水层！刚才 11 米中鱼就立刻记数，下一竿放到底下到 11 米稳住等待。',
        buyTip: '夜里光线暗看不到彩色 PE 线颜色，背光电子计数轮是钓带鱼效率翻倍的关键。',
        focusPos: [-1.15, 0.55, 0.15],
        explodeOffset: [-0.7, -0.35, 0.35],
      },
      {
        id: 'tenya-wire',
        name: '7×7 包胶钢丝防咬前导（40cm）',
        spec: '长度 35~50cm · 抗拉 20~30kg · 搭配夜光诱导胶管',
        role: '防止带鱼连饵带钩一口咬断碳线/PE线（俗称“被剪掉”）；上方可串小夜光胶管增加诱鱼点。',
        buyTip: '千万别偷懒用粗碳线代替钢丝！带鱼上下排齿锋利如剪刀，碳线中大鱼照样一秒切断。',
        focusPos: [0.22, 0.28, 0],
        explodeOffset: [0.35, 0.12, 0.2],
      },
      {
        id: 'tenya-head',
        name: '太刀鱼天亚夜光铅头钩 (Tenya)',
        spec: '30号~50号（约110g~185g）· 自带捆饵不锈钢丝',
        role: '铅头与超粗主钩一体化，上方自带夜光涂层与小挂环，用附带的细钢丝把整片秋刀鱼紧紧捆在钩背上。',
        buyTip: '入水前用头灯或紫外线手电照天亚铅头 5 秒，蓄满荧光在水下发亮极诱鱼。',
        focusPos: [0.28, -0.55, 0],
        explodeOffset: [0.45, -0.15, 0.22],
      },
      {
        id: 'tenya-trailer',
        name: '尾部偷袭辅助三本钩',
        spec: '挂在天亚下方副环 + 短钢丝防咬节',
        role: '带鱼常从鱼片尾巴先试探性叼住（只咬不吞主钩），尾部偷袭钩能把试探口稳稳勾住。',
        buyTip: '挂秋刀鱼片时保持鱼肉贴紧钩背平整展开，收线时才不会在水中疯狂旋转打卷。',
        focusPos: [0.34, -1.15, 0],
        explodeOffset: [0.4, -0.55, 0.15],
      },
    ],
  },
  shore: {
    label: '🪨 岸钓随缘套装（防波堤/码头）',
    shortLabel: '岸钓天平',
    tag: '平时周末去海边也能玩',
    summary:
      '岸边水浅且近岸乱石密布，需要把钩饵用力抛到 30~60 米外较深泥沙沟里，因此用长抛竿配 L 型不锈钢防缠天平撑开短子线。',
    parts: [
      {
        id: 'shore-rod',
        name: '海竿 / 远投抛竿',
        spec: '长度 3.6m ~ 4.5m · 铅负荷 20~30 号（可抛 50~100g）',
        role: '靠长竿臂力道把铅坠甩出浅水乱石区，再架在三脚架/防波堤上等鱼。',
        buyTip: '休闲岸钓选 3.6 米伸缩海竿最容易塞进汽车后备箱，不累手。',
        focusPos: [-1.1, 1.05, 0],
        explodeOffset: [-0.6, 0.25, 0],
      },
      {
        id: 'shore-reel',
        name: '中大号远投纺车轮',
        spec: '3000 ~ 4000 型（浅宽线杯出线快）',
        role: '装 150 米以上 2 号 PE 或 3~4 号尼龙线，甩得远且卸力足够护线。',
        buyTip: '海边高盐雾，回家后拧紧卸力用常温小水流轻冲外壳并擦干，别泡进水里洗。',
        focusPos: [-1.25, 0.55, 0.15],
        explodeOffset: [-0.7, -0.35, 0.3],
      },
      {
        id: 'anti-tangle-boom',
        name: 'L型防缠绕天平 + 通心活铅',
        spec: '不锈钢海钓天平 + 40g~80g 流线铅坠',
        role: '猛力甩竿时钢丝天平像手臂一样把子线和铅坠隔开防缠麻花；通心活铅让黑鲷咬钩不受阻力。',
        buyTip: '礁石多的防波堤一定少用多钩串钩，用天平挂 1~2 枚钩最省铅坠。',
        focusPos: [0.35, -0.25, 0],
        explodeOffset: [0.5, 0, 0.25],
      },
      {
        id: 'shore-hooks',
        name: '长柄丸世/千又海钓钩',
        spec: '丸世 13~15 号 · 子线 2.5~3 号碳线（约 40cm）',
        role: '长钩柄方便整条穿挂沙蚕不被甩飞，耐咬碳子线扛得住石壁摩擦。',
        buyTip: '岸边杂鱼或怪鱼多（如褐菖鲉/河豚），取钩前一定先看背鳍有没有毒刺，用控鱼器夹住。',
        focusPos: [0.65, -0.8, 0.1],
        explodeOffset: [0.65, -0.35, 0.2],
      },
    ],
  },
  lure: {
    label: '🎯 路亚钓组（假饵搜鱼）',
    shortLabel: '路亚假饵',
    tag: '不沾腥饵 · 干净酷炫',
    summary:
      '路亚不挂真腥饵，靠自己反复抛投、匀速收线或抽竿，让水下米诺、金属铁板或铅头软虫扭动闪光，专门诱击海鲈、大口黑鲈与掠食海鱼。',
    parts: [
      {
        id: 'lure-rod',
        name: '直柄路亚竿（ML 万金油调性）',
        spec: '长度 2.1m ~ 2.4m · 硬度 ML · 轻量化导环',
        role: '反复甩竿上百次必须足够轻弹，能把 5~20 克轻量假饵精准送达标点。',
        buyTip: '入门从直柄竿配纺车轮开始，千万别一上来买水滴轮，风里抛投炸线会非常劝退。',
        focusPos: [-0.95, 0.95, 0],
        explodeOffset: [-0.55, 0.25, 0],
      },
      {
        id: 'lure-reel',
        name: '高齿比浅线杯纺车轮',
        spec: '2500 ~ 3000 型 · 速比 6.0:1 以上',
        role: '高齿比能更快制造假饵逃窜泳姿，中鱼靠顶部线性卸力护细线。',
        buyTip: '出发前把卸力旋钮拧到“用力单手扯能顺滑出线、但不会松垮”的状态。',
        focusPos: [-1.25, 0.55, 0.15],
        explodeOffset: [-0.65, -0.35, 0.3],
      },
      {
        id: 'lure-leader',
        name: '细 PE 线 + 碳素前导 + 快拆别针',
        spec: '1.0~1.5号 PE + 3~4号碳前导 + 路亚别针',
        role: '用电车结接上碳前导防岩石磨断，末端用帕洛玛结绑快拆别针，10 秒换假饵。',
        buyTip: '在绑结工坊里把“电车结”和“帕洛玛结”练熟就够玩全套路亚！',
        focusPos: [0.22, 0.35, 0],
        explodeOffset: [0.3, 0.15, 0.15],
      },
      {
        id: 'lure-baits',
        name: '核心假饵（米诺 / 铁板 / 铅头软虫）',
        spec: '米诺 7~10g · 金属铁板 10~20g · T尾软虫 7g',
        role: '米诺靠前嘴舌板压入水下摇摆；铁板投最远全泳层闪光；铅头软虫贴底跳动诱底栖鱼。',
        buyTip: '先买白色 T 尾软虫 + 铅头钩与几片铁板练手，挂底丢失也不会太心疼。',
        focusPos: [0.35, -0.65, 0],
        explodeOffset: [0.45, -0.35, 0.2],
      },
    ],
  },
  iso: {
    label: '🌊 浮游矶钓（阿波顺流飘）',
    shortLabel: '浮游矶钓',
    tag: '海边防波堤/礁石高阶乐趣',
    summary:
      '面对风浪交织的海边防波堤，用带中通圆孔的抗浪“阿波浮漂”加“水中漂”，把南极虾饵顺着潮水精准飘送进半水或礁壁鱼窝。',
    parts: [
      {
        id: 'iso-rod',
        name: '长柄矶钓竿 + 纺车/手刹轮',
        spec: '长度 4.5m ~ 5.3m · 1.5号~2号轻挺竿身',
        role: '用 4.5 米长竿臂把鱼线架在面前近岸乱石与碎浪之上，防线被岩石割断。',
        buyTip: '防波堤休闲玩选 4.5 米 1.5 号足矣，拿一天都不累。',
        focusPos: [-1.0, 1.0, 0],
        explodeOffset: [-0.55, 0.25, 0],
      },
      {
        id: 'iso-stopper',
        name: '棉线结 + 半圆挡豆',
        spec: '鲜艳软棉线结（能顺畅穿过细导环）+ 挡豆',
        role: '矶钓常钓 4~8 米深，普通橡胶太空豆卡导环抛不出去，靠软棉线结定深！',
        buyTip: '装配方向口诀：半圆挡豆平面朝上迎向棉线结，圆弧面卡住阿波小孔。',
        focusPos: [0.22, 0.92, 0],
        explodeOffset: [0.25, 0.45, 0],
      },
      {
        id: 'iso-abo',
        name: '中通球形阿波浮漂',
        spec: '2B / 3B / 5B / 0.8号（按流配载铅）',
        role: '主线从阿波中心圆孔穿过，矮胖圆球重心低极抗风浪，黑鲷吞饵时整个亮橙球瞬间埋入海里。',
        buyTip: '海风大选 3B~0.8 号稳流，风平浪静选轻号抓轻口。',
        focusPos: [0.22, 0.45, 0],
        explodeOffset: [0.35, 0.25, 0.2],
      },
      {
        id: 'iso-subfloat',
        name: '缓冲卡拉棒 + 水中漂',
        spec: '橙色橡胶缓冲卡拉棒 + -2B/-3B 水中漂',
        role: '卡拉棒防止阿波猛撞八字环碎裂；水中漂侧面凹槽像水下小风帆，兜住暗流带钩进鱼窝。',
        buyTip: '配对秘诀：+3B 阿波配 -3B（或略小一点点 -2B）水中漂。',
        focusPos: [0.22, -0.2, 0],
        explodeOffset: [0.38, -0.05, 0.2],
      },
      {
        id: 'iso-hook',
        name: '长碳子线 + B级咬铅 + 千又钩',
        spec: '1.5~2号长碳子线(1.5~3米) + B/2B咬铅 + 千又1~2号',
        role: '长软子线让南极虾在海流里自然舒展飘落，分段小咬铅压稳饵料不被暗流吹上表面。',
        buyTip: '夹咬铅用指甲或专用小钳轻轻捏平即可，千万别用牙齿死咬伤线。',
        focusPos: [0.3, -1.0, 0],
        explodeOffset: [0.45, -0.45, 0.15],
      },
    ],
  },
  tai: {
    label: '🎋 台钓手竿对照（静水对照）',
    shortLabel: '台钓手竿',
    tag: '看清与海钓的本质反差',
    summary:
      '静水鱼塘无海流也不深，完全不需要渔轮和几十克铅坠，仅凭一根轻手竿配纳米细尾立漂，靠几克铅皮达到极致悬浮灵敏度。',
    parts: [
      {
        id: 'hand-rod',
        name: '碳素手竿（无渔轮）',
        spec: '4.5米综合竿 · 28调（前2成柔韧控鱼，后8成硬挺）',
        role: '主线直接绑在竿稍红绳（竿梢辫）上，全靠手臂抛投和竿体弧度缓冲鱼的冲刺。',
        buyTip: '淡水池塘水库买一支 4.5 米 28 调最万金油。',
        focusPos: [-1.1, 1.0, 0],
        explodeOffset: [-0.55, 0.2, 0],
      },
      {
        id: 'bobber',
        name: '长尾纳米立式浮漂 + 漂座',
        spec: '吃铅 1.5~2.5g · 细分荧光目数尾',
        role: '水下的放大镜！通过极细漂尾在平静水面上几毫米的点顿（顿口/顶漂）察觉鲫鱼轻轻吸饵。',
        buyTip: '把这只细漂放到海里会立刻被风浪吹倒埋没，这就是海钓转而看软竿尖的原因。',
        focusPos: [0.15, 0.5, 0],
        explodeOffset: [0.3, 0.35, 0],
      },
      {
        id: 'lead-sheet',
        name: '太空豆 + 卷铅皮座',
        spec: '约 1.5~3g 软铅皮（用剪刀一毫米一毫米修剪）',
        role: '用剪刀细致修剪 0.1g 级别的铅皮，让铅坠重力与浮漂浮力正好抵消到露出 2 目。',
        buyTip: '网购可直接选穿好太空豆的成品台钓主线组，省时整洁。',
        focusPos: [0.2, -0.35, 0],
        explodeOffset: [0.35, -0.1, 0.2],
      },
      {
        id: 'double-hooks',
        name: '八字环 + 一长一短双子线袖钩',
        spec: '3~5 号无倒刺金袖钩（挂面饵用）',
        role: '双钩错开高度，上钩雾化散落做窝、下钩躺底等谨慎大鱼吸食。',
        buyTip: '绝不要拿细条袖钩去海里硬刚黄鱼或海鲈，鱼稍微发力钩就被拉直了。',
        focusPos: [0.35, -1.0, 0],
        explodeOffset: [0.4, -0.45, 0.15],
      },
    ],
  },
};

export type BaitId = BaitChoiceId;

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
    name: '活沙蚕（海蚯蚓 / 青虫）',
    nickname: '海钓万能王',
    sceneBadge: '船钓黄鱼 / 岸钓黑鲷首选',
    smellScore: 5,
    durabilityScore: 3,
    targetFish: '大小黄鱼、黑鲷、海鲈、石斑等几乎所有底层海鱼',
    pros: '入水持续扭动+浓烈天然体液气味，野生黄鱼哪怕开口很差也最买它的账。',
    cons: '头部有小黑嘴钳容易轻咬手指、太阳直晒易软死、小杂鱼闹窝时咬得快。',
    hookMethodTitle: '「穿针袜子式」防甩飞挂法',
    hookSteps: [
      '1. 从沙蚕脖子下方约 1cm 处刺入钩尖（巧妙避开最前面的黑色咬合小齿）。',
      '2. 沿着钩弯和长钩柄往上套推，像穿长袜一样把虫身套稳覆盖住大部分钩柄。',
      '3. 在虫体中段穿出锐利钩尖，尾端留出 2~3cm 在水流中自由扭动诱鱼！',
    ],
    avoidMistake: '千万别偷懒只在虫身中间横刺一针！甩竿加速度或底流一冲，沙蚕一秒掉光剩空钩。',
  },
  {
    id: 'shrimp',
    name: '鲜海虾仁 / 南极磷虾',
    nickname: '白嫩高效王',
    sceneBadge: '船钓黄鱼快速补饵',
    smellScore: 5,
    durabilityScore: 2,
    targetFish: '大小黄鱼、梅童鱼、真鲷、海鲫',
    pros: '菜市场买活海虾现剥就能上船，白嫩发亮的虾肉在浑浊深水中非常醒目，黄鱼几乎不犹豫就吞。',
    cons: '肉质偏嫩，在多河豚/小雀鲷的区域容易被偷啃光，甩大竿太猛也容易甩脱。',
    hookMethodTitle: '「顺弯贯穿锁肉」挂法',
    hookSteps: [
      '1. 去壳去头按鱼钩尺寸切成花生米至拇指节大小（串钩钩小就切小块，大天平钩可留全肉）。',
      '2. 顺着虾背天然弧度把钩尖推进去，沿虾腹转弯穿出露出 2mm 钩尖。',
      '3. 若甩远投可在岸上用少许食盐/南极虾粉略腌脱水 15 分钟，肉质变紧实超耐甩！',
    ],
    avoidMistake: '黄鱼嘴巴不大不小，切得像核桃那么大只会被鱼咬掉边角，钩尖压根没进嘴！',
  },
  {
    id: 'saury_squid',
    name: '秋刀鱼片 / 鲜鱿鱼条',
    nickname: '夜钓带鱼 & 防杂鱼神饵',
    sceneBadge: '夜钓带鱼必带 / 闹小鱼救星',
    smellScore: 4,
    durabilityScore: 5,
    targetFish: '夜钓带鱼、大黄鱼、石斑、真鲷、海鳗',
    pros: '表皮银光闪闪+腥油足+韧性极强！天亚捆好或斜裁成鱿鱼条，连小杂鱼和风浪都撕不下来，常一饵连中多鱼。',
    cons: '自身没有活虫扭动，必须配合手腕偶尔轻挑竿尖“跳饵逗钓”，鱼才以为是活小鱼游过。',
    hookMethodTitle: '「银皮朝外 · 斜裁单穿/天亚捆绑」',
    hookSteps: [
      '1. 剪出长约 5~8cm、一头尖细的细长鱼片或鱿鱼白条（带银色鱼皮一侧诱鱼反光极强）。',
      '2. 若配天亚钓带鱼：把秋刀鱼片平贴贴在天亚大钩背上方，用自带细钢丝一圈圈斜绕捆紧防打转；若用常规钩则穿透宽端 1~2 次。',
      '3. 务必让鱼钩锋利钩尖充分露在肉外侧，后面长尾巴随海流与挑竿飘逸摆动。',
    ],
    avoidMistake: '绝不能用肉块把整枚钩尖全埋死！鱿鱼皮和带鱼嘴骨都很硬，钩尖被肉糊住就根本刺不穿。',
  },
  {
    id: 'dough',
    name: '淡水面饵 / 嫩玉米',
    nickname: '静水台钓聚鱼饵（反差对照）',
    sceneBadge: '仅适用于池塘静水',
    smellScore: 3,
    durabilityScore: 2,
    targetFish: '淡水鲫鱼、鲤鱼、草鱼',
    pros: '搓好捏成绿豆大小包住小袖钩，落到平静池底后会像白烟雾气一样慢慢散开雾化诱鱼。',
    cons: '只要丢进哪怕最微弱的 1 节海流里，3~8 秒钟就会被海水冲散得干干净净，只剩空钩！',
    hookMethodTitle: '台钓「双饵轻挂雾化」',
    hookSteps: [
      '1. 取少量商品面粉饵按 1:1 比例加水揉成不粘手面团。',
      '2. 将鱼钩轻轻按进豌豆大饵团中央，入水静止后 1~2 分钟缓缓化开。',
      '3. 如守钓大鲤鱼也可从嫩玉米胚芽硬皮处横穿，保留完整颗粒感。',
    ],
    avoidMistake: '每次新手组团出海最常踩的坑就是拿淡水红虫鲫面饵去船上钓黄鱼——海鱼根本不认甜味面粉且水里一秒散光。',
  },
];

export interface TackleItem {
  id: string;
  name: string;
  category: '海钓消耗品' | '护鱼与安全' | '夜钓/进阶' | '舒适保鲜';
  presets: TacklePresetId[];
  whyNeed: string;
  tip: string;
  color: string;
  position: [number, number, number];
}

export const TACKLE_BOX_ITEMS: TackleItem[] = [
  {
    id: 'backup-sinkers',
    name: '多克重备用铅坠 (60/100/150g)',
    category: '海钓消耗品',
    presets: ['croaker', 'bream'],
    whyNeed: '涨退潮时海流随时突变，60g 半小时后就飘起来了；礁石乱石底也常挂底丢坠，必须备齐不同克重。',
    tip: '船钓至少带 60g/100g/150g 各 2~3 个，岸钓备 40g~80g 水滴/通心坠。',
    color: '#6b778d',
    position: [-1.85, 0.25, -0.78],
  },
  {
    id: 'ready-rigs',
    name: '成品串钩 & 滚珠八字环备包',
    category: '海钓消耗品',
    presets: ['croaker', 'bream'],
    whyNeed: '在晃动的甲板上低头绑 3 枚子线非常容易晕船！挂底断组后拿成品串钩别针一扣，10 秒恢复作战。',
    tip: '丸世 14~16 号或千又 2 号成品串钩备 5~8 包，加一盒强力不锈钢别针转环。',
    color: '#149895',
    position: [-0.95, 0.25, -0.78],
  },
  {
    id: 'wire-leader-pack',
    name: '7×7 钢丝防咬线 & 备用天亚头',
    category: '夜钓/进阶',
    presets: ['hairtail'],
    whyNeed: '夜钓带鱼一晚被尖牙切线甚至连钓组抢走非常普遍！没有钢丝前导根本没法持续钓鱼，天亚头也需按水流备重。',
    tip: '包胶钢丝前导至少备 5~8 条（带快速别针更好换），30~50 号夜光天亚备 3~4 个。',
    color: '#8b95a5',
    position: [-1.85, 0.28, 1.0],
  },
  {
    id: 'fish-gripper',
    name: '控鱼器（不锈钢夹鱼嘴钳）',
    category: '护鱼与安全',
    presets: ['croaker', 'hairtail', 'bream'],
    whyNeed: '海鱼常带锋利背鳍刺或剃刀尖牙（尤其带鱼、海鳗、褐菖鲉）！徒手抓极易划伤感染，用控鱼器先夹稳最安全。',
    tip: '夹稳鱼下唇后再用长柄摘钩钳取钩，带失手绳挂腰上防掉海。',
    color: '#1b6d80',
    position: [0.0, 0.25, -0.78],
  },
  {
    id: 'dehooker',
    name: '长柄摘钩钳 / 路亚钳',
    category: '护鱼与安全',
    presets: ['croaker', 'hairtail', 'bream', 'tai'],
    whyNeed: '黄鱼和带鱼吞钩常深达喉咙，手指伸进去极危险！路亚钳集长嘴取钩、开双圈、压铅功能于一体。',
    tip: '海钓一定要选带 PE 锯齿剪口且防锈的不锈钢路亚钳。',
    color: '#c4933f',
    position: [0.95, 0.25, -0.78],
  },
  {
    id: 'scissors',
    name: 'PE 线专用锯齿剪刀',
    category: '海钓消耗品',
    presets: ['croaker', 'hairtail', 'bream', 'tai'],
    whyNeed: '家用文具剪刀根本剪不断柔韧多股 PE 编织线！换前导线结时锯齿剪一刀干脆利落不起毛。',
    tip: '配个伸缩扣挂在救生衣前襟，顺手一拉剪完松手弹回，不会滑进甲板排水口。',
    color: '#c0452f',
    position: [1.85, 0.25, -0.78],
  },
  {
    id: 'gloves',
    name: '防滑防割三指钓鱼手套',
    category: '护鱼与安全',
    presets: ['croaker', 'hairtail', 'bream'],
    whyNeed: '防沙蚕咬手、抓粘滑海鱼、拉紧高拉力 PE 线不勒出血口（绷紧的细 PE 线拉扯时像刀片一样割手！）。',
    tip: '露出大拇指和食指头方便绑线与装饵，掌心带防滑胶粒。',
    color: '#24304a',
    position: [-1.85, 0.25, 0.12],
  },
  {
    id: 'cooler',
    name: '保温钓箱 + 大冰袋',
    category: '舒适保鲜',
    presets: ['croaker', 'hairtail', 'bream'],
    whyNeed: '大黄鱼和带鱼离开海水极快变软腥腐！加进冰块海水混合冰水浴速冻锁鲜，回家吃蒜瓣肉嫩如现捞。',
    tip: '前一天晚上直接冷冻 3~4 瓶矿泉水塞进箱底最省钱好用。',
    color: '#34689a',
    position: [-0.75, 0.36, 0.14],
  },
  {
    id: 'life-jacket',
    name: '海上救生衣 + 应急口哨',
    category: '护鱼与安全',
    presets: ['croaker', 'hairtail', 'bream'],
    whyNeed: '出海安全第一铁律！船甲板晃动、黑夜视距有限、防波堤拍浪湿滑，救生衣永远从上船穿到下船。',
    tip: '提前向船老大确认是否配全自动背心式救生衣，礁石区夜钓必穿。',
    color: '#d96b38',
    position: [0.42, 0.36, 0.14],
  },
  {
    id: 'non-slip-shoes',
    name: '深纹防滑胶底涉水鞋',
    category: '护鱼与安全',
    presets: ['croaker', 'hairtail', 'bream'],
    whyNeed: '钓鱼船甲板沾了鱼鳞和海水、海边堤坝长了绿青苔滑如冰面！普通跑鞋和凉拖几乎必摔跤。',
    tip: '穿排水深纹雨靴或防滑涉水鞋，去野礁石更需钉鞋。',
    color: '#465269',
    position: [1.62, 0.25, 0.12],
  },
  {
    id: 'seasick',
    name: '晕船贴 / 晕船药',
    category: '舒适保鲜',
    presets: ['croaker', 'hairtail'],
    whyNeed: '夜钓看浮标水层和低头解线挂饵是晕船重灾区！只要吐起来整趟出海快乐清零。',
    tip: '开船前 30~45 分钟贴耳后或吞药，不舒服时立刻抬头看远处海平线或船灯光不动处。',
    color: '#1b8a6b',
    position: [-0.92, 0.25, 1.0],
  },
  {
    id: 'headlamp',
    name: '防水高流明头灯（夜钓必备）',
    category: '夜钓/进阶',
    presets: ['hairtail', 'croaker', 'bream'],
    whyNeed: '带鱼和黄鱼都是黄昏到凌晨高发！在无灯甲板挂秋刀鱼片、解缠线、照亮天亚夜光漆全靠头灯解放双手。',
    tip: '带低亮红光挡不惊浅层鱼群，兼备强白光充能天亚夜光涂层；记得带足备用电池/充电宝。',
    color: '#e5a93c',
    position: [0.02, 0.25, 1.0],
  },
  {
    id: 'polarized',
    name: '偏光太阳镜 + 防晒帽',
    category: '舒适保鲜',
    presets: ['croaker', 'bream', 'tai'],
    whyNeed: '海面紫外线与反光比陆地强烈数倍！偏光镜过滤水面耀眼银光，保护视网膜还能看清浅水礁石轮廓。',
    tip: '眼镜脚一定系根防掉挂绳，低头弯腰捞鱼时十个人有八个掉过眼镜。',
    color: '#516395',
    position: [0.95, 0.25, 1.0],
  },
  {
    id: 'bait-box',
    name: '保温活饵盒 + 腰间擦手巾',
    category: '舒适保鲜',
    presets: ['croaker', 'hairtail', 'bream', 'tai'],
    whyNeed: '活沙蚕怕高温暴晒迅速发臭融化；挂完南极虾/秋刀鱼油手黏腻腥气，腰上别块吸汗毛巾随时擦手超舒服。',
    tip: '把活饵盒藏在阴凉船舱角落或靠着冰袋旁；带两块干湿毛巾分开用。',
    color: '#149895',
    position: [1.85, 0.25, 1.0],
  },
];
