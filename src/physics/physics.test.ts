import { describe, it, expect } from 'vitest';
import { computeSeaRigPhysics } from './seaRigPhysics';
import { computeFloatRigPhysics } from './floatRigPhysics';
import { KNOT_METADATA, sampleGuidePoint, sampleKnotCurves, type KnotId } from './knotCurves';
import {
  getBeamHalfAngleRad,
  getSonarTargets,
  sampleSeabed,
  sampleSonarColumn,
} from './sonarPhysics';

describe('seaRigPhysics (orthogonal workbench)', () => {
  it('detects swept-away rig when current is strong and sinker is too light', () => {
    const res = computeSeaRigPhysics({
      mode: 'boat',
      rigType: 'string_rig',
      species: 'croaker',
      baitId: 'sandworm',
      currentSpeed: 9,
      sinkerGrams: 40,
      waterDepthMeters: 22,
      terrain: 'sand',
      lineControl: 0,
      biteState: 'idle',
      time: 0,
    });

    expect(res.isSweptAway).toBe(true);
    expect(res.isTouchBottom).toBe(false);
    expect(res.statusCode).toBe('swept_away');
    expect(res.recommendedSinkerMin).toBeGreaterThanOrEqual(120);
    expect(res.horizontalDriftMeters).toBeGreaterThan(3);
  });

  it('reaches ideal bottom zone for yellow croaker with matching sinker', () => {
    const res = computeSeaRigPhysics({
      mode: 'boat',
      rigType: 'string_rig',
      species: 'croaker',
      baitId: 'shrimp',
      currentSpeed: 4,
      sinkerGrams: 120,
      waterDepthMeters: 18,
      terrain: 'sand',
      lineControl: 1,
      biteState: 'idle',
      time: 0,
    });

    expect(res.isSweptAway).toBe(false);
    expect(res.isTouchBottom).toBe(true);
    expect(res.statusCode).toBe('ideal_zone');
    expect(res.hooks).toHaveLength(3);
    expect(res.hooks.some((h) => h.inTargetZone)).toBe(true);
  });

  it('flags wire-leader warning when targeting hairtail without tenya wire rig', () => {
    const res = computeSeaRigPhysics({
      mode: 'boat',
      rigType: 'string_rig',
      species: 'hairtail',
      baitId: 'saury_squid',
      currentSpeed: 4,
      sinkerGrams: 120,
      waterDepthMeters: 22,
      terrain: 'sand',
      lineControl: 80,
      biteState: 'idle',
      time: 0,
    });

    expect(res.wireMissingWarning).toBe(true);
    expect(res.statusCode).toBe('wire_warning');
  });

  it('flags dough washout warning in flowing sea current', () => {
    const res = computeSeaRigPhysics({
      mode: 'boat',
      rigType: 'string_rig',
      species: 'croaker',
      baitId: 'dough',
      currentSpeed: 4,
      sinkerGrams: 100,
      waterDepthMeters: 18,
      terrain: 'sand',
      lineControl: 0,
      biteState: 'idle',
      time: 0,
    });

    expect(res.doughWashoutWarning).toBe(true);
    expect(res.statusCode).toBe('dough_washout');
  });

  it('flags high snag risk on rocky terrain with excess slack line', () => {
    const res = computeSeaRigPhysics({
      mode: 'shore',
      rigType: 'shore_boom',
      species: 'bream',
      baitId: 'sandworm',
      currentSpeed: 3,
      sinkerGrams: 80,
      waterDepthMeters: 10,
      terrain: 'rock',
      lineControl: -8,
      biteState: 'idle',
      time: 0,
    });

    expect(res.snagRisk).toBe('high');
    expect(res.statusCode).toBe('slack_snag_risk');
  });
});

describe('floatRigPhysics', () => {
  it('increases exposed float meshes when lead weight decreases', () => {
    const heavy = computeFloatRigPhysics({
      leadGrams: 2.8,
      floatDepthCm: 170,
      baitGrams: 0.4,
      biteMode: 'idle',
      biteProgress: 0,
    });
    const light = computeFloatRigPhysics({
      leadGrams: 1.3,
      floatDepthCm: 170,
      baitGrams: 0.4,
      biteMode: 'idle',
      biteProgress: 0,
    });

    expect(light.exposedMeshCount).toBeGreaterThan(heavy.exposedMeshCount);
  });

  it('transitions from floating to over_bottom as float depth increases', () => {
    const shallow = computeFloatRigPhysics({
      leadGrams: 2.0,
      floatDepthCm: 120,
      baitGrams: 0.4,
      biteMode: 'idle',
      biteProgress: 0,
    });
    const deep = computeFloatRigPhysics({
      leadGrams: 2.3,
      floatDepthCm: 225,
      baitGrams: 0.4,
      biteMode: 'idle',
      biteProgress: 0,
    });

    expect(shallow.rigState).toBe('floating');
    expect(deep.rigState).toBe('over_bottom');
  });
});

describe('knotCurves', () => {
  const knotIds = Object.keys(KNOT_METADATA) as KnotId[];

  it.each(knotIds)('produces valid finite 3D curves and guidePath for %s', (knotId) => {
    for (const p of [0, 0.25, 0.5, 0.75, 1]) {
      const out = sampleKnotCurves(knotId, p);
      expect(out.primaryCurve.length).toBeGreaterThan(5);
      expect(out.guidePath.length).toBeGreaterThanOrEqual(2);
      const sample = sampleGuidePoint(out.guidePath, 0.5);
      expect(Number.isFinite(sample.pos[0])).toBe(true);
      for (const [x, y, z] of out.primaryCurve) {
        expect(Number.isFinite(x)).toBe(true);
        expect(Number.isFinite(y)).toBe(true);
        expect(Number.isFinite(z)).toBe(true);
      }
      if (out.secondaryCurve) {
        expect(out.secondaryCurve.length).toBeGreaterThan(4);
      }
    }
  });
});

describe('sonarPhysics', () => {
  it('models wider acoustic cone at 83kHz than 200kHz', () => {
    expect(getBeamHalfAngleRad(83)).toBeGreaterThan(getBeamHalfAngleRad(200));
  });

  it('distinguishes soft mud seabed from hard rock/wreck returns', () => {
    const channelMud = sampleSeabed(20, 'croaker_channel');
    const wreck = sampleSeabed(20, 'wreck_drop');
    expect(wreck.hardness).toBeGreaterThan(channelMud.hardness);
  });

  it('places hairtail targets in mid-water and croaker targets near bottom', () => {
    const hairtails = getSonarTargets('croaker_channel', 0, false, 'hairtail');
    const croakers = getSonarTargets('croaker_channel', 0, false, 'croaker');
    expect(hairtails[0].kind).toBe('hairtail');
    expect(hairtails[0].depthMeters).toBeLessThan(14);
    expect(croakers[0].depthMeters).toBeGreaterThan(15);
  });

  it('produces slant-range fish arch geometry as boat passes over croaker channel', () => {
    const overChannel = sampleSonarColumn({
      boatX: 20.6,
      scenario: 'croaker_channel',
      freqKHz: 83,
      sensitivity: 0.85,
      showBaitBall: true,
      showWeeds: true,
      species: 'croaker',
      time: 0,
    });
    expect(overChannel.echoes.some((e) => e.kind === 'croaker')).toBe(true);
    expect(overChannel.echoes.some((e) => e.kind === 'bottom')).toBe(true);
  });
});
