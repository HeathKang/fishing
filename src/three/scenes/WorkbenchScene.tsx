import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import {
  SEABED_Y,
  TANK_HALF_W,
  TANK_WATER_HEIGHT,
  WATER_SURFACE_Y,
  computeSeaRigPhysics,
  getSpeciesBandMeters,
} from '../../physics/seaRigPhysics';
import { computeFloatRigPhysics } from '../../physics/floatRigPhysics';
import { useAppStore } from '../../store/useAppStore';
import { WaterBox } from '../parts/WaterBox';
import { FishSchool } from '../parts/FishSchool';
import {
  AboFloatMesh,
  AntiTangleBoomMesh,
  BoatHullMesh,
  BobberMesh,
  FlexRodChain,
  HookMesh,
  SubFloatMesh,
  SwivelSnapMesh,
  TeardropSinkerMesh,
  TenyaHookMesh,
} from '../parts/SeaRigParts';
import { DynamicTubeLine } from '../parts/DynamicTubeLine';
import { LabelPin } from '../parts/LabelPin';

function remapPondY(pondY: number): number {
  const frac = (pondY - -1.5) / 3.0;
  return SEABED_Y + frac * TANK_WATER_HEIGHT;
}

function TaiStillwaterWorkbench() {
  const taiLeadGrams = useAppStore((s) => s.taiLeadGrams);
  const taiFloatDepthCm = useAppStore((s) => s.taiFloatDepthCm);
  const taiBiteMode = useAppStore((s) => s.taiBiteMode);
  const taiBiteNonce = useAppStore((s) => s.taiBiteNonce);
  const [biteProgress, setBiteProgress] = useState(0);

  useEffect(() => {
    if (taiBiteNonce === 0 || taiBiteMode === 'idle') {
      setBiteProgress(0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = () => {
      const p = Math.min(1, (performance.now() - start) / 1450);
      setBiteProgress(p);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [taiBiteMode, taiBiteNonce]);

  const res = useMemo(
    () =>
      computeFloatRigPhysics({
        leadGrams: taiLeadGrams,
        floatDepthCm: taiFloatDepthCm,
        baitGrams: 0.35,
        biteMode: taiBiteMode,
        biteProgress,
      }),
    [taiLeadGrams, taiFloatDepthCm, taiBiteMode, biteProgress]
  );

  const floatY = remapPondY(res.floatCenterY);
  const leadY = remapPondY(res.leadY);
  const h1: [number, number, number] = [res.hook1Pos[0] + 0.04, remapPondY(res.hook1Pos[1]), 0];
  const h2: [number, number, number] = [res.hook2Pos[0] + 0.04, remapPondY(res.hook2Pos[1]), 0];
  const anchorX = 0.04;
  const rodTip: [number, number, number] = [-0.08, WATER_SURFACE_Y + 0.62, 0];

  return (
    <group>
      <WaterBox
        currentSpeed={0}
        terrain="sand"
        waterPreset="tai"
        timeOfDay="day"
        lineEntryX={anchorX}
      />

      <FlexRodChain
        origin={[-2.52, WATER_SURFACE_Y + 0.85, 0]}
        baseAngle={-0.06}
        length={2.48}
        bend={0.14}
        biteState={taiBiteMode === 'idle' ? 'idle' : 'nibble'}
        variant="tai"
      />

      <DynamicTubeLine
        points={[
          rodTip,
          [anchorX, floatY + 0.14, 0],
          [anchorX, leadY, 0],
        ]}
        radius={0.01}
        color="#24304a"
      />

      <BobberMesh position={[anchorX, floatY, 0]} scale={0.95} />

      <mesh position={[anchorX, leadY, 0]} castShadow>
        <cylinderGeometry args={[0.026, 0.026, 0.1, 12]} />
        <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.35} />
      </mesh>

      <DynamicTubeLine points={[[anchorX, leadY - 0.05, 0], h1]} radius={0.008} color="#149895" />
      <DynamicTubeLine points={[[anchorX, leadY - 0.05, 0], h2]} radius={0.008} color="#149895" />
      <HookMesh position={[h1[0], h1[1] - 0.1, 0]} scale={0.38} />
      <HookMesh position={[h2[0], h2[1] - 0.1, 0]} scale={0.38} />
      <mesh position={[h1[0] + 0.04, h1[1] - 0.08, 0]}>
        <sphereGeometry args={[0.042, 12, 10]} />
        <meshStandardMaterial color="#e6c47e" roughness={0.9} />
      </mesh>
      <mesh position={[h2[0] + 0.04, h2[1] - 0.08, 0]}>
        <sphereGeometry args={[0.042, 12, 10]} />
        <meshStandardMaterial color="#e6c47e" roughness={0.9} />
      </mesh>

      <FishSchool
        species="tai"
        waterDepthMeters={2}
        hookWorldPos={h2}
        seaBiteState={taiBiteMode === 'hei' ? 'hooked' : taiBiteMode === 'idle' ? 'idle' : 'nibble'}
      />

      <LabelPin position={[anchorX + 0.36, WATER_SURFACE_Y + 0.25, 0]} text={`立漂露 ${res.exposedMeshCount} 目`} tone="amber" />
      <LabelPin position={[anchorX + 0.42, leadY, 0]} text={`${taiLeadGrams.toFixed(1)}g 铅皮 · ${res.stateLabel}`} tone="teal" />
    </group>
  );
}

export function WorkbenchScene() {
  const activeSpecies = useAppStore((s) => s.activeSpecies);
  const seaMode = useAppStore((s) => s.seaMode);
  const rigType = useAppStore((s) => s.rigType);
  const baitChoice = useAppStore((s) => s.baitChoice);
  const currentSpeed = useAppStore((s) => s.currentSpeed);
  const sinkerGrams = useAppStore((s) => s.sinkerGrams);
  const waterDepthMeters = useAppStore((s) => s.waterDepthMeters);
  const terrain = useAppStore((s) => s.terrain);
  const lineControl = useAppStore((s) => s.lineControl);
  const timeOfDay = useAppStore((s) => s.timeOfDay);
  const seaBiteState = useAppStore((s) => s.seaBiteState);
  const knockNonce = useAppStore((s) => s.knockNonce);
  const sonarOverlay = useAppStore((s) => s.sonarOverlay);
  const sonarFreqKHz = useAppStore((s) => s.sonarFreqKHz);

  const boatGrpRef = useRef<THREE.Group>(null);
  const rigBounceRef = useRef<THREE.Group>(null);
  const ping1Ref = useRef<THREE.Mesh>(null);
  const ping2Ref = useRef<THREE.Mesh>(null);
  const knockStartRef = useRef(-10);

  useEffect(() => {
    if (knockNonce > 0) {
      knockStartRef.current = performance.now();
    }
  }, [knockNonce]);

  const physics = useMemo(
    () =>
      computeSeaRigPhysics({
        mode: seaMode,
        rigType,
        species: activeSpecies,
        baitId: baitChoice,
        currentSpeed,
        sinkerGrams,
        waterDepthMeters,
        terrain,
        lineControl,
        biteState: seaBiteState,
        time: 0,
      }),
    [
      seaMode,
      rigType,
      activeSpecies,
      baitChoice,
      currentSpeed,
      sinkerGrams,
      waterDepthMeters,
      terrain,
      lineControl,
      seaBiteState,
    ]
  );

  const [bandBotM, bandTopM] = getSpeciesBandMeters(activeSpecies, waterDepthMeters);
  const bandBotY = SEABED_Y + (bandBotM / Math.max(2, waterDepthMeters)) * TANK_WATER_HEIGHT;
  const bandTopY = SEABED_Y + (bandTopM / Math.max(2, waterDepthMeters)) * TANK_WATER_HEIGHT;

  const sonarConeBottomR = sonarFreqKHz === 200 ? 0.54 : 1.12;
  const transducerOriginY = WATER_SURFACE_Y - 0.1;
  const sonarHeight = transducerOriginY - (SEABED_Y + 0.04);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (boatGrpRef.current && seaMode === 'boat') {
      boatGrpRef.current.position.y = WATER_SURFACE_Y + 0.15 + Math.sin(t * 1.45) * 0.028;
      boatGrpRef.current.rotation.z = Math.sin(t * 1.15) * 0.025;
    }

    if (rigBounceRef.current) {
      const elapsedMs = performance.now() - knockStartRef.current;
      if (elapsedMs >= 0 && elapsedMs < 950) {
        const p = elapsedMs / 950;
        const lift = Math.sin(p * Math.PI) * 0.28 * (1 - p * 0.4);
        rigBounceRef.current.position.y = lift;
      } else {
        rigBounceRef.current.position.y = 0;
      }
    }

    if (sonarOverlay) {
      const animateRing = (mesh: THREE.Mesh | null, offset: number) => {
        if (!mesh) return;
        const p = (t * 0.65 + offset) % 1;
        mesh.position.y = transducerOriginY - p * sonarHeight;
        const r = Math.max(0.06, p * sonarConeBottomR);
        mesh.scale.set(r, r, 1);
      };
      animateRing(ping1Ref.current, 0);
      animateRing(ping2Ref.current, 0.5);
    }
  });

  if (rigType === 'tai_float') {
    return <TaiStillwaterWorkbench />;
  }

  const rodOrigin: [number, number, number] =
    seaMode === 'boat'
      ? [-1.52, WATER_SURFACE_Y + 0.42, 0.12]
      : [-2.42, WATER_SURFACE_Y + 0.56, 0.1];

  const isHairtailWire = rigType === 'tenya_wire';
  const lineEntryX = physics.waterEntry[0];
  const heroHookPos = physics.hooks[0]?.baitPos ?? physics.sinkerPos;
  const rodBend = Math.min(
    0.58,
    0.12 + (currentSpeed / 10) * 0.16 + (sinkerGrams / 250) * 0.12 + (physics.isTouchBottom ? -0.04 : 0.04)
  );
  const rigAnchor = physics.rigPoints[0] ?? physics.swivelPos;
  const offBottomM = Math.max(0, physics.hooks[0]?.heightAboveBottomMeters ?? 0);

  return (
    <group>
      <WaterBox
        currentSpeed={currentSpeed}
        terrain={terrain}
        waterPreset="sea"
        timeOfDay={timeOfDay}
        lineEntryX={lineEntryX}
      />

      {seaMode === 'boat' ? (
        <group ref={boatGrpRef} position={[-0.75, WATER_SURFACE_Y + 0.15, 0]}>
          <BoatHullMesh nightMode={timeOfDay === 'night'} />
        </group>
      ) : (
        <group position={[-2.25, WATER_SURFACE_Y + 0.22, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.42, 2.3]} />
            <meshStandardMaterial color="#8f897d" roughness={0.92} />
          </mesh>
          <mesh position={[0.04, 0.23, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.98, 0.08, 2.38]} />
            <meshStandardMaterial color="#b9b09f" roughness={0.85} />
          </mesh>
          <mesh position={[0.25, -0.58, 0.45]} castShadow>
            <dodecahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#646d7a" roughness={0.92} flatShading />
          </mesh>
        </group>
      )}

      {/* Target Species Layer Bracket on tank wall */}
      <group position={[TANK_HALF_W - 0.12, 0, TANK_HALF_W * 0.46]}>
        <Line
          points={[
            [0, bandTopY, 0],
            [0.08, bandTopY, 0],
            [0.08, bandBotY, 0],
            [0, bandBotY, 0],
          ]}
          color="#149895"
          lineWidth={2}
        />
      </group>

      <FlexRodChain
        origin={rodOrigin}
        baseAngle={seaMode === 'boat' ? 0.34 : 0.44}
        length={seaMode === 'boat' ? 1.25 : 1.5}
        bend={rodBend}
        biteState={seaBiteState}
        variant={seaMode}
      />

      <group ref={rigBounceRef}>
        <DynamicTubeLine points={physics.mainLinePoints} radius={0.011} color="#149895" />

        {rigType === 'iso_abo' && (
          <>
            <AboFloatMesh position={[physics.waterEntry[0], WATER_SURFACE_Y + 0.02, 0]} scale={0.88} />
            <SubFloatMesh position={physics.swivelPos} scale={0.8} />
          </>
        )}

        <SwivelSnapMesh position={physics.swivelPos} scale={0.75} />

        {/* Rig Leader / Backbone */}
        <DynamicTubeLine
          points={physics.rigPoints}
          radius={isHairtailWire ? 0.014 : 0.01}
          color={isHairtailWire ? '#e2e8f0' : '#60a5fa'}
          opacity={isHairtailWire ? 0.95 : 0.78}
        />
        {isHairtailWire && (
          <mesh
            position={[
              (physics.swivelPos[0] + rigAnchor[0]) * 0.5,
              Math.min(WATER_SURFACE_Y - 0.18, (physics.swivelPos[1] + physics.sinkerPos[1]) * 0.5 + 0.15),
              0,
            ]}
          >
            <cylinderGeometry args={[0.022, 0.022, 0.14, 10]} />
            <meshStandardMaterial color="#a3e635" emissive="#84cc16" emissiveIntensity={0.65} />
          </mesh>
        )}

        {rigType === 'string_rig' && (
          <>
            {physics.hooks.map((h) => (
              <group key={h.index}>
                <DynamicTubeLine points={[h.anchor, h.baitPos]} radius={0.007} color="#0ea5e9" />
                <HookMesh position={[h.baitPos[0], h.baitPos[1] - 0.07, h.baitPos[2]]} scale={0.38} />
                <mesh position={[h.baitPos[0] + 0.03, h.baitPos[1] - 0.05, h.baitPos[2]]}>
                  <sphereGeometry args={[0.028, 10, 8]} />
                  <meshStandardMaterial
                    color={
                      baitChoice === 'sandworm'
                        ? '#b85b43'
                        : baitChoice === 'shrimp'
                        ? '#fbd1ba'
                        : baitChoice === 'saury_squid'
                        ? '#dce7f2'
                        : '#e6c47e'
                    }
                  />
                </mesh>
              </group>
            ))}
            <TeardropSinkerMesh position={physics.sinkerPos} grams={sinkerGrams} />
          </>
        )}

        {rigType === 'tenya_wire' && (
          <TenyaHookMesh position={heroHookPos} scale={0.74} />
        )}

        {rigType === 'shore_boom' && (
          <>
            <AntiTangleBoomMesh position={physics.swivelPos} scale={0.92} />
            {physics.hooks.map((h) => (
              <group key={h.index}>
                <DynamicTubeLine points={[h.anchor, h.baitPos]} radius={0.008} color="#60a5fa" />
                <HookMesh position={[h.baitPos[0], h.baitPos[1] - 0.07, h.baitPos[2]]} scale={0.42} />
              </group>
            ))}
            <TeardropSinkerMesh position={physics.sinkerPos} grams={sinkerGrams} />
          </>
        )}

        {rigType === 'iso_abo' && (
          <>
            {physics.hooks.map((h) => (
              <group key={h.index}>
                <DynamicTubeLine points={[h.anchor, h.baitPos]} radius={0.008} color="#60a5fa" />
                <HookMesh position={[h.baitPos[0], h.baitPos[1] - 0.07, h.baitPos[2]]} scale={0.4} />
              </group>
            ))}
          </>
        )}
      </group>

      <FishSchool
        species={activeSpecies}
        waterDepthMeters={waterDepthMeters}
        hookWorldPos={heroHookPos}
        seaBiteState={seaBiteState}
      />

      {sonarOverlay && (
        <group>
          <mesh position={[-0.32, SEABED_Y + 0.04 + sonarHeight * 0.5, 0]}>
            <cylinderGeometry args={[0.04, sonarConeBottomR, sonarHeight, 28, 1, true]} />
            <meshBasicMaterial
              color={sonarFreqKHz === 200 ? '#22d3ee' : '#38bdf8'}
              transparent
              opacity={0.13}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={ping1Ref} position={[-0.32, transducerOriginY - 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.92, 1.0, 32]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh ref={ping2Ref} position={[-0.32, transducerOriginY - 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.92, 1.0, 32]} />
            <meshBasicMaterial color="#2dd4bf" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <LabelPin
            position={[-0.32, WATER_SURFACE_Y - 0.28, 0.25]}
            text={`声呐锥 ${sonarFreqKHz}kHz (${sonarFreqKHz === 200 ? '窄角高精' : '广角扫群'})`}
            tone="teal"
            compact
          />
        </group>
      )}

      <LabelPin
        position={[physics.sinkerPos[0] + 0.35, Math.max(SEABED_Y + 0.24, physics.sinkerPos[1] + 0.05), 0]}
        text={
          physics.wireMissingWarning
            ? '🦷 无钢丝前导易秒切!'
            : physics.doughWashoutWarning
            ? '💨 面饵被海流冲散!'
            : physics.snagRisk === 'high'
            ? `⚠ 石缝高挂底风险 (${physics.driftAngleDeg}°)`
            : physics.isTouchBottom
            ? `铅坠已触底 (${physics.driftAngleDeg}°)`
            : `离底 ${offBottomM.toFixed(1)}m (${physics.driftAngleDeg}°)`
        }
        tone={
          physics.wireMissingWarning || physics.doughWashoutWarning || physics.snagRisk === 'high' || physics.isSweptAway
            ? 'rose'
            : physics.isTouchBottom
            ? 'teal'
            : 'amber'
        }
        compact
      />
    </group>
  );
}
