export type SeaFishingMode = 'boat' | 'shore';
export type SeaTerrainType = 'sand' | 'rock' | 'wreck';
export type SeaBiteState = 'idle' | 'nibble' | 'hooked';
export type RigSystemId =
  | 'string_rig'
  | 'tenya_wire'
  | 'shore_boom'
  | 'iso_abo'
  | 'tai_float';
export type TargetSpeciesId = 'croaker' | 'hairtail' | 'bream' | 'tai';
export type BaitChoiceId = 'sandworm' | 'shrimp' | 'saury_squid' | 'dough';

export interface SeaRigParams {
  mode: SeaFishingMode;
  rigType: RigSystemId;
  species: TargetSpeciesId;
  baitId: BaitChoiceId;
  /** 0 (still pond) to 10 (strong spring tide) */
  currentSpeed: number;
  /** Sinker / head weight in grams: 2g .. 250g */
  sinkerGrams: number;
  /** Water depth in meters: 2m .. 30m */
  waterDepthMeters: number;
  /** Seabed terrain */
  terrain: SeaTerrainType;
  /**
   * -10..0 = slack line resting on seabed
   * 0..3 = tight contact near bottom
   * 4..100 = lifted height in 0.1m steps (e.g. 60 = 6.0m off bottom for midwater hairtail)
   */
  lineControl: number;
  /** Yellow croaker / hairtail bite animation state */
  biteState: SeaBiteState;
  time: number;
}

export type Vec3 = [number, number, number];

export interface HookNodeResult {
  index: number;
  anchor: Vec3;
  baitPos: Vec3;
  heightAboveBottomMeters: number;
  inTargetZone: boolean;
}

export type SeaRigStatusCode =
  | 'ideal_zone'
  | 'searching_layer'
  | 'swept_away'
  | 'slack_snag_risk'
  | 'wire_warning'
  | 'dough_washout';

export interface SeaRigResult {
  rodButt: Vec3;
  rodTip: Vec3;
  waterEntry: Vec3;
  swivelPos: Vec3;
  sinkerPos: Vec3;
  mainLinePoints: Vec3[];
  rigPoints: Vec3[];
  hooks: HookNodeResult[];
  driftAngleDeg: number;
  horizontalDriftMeters: number;
  isTouchBottom: boolean;
  isSweptAway: boolean;
  snagRisk: 'low' | 'medium' | 'high';
  wireMissingWarning: boolean;
  doughWashoutWarning: boolean;
  targetDepthBandMeters: [number, number]; // [minHeightOffBottom, maxHeightOffBottom]
  statusCode: SeaRigStatusCode;
  statusTitle: string;
  statusDetail: string;
  recommendedSinkerMin: number;
}

export const TANK_HALF_W = 2.55;
export const WATER_SURFACE_Y = 1.32;
export const SEABED_Y = -1.46;
export const TANK_WATER_HEIGHT = WATER_SURFACE_Y - SEABED_Y; // 2.78 units

/**
 * Returns preferred feeding band height above seabed (in meters) per target species.
 */
export function getSpeciesBandMeters(
  species: TargetSpeciesId,
  waterDepthMeters: number
): [number, number] {
  switch (species) {
    case 'croaker':
      return [0.1, 2.2]; // bottom hugging yellow croaker
    case 'hairtail':
      // Mid-water predator: roughly 35% ~ 75% up from seabed at night
      return [
        Math.max(2.0, Number((waterDepthMeters * 0.3).toFixed(1))),
        Math.max(4.5, Number((waterDepthMeters * 0.72).toFixed(1))),
      ];
    case 'bream':
      return [0.15, 1.8]; // near rocky reef bottom
    case 'tai':
      return [0.0, 0.45]; // pond bottom crucian/carp
  }
}

/**
 * Orthogonal pure physics simulation combining Environment x Rig x Bait x Target Species.
 */
export function computeSeaRigPhysics(params: SeaRigParams): SeaRigResult {
  const {
    mode,
    rigType,
    species,
    baitId,
    currentSpeed,
    sinkerGrams,
    waterDepthMeters,
    terrain,
    lineControl,
    biteState,
    time,
  } = params;

  const clampedCurrent = Math.max(0, Math.min(10, currentSpeed));
  const effectiveSinker = rigType === 'tai_float' ? Math.max(2, Math.min(12, sinkerGrams)) : Math.max(15, Math.min(250, sinkerGrams));
  const clampedDepth = Math.max(2, Math.min(32, waterDepthMeters));

  const depthFactor = 0.65 + (clampedDepth / 25) * 0.65;
  const recommendedSinkerMin =
    rigType === 'tai_float'
      ? 2
      : Math.max(20, Math.round((clampedCurrent * 15 * depthFactor) / 10) * 10);

  // Float rigs drift horizontally with surface flow rather than anchoring bottom
  const isFloatRig = rigType === 'iso_abo' || rigType === 'tai_float';
  const rawDragRatio =
    clampedCurrent === 0
      ? 0
      : isFloatRig
      ? clampedCurrent * 0.08
      : (clampedCurrent * 16.0 * depthFactor) / effectiveSinker;

  const driftRatio = Math.min(1.45, rawDragRatio);
  const isSweptAway = !isFloatRig && rawDragRatio > 1.05;

  const rodButt: Vec3 = mode === 'boat' ? [-1.32, 1.74, 0] : [-2.25, 1.62, 0];
  const baseRodTipX = mode === 'boat' ? -0.32 : -1.1;
  const baseRodTipY = mode === 'boat' ? 2.02 : 2.15;

  let biteTremorY = 0;
  let biteBendY = 0;
  if (biteState === 'nibble') {
    biteTremorY = Math.sin(time * 28) * 0.04;
  } else if (biteState === 'hooked') {
    biteBendY = species === 'hairtail' ? -0.22 : -0.32;
  }

  const rodTip: Vec3 = [baseRodTipX, baseRodTipY + biteTremorY + biteBendY, 0];

  const waterEntryX = mode === 'boat' ? -0.35 + driftRatio * 0.12 : -0.5;
  const waterEntry: Vec3 = [waterEntryX, WATER_SURFACE_Y, 0];

  // Vertical lift in meters above seabed
  const liftMeters = Math.max(0, lineControl) * 0.1;
  const liftFraction = Math.min(0.86, liftMeters / Math.max(2, clampedDepth));
  const sweptLiftUnits = isSweptAway ? Math.min(1.45, (rawDragRatio - 1.05) * 1.2) : 0;

  const sinkerY = isFloatRig
    ? Math.max(SEABED_Y + 0.25, WATER_SURFACE_Y - 0.8 - liftFraction * (TANK_WATER_HEIGHT - 0.9))
    : Math.min(
        WATER_SURFACE_Y - 0.45,
        SEABED_Y + 0.12 + liftFraction * (TANK_WATER_HEIGHT - 0.55) + sweptLiftUnits
      );

  const isTouchBottom = !isFloatRig && !isSweptAway && liftMeters <= 0.15;

  const baseDropX = mode === 'boat' ? -0.32 : 0.4;
  const driftSpread = mode === 'boat' ? 1.15 : 0.85;
  const sinkerX = Math.min(TANK_HALF_W - 0.45, baseDropX + driftRatio * driftSpread);
  const sinkerPos: Vec3 = [sinkerX, sinkerY, 0];

  const rigVerticalSpan = rigType === 'tenya_wire' ? 0.55 : rigType === 'tai_float' ? 0.48 : 1.05;
  const swivelY = Math.min(WATER_SURFACE_Y - 0.14, sinkerY + rigVerticalSpan);
  const swivelX = waterEntryX + (sinkerX - waterEntryX) * (mode === 'boat' ? 0.68 : 0.72);
  const swivelPos: Vec3 = [swivelX, swivelY, 0];

  const midX = (waterEntryX + swivelX) * 0.5 + driftRatio * 0.14;
  const midY = (WATER_SURFACE_Y + swivelY) * 0.5;
  const mainLinePoints: Vec3[] = [rodTip, waterEntry, [midX, midY, 0], swivelPos];

  const extraSlack = !isFloatRig && !isSweptAway && lineControl < -2 ? Math.abs(lineControl + 2) / 8 : 0;
  const rigMidX = (swivelX + sinkerX) * 0.5 + extraSlack * 0.32 + driftRatio * 0.06;
  const rigMidY = Math.max(SEABED_Y + 0.06, (swivelY + sinkerY) * 0.5 - extraSlack * 0.15);
  const rigPoints: Vec3[] = [swivelPos, [rigMidX, rigMidY, extraSlack * 0.1], sinkerPos];

  const targetDepthBandMeters = getSpeciesBandMeters(species, clampedDepth);
  const metersPerUnit = clampedDepth / TANK_WATER_HEIGHT;

  const hookFractions =
    rigType === 'tenya_wire'
      ? [0.12]
      : rigType === 'shore_boom' || rigType === 'iso_abo'
      ? [0.2, 0.45]
      : rigType === 'tai_float'
      ? [0.15, 0.35]
      : [0.18, 0.48, 0.78];

  const hooks: HookNodeResult[] = hookFractions.map((frac, idx) => {
    const ax = sinkerX + (swivelX - sinkerX) * frac;
    const ay = sinkerY + (swivelY - sinkerY) * frac;
    const branchLen = rigType === 'tenya_wire' ? 0.16 : 0.26 + clampedCurrent * 0.018;
    const baitX = ax + branchLen;
    const baitY = Math.max(SEABED_Y + 0.06, ay - 0.03);
    const baitZ = idx === 1 ? 0.08 : idx === 2 ? -0.07 : 0.02;
    const heightAboveBottomMeters = Number(
      Math.max(0, (baitY - SEABED_Y) * metersPerUnit).toFixed(1)
    );
    return {
      index: idx + 1,
      anchor: [ax, ay, 0],
      baitPos: [baitX, baitY, baitZ],
      heightAboveBottomMeters,
      inTargetZone:
        heightAboveBottomMeters >= targetDepthBandMeters[0] &&
        heightAboveBottomMeters <= targetDepthBandMeters[1],
    };
  });

  const dx = sinkerX - waterEntryX;
  const dy = Math.max(0.2, WATER_SURFACE_Y - sinkerY);
  const driftAngleDeg = Math.round((Math.atan2(Math.abs(dx), dy) * 180) / Math.PI);
  const horizontalDriftMeters = Number(
    (Math.tan((driftAngleDeg * Math.PI) / 180) * clampedDepth * 0.42).toFixed(1)
  );

  // Orthogonal conflict warnings!
  let snagRisk: 'low' | 'medium' | 'high' = 'low';
  if (!isFloatRig && (terrain === 'rock' || terrain === 'wreck')) {
    if (extraSlack > 0.25 || (isTouchBottom && driftRatio > 0.65)) snagRisk = 'high';
    else if (isTouchBottom) snagRisk = 'medium';
  } else if (extraSlack > 0.5) {
    snagRisk = 'medium';
  }

  const wireMissingWarning = species === 'hairtail' && rigType !== 'tenya_wire';
  const doughWashoutWarning = baitId === 'dough' && clampedCurrent >= 2;
  const anyHookInZone = hooks.some((h) => h.inTargetZone);

  let statusCode: SeaRigStatusCode = 'ideal_zone';
  let statusTitle = '✅ 命中目标鱼水层，等待鱼讯';
  let statusDetail =
    '当前钓组位置正好处于目标鱼活跃带，保持关注竿尖轻微颤抖或上顶信号。';

  if (doughWashoutWarning) {
    statusCode = 'dough_washout';
    statusTitle = '💨 警告：海流中淡水面饵会迅速散光！';
    statusDetail =
      '在流动的海水中，粉状面饵几秒钟就会被冲成空钩。海钓请换成耐流有腥味的「沙蚕 / 鲜虾仁 / 秋刀鱼或鱿鱼条」！';
  } else if (wireMissingWarning) {
    statusCode = 'wire_warning';
    statusTitle = '🦷 危险：钓带鱼未配钢丝前导，极易被锋利牙齿秒切线！';
    statusDetail =
      '带鱼拥有锯齿状利齿，普通碳线或 PE 线咬一口直接断钩跑鱼。请将钓组切换为「⚔️ 带鱼防咬钢丝天亚组」！';
  } else if (isSweptAway) {
    statusCode = 'swept_away';
    statusTitle = '⚠️ 铅坠太轻，被海流吹飘离目标层！';
    statusDetail = `当前流速配 ${clampedDepth}m 水深，${effectiveSinker}g 铅坠顶不住横向推力，建议加重至 ${Math.min(250, recommendedSinkerMin)}g 以上。`;
  } else if (snagRisk === 'high') {
    statusCode = 'slack_snag_risk';
    statusTitle = '🪨 暗礁/沉船区高挂底风险';
    statusDetail =
      '硬底结构最容易卡住松弛躺在底下的铅坠或余线！触底后立刻收紧余线，或轻微上提 0.3~0.5 米离开石缝。';
  } else if (!anyHookInZone) {
    statusCode = 'searching_layer';
    statusTitle = `↕️ 当前钩饵偏离目标鱼层（目标需离底 ${targetDepthBandMeters[0]}~${targetDepthBandMeters[1]}m）`;
    statusDetail =
      species === 'hairtail'
        ? '夜晚带鱼主要悬浮在中水层猎食！请往上调「搜层高度」把发光天亚停在中层水深。'
        : '黄鱼/黑鲷主要贴着海底 0.1~2 米觅食，请放线让钓组靠近海底后再轻挑逗钓。';
  } else if (species === 'croaker') {
    statusTitle = '✅ 完美贴底：串钩正处于黄鱼黄金觅食带';
    statusDetail =
      '水滴铅坠稳稳触底并收紧余线，串钩飘在海底 0.2~2.0m 之间，记得每几十秒轻挑敲底逗鱼！';
  } else if (species === 'hairtail') {
    statusTitle = '✅ 完美停留在带鱼中层攻击带（钢丝防咬就绪）';
    statusDetail =
      '发光天亚挂秋刀鱼片正悬在中层带鱼视野内；带鱼经常从下往上咬，见到竿尖突然变轻上浮也要立刻扬竿！';
  }

  return {
    rodButt,
    rodTip,
    waterEntry,
    swivelPos,
    sinkerPos,
    mainLinePoints,
    rigPoints,
    hooks,
    driftAngleDeg,
    horizontalDriftMeters,
    isTouchBottom,
    isSweptAway,
    snagRisk,
    wireMissingWarning,
    doughWashoutWarning,
    targetDepthBandMeters,
    statusCode,
    statusTitle,
    statusDetail,
    recommendedSinkerMin: Math.min(250, Math.max(2, recommendedSinkerMin)),
  };
}
