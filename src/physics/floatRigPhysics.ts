import type { Vec3 } from './seaRigPhysics';

export type TaiBiteMode = 'idle' | 'dun' | 'ding' | 'hei';

export interface FloatRigParams {
  /** Lead sheet weight in grams: 1.0 .. 3.5 */
  leadGrams: number;
  /** Distance from float tip to hook in cm: 120 .. 220 (pond depth = 200cm) */
  floatDepthCm: number;
  /** Dual bait total weight equivalent in grams */
  baitGrams: number;
  biteMode: TaiBiteMode;
  /** 0..1 animation progress during bite */
  biteProgress: number;
}

export type TaiRigState = 'floating' | 'sensitive' | 'balanced' | 'over_bottom';

export interface FloatRigResult {
  exposedMeshCount: number;
  floatCenterY: number;
  leadY: number;
  hook1Pos: Vec3;
  hook2Pos: Vec3;
  subline1Points: Vec3[];
  subline2Points: Vec3[];
  rigState: TaiRigState;
  stateLabel: string;
  stateExplain: string;
  buoyancyForce: number;
  gravityForce: number;
}

const POND_SURFACE_Y = 1.5;
const POND_BED_Y = -1.5;
const POND_DEPTH_CM = 200;

export function computeFloatRigPhysics(params: FloatRigParams): FloatRigResult {
  const { leadGrams, floatDepthCm, baitGrams, biteMode, biteProgress } = params;
  const clampedLead = Math.max(0.8, Math.min(3.8, leadGrams));
  const clampedDepth = Math.max(110, Math.min(230, floatDepthCm));
  const clampedBait = Math.max(0.1, Math.min(1.0, baitGrams));

  // Total float buoyancy supports roughly 2.8g at 0 exposed meshes
  const maxFloatCapacity = 3.05;
  const totalDownGrams = clampedLead + clampedBait;

  // How deep hooks want to hang below water surface if unhindered
  const cmToUnit = (POND_SURFACE_Y - POND_BED_Y) / POND_DEPTH_CM; // 3.0 / 200 = 0.015 per cm

  // Determine how much weight is supported by seabed (when hooks rest on bottom)
  const freeFloatOffset = (clampedLead + clampedBait - 1.75) * 0.28;
  const baseFloatY = POND_SURFACE_Y - 0.14 - Math.max(-0.22, Math.min(0.42, freeFloatOffset));

  const sublineLen1 = 0.42; // 28cm
  const sublineLen2 = 0.56; // 37cm

  // Ideal lead position from float depth setting
  const desiredSpanUnits = (clampedDepth - 55) * cmToUnit;
  const rawLeadY = baseFloatY - desiredSpanUnits;
  const rawHook1Y = rawLeadY - sublineLen1;
  const rawHook2Y = rawLeadY - sublineLen2;

  const hook1OnBottom = rawHook1Y <= POND_BED_Y + 0.05;
  const hook2OnBottom = rawHook2Y <= POND_BED_Y + 0.05;

  // When hooks rest on bottom, float rises slightly because seabed bears bait weight
  let bottomRelief = 0;
  if (hook2OnBottom) bottomRelief += clampedBait * 0.22;
  if (hook1OnBottom) bottomRelief += clampedBait * 0.22;

  // Bite delta on float
  let biteDeltaY = 0;
  if (biteMode === 'dun' && biteProgress > 0) {
    // Sharp short downward stab
    biteDeltaY = -Math.sin(Math.min(1, biteProgress) * Math.PI) * 0.26;
  } else if (biteMode === 'ding' && biteProgress > 0) {
    // Crucian carp lifts bait, reducing weight -> float rises!
    biteDeltaY = Math.sin(Math.min(1, biteProgress) * Math.PI) * 0.28;
  } else if (biteMode === 'hei' && biteProgress > 0) {
    // Big fish drags float completely underwater
    biteDeltaY = -Math.sin(Math.min(1, biteProgress) * Math.PI * 0.85) * 0.68;
  }

  const floatCenterY = Math.max(
    POND_BED_Y + 0.45,
    Math.min(POND_SURFACE_Y + 0.16, baseFloatY + bottomRelief + biteDeltaY)
  );

  // Float tail tip rises 0.55 above floatCenterY; water line is POND_SURFACE_Y
  const tipTopY = floatCenterY + 0.55;
  const tipLen = 0.52;
  const exposedRatio = Math.max(0, Math.min(1, (tipTopY - POND_SURFACE_Y) / tipLen));
  const exposedMeshCount = Math.round(exposedRatio * 9);

  const leadY = Math.max(POND_BED_Y + 0.18, floatCenterY - desiredSpanUnits);
  const h1Y = Math.max(POND_BED_Y + 0.05, leadY - sublineLen1);
  const h2Y = Math.max(POND_BED_Y + 0.05, leadY - sublineLen2);

  const slack1 = Math.max(0, POND_BED_Y + 0.05 - (leadY - sublineLen1));
  const slack2 = Math.max(0, POND_BED_Y + 0.05 - (leadY - sublineLen2));

  const hook1Pos: Vec3 = [-0.14 - slack1 * 0.55, h1Y, 0.05];
  const hook2Pos: Vec3 = [0.16 + slack2 * 0.65, h2Y, -0.05];

  const leadPos: Vec3 = [0, leadY, 0];
  const subline1Points: Vec3[] = [
    leadPos,
    [-0.1 - slack1 * 0.7, (leadY + h1Y) * 0.5 - slack1 * 0.12, 0.04],
    hook1Pos,
  ];
  const subline2Points: Vec3[] = [
    leadPos,
    [0.12 + slack2 * 0.8, (leadY + h2Y) * 0.5 - slack2 * 0.14, -0.04],
    hook2Pos,
  ];

  let rigState: TaiRigState = 'balanced';
  let stateLabel = '⚖️ 经典灵钓（下钩触底、上钩悬浮）';
  let stateExplain =
    '这是台钓最常用的“调四钓二”理想状态：下钩躺底稳住，上钩悬在半空，鱼轻吸一口浮漂就能利落顿口。';

  if (!hook1OnBottom && !hook2OnBottom) {
    rigState = 'floating';
    stateLabel = '🎈 双钩离底（钓浮状态）';
    stateExplain =
      '两颗饵料都悬在半水中，适合钓中上层翘嘴/白条；想钓鲫鱼鲤鱼等底层鱼，需要把浮漂往上推让下钩触底。';
  } else if (slack1 > 0.12 && slack2 > 0.22) {
    rigState = 'over_bottom';
    stateLabel = '⚓ 双钩躺底（偏钝 · 抗水流防小鱼）';
    stateExplain =
      '铅坠太重或浮漂推太高，两条子线都弯躺在泥底。小鱼啄饵不容易晃漂，适合大鱼或有微流时守大口。';
  } else if (hook2OnBottom && !hook1OnBottom) {
    rigState = 'sensitive';
    stateLabel = '🎯 一钩轻触底、一钩悬浮（标准灵钓）';
    stateExplain =
      '灵敏度极高！下钩轻触水底、上钩悬停诱鱼，轻口鲫鱼吸食时会立刻出现干脆的“顿口”或“顶漂”。';
  }

  return {
    exposedMeshCount,
    floatCenterY,
    leadY,
    hook1Pos,
    hook2Pos,
    subline1Points,
    subline2Points,
    rigState,
    stateLabel,
    stateExplain,
    buoyancyForce: Number(Math.min(maxFloatCapacity, maxFloatCapacity * (1 - exposedRatio * 0.35)).toFixed(2)),
    gravityForce: Number(totalDownGrams.toFixed(2)),
  };
}
