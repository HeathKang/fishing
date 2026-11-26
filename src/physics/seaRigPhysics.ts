export type SeaFishingMode = 'boat' | 'shore';
export type SeaTerrainType = 'sand' | 'rock';
export type SeaBiteState = 'idle' | 'nibble' | 'hooked';

export interface SeaRigParams {
  mode: SeaFishingMode;
  /** 1 (calm slack tide) to 10 (strong spring tide) */
  currentSpeed: number;
  /** Sinker weight in grams: 20g .. 250g */
  sinkerGrams: number;
  /** Water depth in meters: 5m .. 30m */
  waterDepthMeters: number;
  /** Seabed terrain */
  terrain: SeaTerrainType;
  /**
   * -10..0 = too much slack line resting on bottom
   * 0..3 = tight contact on bottom (ideal)
   * 4..20 = lifted height in 0.1m steps above bottom
   */
  lineControl: number;
  /** Transient knock/jig lift in 0..1 */
  knockPhase: number;
  /** Yellow croaker bite animation state */
  biteState: SeaBiteState;
  /** Elapsed time in seconds for subtle current sway */
  time: number;
}

export type Vec3 = [number, number, number];

export interface HookNodeResult {
  index: number;
  anchor: Vec3;
  baitPos: Vec3;
  heightAboveBottomMeters: number;
  inCroakerZone: boolean;
}

export type SeaRigStatusCode =
  | 'ideal_bottom'
  | 'searching_mid'
  | 'swept_away'
  | 'slack_snag_risk';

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
  statusCode: SeaRigStatusCode;
  statusTitle: string;
  statusDetail: string;
  recommendedSinkerMin: number;
}

export const TANK_HALF_W = 2.6;
export const WATER_SURFACE_Y = 1.6;
export const SEABED_Y = -1.6;
export const TANK_WATER_HEIGHT = WATER_SURFACE_Y - SEABED_Y; // 3.2 units

/**
 * Computes underwater geometry, current drift, bottom contact, and yellow croaker strike-zone placement.
 */
export function computeSeaRigPhysics(params: SeaRigParams): SeaRigResult {
  const {
    mode,
    currentSpeed,
    sinkerGrams,
    waterDepthMeters,
    terrain,
    lineControl,
    knockPhase,
    biteState,
    time,
  } = params;

  const clampedCurrent = Math.max(1, Math.min(10, currentSpeed));
  const clampedSinker = Math.max(20, Math.min(250, sinkerGrams));
  const clampedDepth = Math.max(4, Math.min(35, waterDepthMeters));

  // Depth + strong tide requires heavier sinker to stay vertical / anchored
  const depthFactor = 0.7 + (clampedDepth / 25) * 0.6;
  const recommendedSinkerMin = Math.round((clampedCurrent * 15 * depthFactor) / 10) * 10;

  // Ratio of lateral flow drag vs vertical sinker weight
  const rawDragRatio = (clampedCurrent * 16.5 * depthFactor) / clampedSinker;
  const driftRatio = Math.min(1.5, rawDragRatio);
  const isSweptAway = rawDragRatio > 1.05;

  // Rod placement differs between Boat (vertical right over rail) and Shore (angled cast from left bank)
  const rodButt: Vec3 = mode === 'boat' ? [-1.55, 2.55, 0] : [-2.45, 2.15, 0];
  const baseRodTipX = mode === 'boat' ? -0.35 : -1.25;
  const baseRodTipY = mode === 'boat' ? 2.55 : 2.65;

  // Rod tip motion during bite or knock jigging
  const knockLiftY = Math.sin(knockPhase * Math.PI) * 0.36;
  let biteTremorY = 0;
  let biteBendY = 0;
  if (biteState === 'nibble') {
    biteTremorY = Math.sin(time * 28) * 0.045;
  } else if (biteState === 'hooked') {
    biteBendY = -0.34 - Math.sin(time * 10) * 0.05;
  }

  const rodTip: Vec3 = [
    baseRodTipX,
    baseRodTipY + knockLiftY * 0.65 + biteTremorY + biteBendY,
    0,
  ];

  // Where line enters water surface
  const waterEntryX = mode === 'boat' ? -0.35 + driftRatio * 0.14 : -0.45;
  const waterEntry: Vec3 = [waterEntryX, WATER_SURFACE_Y, 0];

  // Calculate sinker vertical placement
  const liftMeters = Math.max(0, lineControl) * 0.1; // 0..2.0m
  const knockMeters = Math.sin(knockPhase * Math.PI) * 0.85;
  const effectiveLiftUnits =
    ((liftMeters + knockMeters) / Math.max(6, clampedDepth * 0.35)) * 1.4;

  // If swept away, sinker lifts off the seabed and swings downstream
  const sweptLiftUnits = isSweptAway
    ? Math.min(1.65, (rawDragRatio - 1.05) * 1.45)
    : 0;

  const sinkerY = Math.min(
    WATER_SURFACE_Y - 0.55,
    SEABED_Y + 0.12 + effectiveLiftUnits + sweptLiftUnits
  );
  const isTouchBottom = !isSweptAway && liftMeters <= 0.12 && knockPhase < 0.1;

  // Horizontal drift downstream (to +X)
  const baseDropX = mode === 'boat' ? -0.35 : 0.45;
  const driftSpread = mode === 'boat' ? 1.25 : 0.9;
  const sinkerX = Math.min(
    TANK_HALF_W - 0.45,
    baseDropX + driftRatio * driftSpread
  );
  const sinkerPos: Vec3 = [sinkerX, sinkerY, 0];

  // Swivel above the 3-hook string rig
  const rigVerticalSpan = Math.min(1.55, Math.max(1.05, TANK_WATER_HEIGHT * 0.42));
  const swivelY = Math.min(WATER_SURFACE_Y - 0.15, sinkerY + rigVerticalSpan);
  const swivelX =
    waterEntryX + (sinkerX - waterEntryX) * (mode === 'boat' ? 0.64 : 0.7);
  const swivelPos: Vec3 = [swivelX, swivelY, 0];

  // Build smooth main line curve (rodTip -> waterEntry -> swivel)
  const midUnderwaterX =
    (waterEntryX + swivelX) * 0.5 + driftRatio * 0.16;
  const midUnderwaterY = (WATER_SURFACE_Y + swivelY) * 0.5;
  const mainLinePoints: Vec3[] = [
    rodTip,
    waterEntry,
    [midUnderwaterX, midUnderwaterY, 0],
    swivelPos,
  ];

  // Slack line resting near seabed if user let out too much line (lineControl < -2)
  const extraSlack = !isSweptAway && lineControl < -2 ? Math.abs(lineControl + 2) / 8 : 0;
  const rigMidX = (swivelX + sinkerX) * 0.5 + extraSlack * 0.35 + driftRatio * 0.08;
  const rigMidY = Math.max(SEABED_Y + 0.08, (swivelY + sinkerY) * 0.5 - extraSlack * 0.18);
  const rigPoints: Vec3[] = [
    swivelPos,
    [rigMidX, rigMidY, extraSlack * 0.12],
    sinkerPos,
  ];

  // 3 String Hooks distributed from bottom to top along rig
  const hookFractions = [0.16, 0.44, 0.72]; // relative from sinker upward to swivel
  const metersPerUnit = Math.max(3.5, clampedDepth * 0.35) / TANK_WATER_HEIGHT;

  const hooks: HookNodeResult[] = hookFractions.map((frac, idx) => {
    const ax = sinkerX + (swivelX - sinkerX) * frac;
    const ay = sinkerY + (swivelY - sinkerY) * frac;
    const flutter = Math.sin(time * (2.2 + clampedCurrent * 0.35) + idx * 1.4) * 0.04;
    const branchLen = 0.28 + clampedCurrent * 0.022;
    const baitX = ax + branchLen;
    const baitY = Math.max(SEABED_Y + 0.06, ay - 0.04 + flutter);
    const baitZ = idx === 1 ? 0.09 : idx === 2 ? -0.08 : 0.03;
    const heightAboveBottomMeters = Number(
      Math.max(0, (baitY - SEABED_Y) * metersPerUnit).toFixed(2)
    );
    return {
      index: idx + 1,
      anchor: [ax, ay, 0],
      baitPos: [baitX, baitY, baitZ],
      heightAboveBottomMeters,
      // Yellow croaker feed mainly within 0.1m ~ 2.0m above bottom
      inCroakerZone:
        heightAboveBottomMeters >= 0.08 && heightAboveBottomMeters <= 2.1,
    };
  });

  // Approximate angle from vertical (boat) or intended cast line
  const dx = sinkerX - waterEntryX;
  const dy = Math.max(0.2, WATER_SURFACE_Y - sinkerY);
  const driftAngleDeg = Math.round((Math.atan2(Math.abs(dx), dy) * 180) / Math.PI);
  const horizontalDriftMeters = Number(
    (Math.tan((driftAngleDeg * Math.PI) / 180) * clampedDepth * 0.45).toFixed(1)
  );

  // Snag risk & diagnostic status
  let snagRisk: 'low' | 'medium' | 'high' = 'low';
  if (terrain === 'rock') {
    if (extraSlack > 0.25 || (isTouchBottom && driftRatio > 0.65)) {
      snagRisk = 'high';
    } else if (isTouchBottom || liftMeters < 0.4) {
      snagRisk = 'medium';
    }
  } else if (extraSlack > 0.5) {
    snagRisk = 'medium';
  }

  let statusCode: SeaRigStatusCode = 'ideal_bottom';
  let statusTitle = '✅ 完美贴底：串钩正处于黄鱼黄金觅食带';
  let statusDetail =
    '水滴铅坠稳稳触底并收紧了余线，3枚串钩正好漂在海底 0.3~1.8 米范围内，既能敏锐传递咬钩颤抖，又不易缠线。';

  if (isSweptAway) {
    statusCode = 'swept_away';
    statusTitle = '⚠️ 铅坠太轻，被海流吹飘离底了！';
    statusDetail = `当前水流配 ${clampedDepth}m 水深，${clampedSinker}g 铅坠顶不住横向推力，饵钩已被冲高偏离贴底黄鱼区。建议加重到 ${Math.min(250, recommendedSinkerMin)}g 以上！`;
  } else if (snagRisk === 'high') {
    statusCode = 'slack_snag_risk';
    statusTitle = '🪨 礁石底挂底高危：余线太多或铅坠被拖进石缝';
    statusDetail =
      '暗礁乱石最容易卡住松弛躺在底下的线组或铅坠。铅坠刚触底就立刻摇轮收紧余线，或轻微上提 0.2~0.3 米避开石缝！';
  } else if (liftMeters > 0.35) {
    statusCode = 'searching_mid';
    statusTitle = `↕️ 正在搜索中下层（离底约 ${liftMeters.toFixed(1)} 米）`;
    statusDetail =
      '如果贴底久等无口，缓缓提竿半米到一米搜寻悬浮鱼群，然后再缓缓放回敲底，往往能在放下瞬间诱发黄鱼抢食。';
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
    statusCode,
    statusTitle,
    statusDetail,
    recommendedSinkerMin: Math.min(250, Math.max(30, recommendedSinkerMin)),
  };
}
