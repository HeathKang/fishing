import type { TargetSpeciesId } from './seaRigPhysics';

export type SonarScenario = 'croaker_channel' | 'rock_reef' | 'wreck_drop';
export type SonarFrequency = 200 | 83;

export interface SonarSeabedSample {
  depthMeters: number;
  /** 0.2 = soft mud/sand, 0.95 = hard reef/wreck */
  hardness: number;
  hasWeed: boolean;
}

export type SonarTargetKind = 'croaker' | 'hairtail' | 'baitball' | 'big_fish';

export interface SonarTarget {
  id: string;
  kind: SonarTargetKind;
  worldX: number;
  depthMeters: number;
  size: number;
}

export interface SonarEchoPoint {
  depthMeters: number;
  strength: number; // 0..1
  kind: SonarTargetKind | 'weed' | 'bottom';
}

export const SONAR_WORLD_SPAN = 40;
export const SONAR_MAX_DEPTH = 26;

export function wrapWorldX(x: number): number {
  const m = x % SONAR_WORLD_SPAN;
  return m < 0 ? m + SONAR_WORLD_SPAN : m;
}

export function shortestWrappedDx(a: number, b: number): number {
  let d = wrapWorldX(a) - wrapWorldX(b);
  if (d > SONAR_WORLD_SPAN / 2) d -= SONAR_WORLD_SPAN;
  if (d < -SONAR_WORLD_SPAN / 2) d += SONAR_WORLD_SPAN;
  return d;
}

export function sampleSeabed(worldX: number, scenario: SonarScenario): SonarSeabedSample {
  const x = wrapWorldX(worldX);

  if (scenario === 'croaker_channel') {
    const groove = Math.exp(-Math.pow((x - 21) / 4.2, 2)) * 4.2;
    const microRipple = Math.sin(x * 0.7) * 0.25;
    const rockPatch = Math.exp(-Math.pow((x - 32) / 1.8, 2));
    return {
      depthMeters: Number((15.8 + groove + microRipple - rockPatch * 1.1).toFixed(2)),
      hardness: Number(Math.min(0.95, 0.28 + rockPatch * 0.62).toFixed(2)),
      hasWeed: (x > 6 && x < 10) || (x > 30 && x < 34),
    };
  }

  if (scenario === 'rock_reef') {
    const ridge1 = Math.exp(-Math.pow((x - 14) / 2.8, 2)) * 5.8;
    const ridge2 = Math.exp(-Math.pow((x - 29) / 2.2, 2)) * 4.4;
    const jagged = Math.sin(x * 1.9) * 0.35;
    const reefStrength = Math.max(ridge1 / 5.8, ridge2 / 4.4);
    return {
      depthMeters: Number((19.2 - ridge1 - ridge2 + jagged).toFixed(2)),
      hardness: Number(Math.min(0.98, 0.42 + reefStrength * 0.56).toFixed(2)),
      hasWeed: x > 11 && x < 17,
    };
  }

  const onWreck = x > 16.5 && x < 23.5;
  const wreckBump = onWreck ? 4.4 * Math.sin(((x - 16.5) / 7) * Math.PI) : 0;
  return {
    depthMeters: Number((20.8 - wreckBump + Math.sin(x * 0.5) * 0.2).toFixed(2)),
    hardness: onWreck ? 0.98 : 0.26,
    hasWeed: x > 24 && x < 27,
  };
}

export function getSonarTargets(
  scenario: SonarScenario,
  time: number,
  showBaitBall: boolean,
  species: TargetSpeciesId = 'croaker'
): SonarTarget[] {
  const drift = Math.sin(time * 0.45) * 0.6;
  const targets: SonarTarget[] = [];

  if (species === 'hairtail') {
    // Mid-water ribbon predators hovering 7~13m below surface!
    [13.5, 16.2, 19.0, 21.8, 24.5].forEach((bx, idx) => {
      targets.push({
        id: `hairtail-${idx}`,
        kind: 'hairtail',
        worldX: wrapWorldX(bx + drift * (idx % 2 === 0 ? 1 : -0.7)),
        depthMeters: Number((8.2 + (idx % 3) * 1.9 + Math.sin(time + idx) * 0.3).toFixed(2)),
        size: 1.3,
      });
    });
  } else if (scenario === 'croaker_channel') {
    [17.5, 19.2, 20.6, 22.1, 23.8].forEach((bx, idx) => {
      const wx = wrapWorldX(bx + drift * (idx % 2 === 0 ? 1 : -0.6));
      const bed = sampleSeabed(wx, scenario).depthMeters;
      targets.push({
        id: `croaker-${idx}`,
        kind: 'croaker',
        worldX: wx,
        depthMeters: Number((bed - (0.7 + (idx % 3) * 0.45)).toFixed(2)),
        size: 1.0,
      });
    });
  } else if (scenario === 'rock_reef') {
    [10.8, 17.4, 26.2, 32.1].forEach((bx, idx) => {
      const wx = wrapWorldX(bx + drift * 0.5);
      const bed = sampleSeabed(wx, scenario).depthMeters;
      targets.push({
        id: `reef-fish-${idx}`,
        kind: idx === 1 ? 'big_fish' : 'croaker',
        worldX: wx,
        depthMeters: Number((bed - (1.0 + (idx % 2) * 0.6)).toFixed(2)),
        size: idx === 1 ? 1.4 : 1.0,
      });
    });
  } else {
    [15.2, 18.8, 21.4, 24.9].forEach((bx, idx) => {
      const wx = wrapWorldX(bx + drift * 0.4);
      const bed = sampleSeabed(wx, scenario).depthMeters;
      targets.push({
        id: `wreck-fish-${idx}`,
        kind: idx === 1 || idx === 2 ? 'big_fish' : 'croaker',
        worldX: wx,
        depthMeters: Number((bed - (1.2 + (idx % 2) * 0.9)).toFixed(2)),
        size: idx === 1 ? 1.5 : 1.0,
      });
    });
  }

  if (showBaitBall) {
    [
      [9.5, 6.2],
      [10.1, 6.8],
      [10.6, 6.0],
      [11.0, 7.1],
      [28.5, 7.6],
      [29.1, 8.1],
    ].forEach(([bx, d], idx) => {
      targets.push({
        id: `bait-${idx}`,
        kind: 'baitball',
        worldX: wrapWorldX(bx - time * 0.3),
        depthMeters: d + Math.sin(time * 1.4 + idx) * 0.15,
        size: 0.65,
      });
    });
  }

  return targets;
}

export function getBeamHalfAngleRad(freqKHz: SonarFrequency): number {
  return freqKHz === 200 ? (11 * Math.PI) / 180 : (27 * Math.PI) / 180;
}

export function sampleSonarColumn(params: {
  boatX: number;
  scenario: SonarScenario;
  freqKHz: SonarFrequency;
  sensitivity: number;
  showBaitBall: boolean;
  showWeeds: boolean;
  species?: TargetSpeciesId;
  time: number;
}): {
  seabed: SonarSeabedSample;
  echoes: SonarEchoPoint[];
} {
  const {
    boatX,
    scenario,
    freqKHz,
    sensitivity,
    showBaitBall,
    showWeeds,
    species = 'croaker',
    time,
  } = params;
  const seabed = sampleSeabed(boatX, scenario);
  const halfAngle = getBeamHalfAngleRad(freqKHz);
  const tanHalf = Math.tan(halfAngle);
  const echoes: SonarEchoPoint[] = [];

  echoes.push({
    depthMeters: seabed.depthMeters,
    strength: Math.min(1, seabed.hardness * (0.75 + sensitivity * 0.3)),
    kind: 'bottom',
  });

  if (showWeeds && seabed.hasWeed) {
    for (let h = 0.4; h <= 1.8; h += 0.35) {
      echoes.push({
        depthMeters: Math.max(1, seabed.depthMeters - h),
        strength: 0.32 + sensitivity * 0.2,
        kind: 'weed',
      });
    }
  }

  const targets = getSonarTargets(scenario, time, showBaitBall, species);
  for (const tgt of targets) {
    const dx = Math.abs(shortestWrappedDx(tgt.worldX, boatX));
    const coneRadiusAtDepth = tgt.depthMeters * tanHalf;
    if (dx <= coneRadiusAtDepth) {
      const slantRange = Math.sqrt(dx * dx + tgt.depthMeters * tgt.depthMeters);
      const centerFalloff = 1 - Math.pow(dx / Math.max(0.2, coneRadiusAtDepth), 1.6);
      const strength = Math.min(
        1,
        (0.35 + centerFalloff * 0.65) * sensitivity * (tgt.kind === 'baitball' ? 0.78 : 1.0)
      );
      if (slantRange < seabed.depthMeters + 0.4 && strength > 0.16) {
        echoes.push({
          depthMeters: Number(slantRange.toFixed(2)),
          strength,
          kind: tgt.kind,
        });
      }
    }
  }

  return { seabed, echoes };
}
