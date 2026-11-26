import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import { computeSeaRigPhysics, SEABED_Y } from '../../physics/seaRigPhysics';
import { computeFloatRigPhysics } from '../../physics/floatRigPhysics';
import { WaterBox } from '../parts/WaterBox';
import { DynamicTubeLine } from '../parts/DynamicTubeLine';
import {
  TeardropSinkerMesh,
  SwivelSnapMesh,
  HookMesh,
  BobberMesh,
  SpinningReelMesh,
  CounterDrumReelMesh,
} from '../parts/SeaRigParts';
import { FishModel } from '../parts/FishSchool';
import { LabelPin } from '../parts/LabelPin';

export function CurrentLabScene() {
  const labTab = useAppStore((s) => s.labTab);
  const seaMode = useAppStore((s) => s.seaMode);
  const currentSpeed = useAppStore((s) => s.currentSpeed);
  const sinkerGrams = useAppStore((s) => s.sinkerGrams);
  const waterDepthMeters = useAppStore((s) => s.waterDepthMeters);
  const terrain = useAppStore((s) => s.terrain);
  const lineControl = useAppStore((s) => s.lineControl);
  const seaBiteState = useAppStore((s) => s.seaBiteState);
  const knockNonce = useAppStore((s) => s.knockNonce);

  const taiLeadGrams = useAppStore((s) => s.taiLeadGrams);
  const taiFloatDepthCm = useAppStore((s) => s.taiFloatDepthCm);
  const taiBiteMode = useAppStore((s) => s.taiBiteMode);
  const taiBiteNonce = useAppStore((s) => s.taiBiteNonce);

  const rodTipRef = useRef<THREE.Group>(null);
  const rigLiftRef = useRef<THREE.Group>(null);
  const floatMoveRef = useRef<THREE.Group>(null);
  const knockTimer = useRef(0);
  const taiBiteTimer = useRef(0);

  useEffect(() => {
    if (knockNonce > 0) knockTimer.current = 1.0;
  }, [knockNonce]);

  useEffect(() => {
    if (taiBiteNonce > 0) taiBiteTimer.current = 1.0;
  }, [taiBiteNonce]);

  const seaPhysics = useMemo(
    () =>
      computeSeaRigPhysics({
        mode: seaMode,
        currentSpeed,
        sinkerGrams,
        waterDepthMeters,
        terrain,
        lineControl,
        knockPhase: 0,
        biteState: seaBiteState,
        time: 0,
      }),
    [seaMode, currentSpeed, sinkerGrams, waterDepthMeters, terrain, lineControl, seaBiteState]
  );

  const taiPhysics = useMemo(
    () =>
      computeFloatRigPhysics({
        leadGrams: taiLeadGrams,
        floatDepthCm: taiFloatDepthCm,
        baitGrams: 0.4,
        biteMode: taiBiteMode,
        biteProgress: 0,
      }),
    [taiLeadGrams, taiFloatDepthCm, taiBiteMode]
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (labTab === 'sea') {
      if (knockTimer.current > 0) {
        knockTimer.current = Math.max(0, knockTimer.current - delta * 0.75);
      }
      const knockLift = Math.sin(knockTimer.current * Math.PI) * 0.35;

      if (rigLiftRef.current) {
        rigLiftRef.current.position.y = knockLift;
      }

      if (rodTipRef.current) {
        let tremor = 0;
        let bend = 0;
        if (seaBiteState === 'nibble') {
          tremor = Math.sin(t * 26) * 0.045;
        } else if (seaBiteState === 'hooked') {
          bend = -0.22 - Math.sin(t * 9) * 0.035;
        }
        rodTipRef.current.rotation.z = bend + tremor + knockLift * 0.25;
      }
    } else {
      if (taiBiteTimer.current > 0) {
        taiBiteTimer.current = Math.max(0, taiBiteTimer.current - delta * 0.65);
      }
      if (floatMoveRef.current) {
        let dy = Math.sin(t * 1.8) * 0.012;
        if (taiBiteTimer.current > 0) {
          const prog = 1 - taiBiteTimer.current;
          const wave = Math.sin(prog * Math.PI);
          if (taiBiteMode === 'dun') dy = -wave * 0.24;
          else if (taiBiteMode === 'ding') dy = wave * 0.26;
          else if (taiBiteMode === 'hei') dy = -wave * 0.62;
        }
        floatMoveRef.current.position.y = dy;
      }
    }
  });

  if (labTab === 'tai') {
    return (
      <group>
        <WaterBox
          width={4.6}
          height={3.0}
          depth={1.8}
          position={[0, 0, 0]}
          terrain="sand"
          currentSpeed={0}
          showCroakerBand={false}
          waterColor="#2dd4bf"
        />

        {/* Hand rod tip on upper left */}
        <mesh position={[-1.4, 2.2, 0]} rotation={[0, 0, 0.14]}>
          <cylinderGeometry args={[0.015, 0.032, 1.8, 12]} />
          <meshStandardMaterial color="#7c2d12" />
        </mesh>

        <group ref={floatMoveRef}>
          <DynamicTubeLine
            points={[
              [-0.52, 2.32, 0],
              [-0.18, 1.75, 0],
              [0, taiPhysics.floatCenterY, 0],
              [0, taiPhysics.leadY, 0],
            ]}
            radius={0.012}
            color="#0f172a"
          />
          <BobberMesh position={[0, taiPhysics.floatCenterY, 0]} scale={1.0} />

          {/* Lead sheet wrap */}
          <mesh position={[0, taiPhysics.leadY, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.12, 12]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>

          <DynamicTubeLine points={taiPhysics.subline1Points} radius={0.009} color="#0d9488" />
          <DynamicTubeLine points={taiPhysics.subline2Points} radius={0.009} color="#0d9488" />

          {/* Dual dough baits */}
          <mesh position={taiPhysics.hook1Pos}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
          <mesh position={taiPhysics.hook2Pos}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
        </group>

        <FishModel
          basePos={[0.65, -1.22, 0.1]}
          color="#94a3b8"
          bellyColor="#f8fafc"
          scale={0.85}
          swimSpeed={0.9}
        />

        <LabelPin position={[0.38, taiPhysics.floatCenterY + 0.35, 0]} text={`露出 ${taiPhysics.exposedMeshCount} 目`} tone="amber" />
        <LabelPin position={[0.45, taiPhysics.hook2Pos[1] + 0.1, 0]} text="双钩触底状态" tone="teal" />
      </group>
    );
  }

  // SEA FISHING CURRENT LAB (PRIMARY)
  return (
    <group>
      <WaterBox
        width={5.2}
        height={3.2}
        depth={2.0}
        position={[0, 0, 0]}
        terrain={terrain}
        currentSpeed={currentSpeed}
        showCroakerBand
      />

      {/* Boat rail / Shore breakwater edge */}
      {seaMode === 'boat' ? (
        <group position={[-1.55, 1.72, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.4, 0.24, 1.3]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </mesh>
          <mesh position={[0.62, 0.25, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.35, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
          <LabelPin position={[-0.25, 0.35, 0]} text="船舷垂直落线" tone="sky" />
        </group>
      ) : (
        <group position={[-2.2, 1.25, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.95, 1.1, 1.5]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.88} />
          </mesh>
          <LabelPin position={[0, 0.72, 0]} text="防波堤斜抛" tone="teal" />
        </group>
      )}

      {/* Rod pivoted from butt so tip trembles/bends realistically */}
      <group
        ref={rodTipRef}
        position={seaPhysics.rodButt}
      >
        {/* Rod shaft */}
        <mesh
          position={[
            (seaPhysics.rodTip[0] - seaPhysics.rodButt[0]) * 0.45,
            (seaPhysics.rodTip[1] - seaPhysics.rodButt[1]) * 0.45,
            0,
          ]}
          rotation={[
            0,
            0,
            Math.atan2(
              seaPhysics.rodTip[1] - seaPhysics.rodButt[1],
              seaPhysics.rodTip[0] - seaPhysics.rodButt[0]
            ) -
              Math.PI / 2,
          ]}
        >
          <cylinderGeometry args={[0.016, 0.038, 1.35, 12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.4} />
        </mesh>
        {/* Sensitive bright orange rod tip */}
        <mesh
          position={[
            seaPhysics.rodTip[0] - seaPhysics.rodButt[0],
            seaPhysics.rodTip[1] - seaPhysics.rodButt[1],
            0,
          ]}
        >
          <sphereGeometry args={[0.038, 12, 12]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#f97316"
            emissiveIntensity={seaBiteState !== 'idle' ? 0.8 : 0.25}
          />
        </mesh>
        {seaMode === 'boat' ? (
          <CounterDrumReelMesh position={[0.32, 0.02, 0.06]} />
        ) : (
          <SpinningReelMesh position={[0.35, -0.02, 0.08]} scale={0.75} />
        )}
      </group>

      {/* Underwater Rig (moves cleanly during knock/jig action) */}
      <group ref={rigLiftRef}>
        {/* PE Main Line */}
        <DynamicTubeLine
          points={seaPhysics.mainLinePoints}
          radius={0.015}
          color="#10b981"
        />

        {/* Swivel */}
        <SwivelSnapMesh position={seaPhysics.swivelPos} scale={0.95} />

        {/* Carbon leader + string rig spine */}
        <DynamicTubeLine
          points={seaPhysics.rigPoints}
          radius={0.013}
          color={seaPhysics.snagRisk === 'high' ? '#ef4444' : '#0f172a'}
        />

        {/* 3 String Hooks + Baits */}
        {seaPhysics.hooks.map((h) => (
          <group key={h.index}>
            <DynamicTubeLine
              points={[h.anchor, h.baitPos]}
              radius={0.01}
              color="#0284c7"
            />
            <HookMesh position={[h.baitPos[0] - 0.04, h.baitPos[1] - 0.08, h.baitPos[2]]} scale={0.42} />
            {/* Shrimp / sandworm bait */}
            <mesh position={h.baitPos}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial
                color={h.inCroakerZone ? '#fb7185' : '#cbd5e1'}
                emissive={h.inCroakerZone ? '#f43f5e' : '#000000'}
                emissiveIntensity={0.2}
              />
            </mesh>
          </group>
        ))}

        {/* Teardrop Sinker */}
        <TeardropSinkerMesh position={seaPhysics.sinkerPos} grams={sinkerGrams} />

        <LabelPin
          position={[
            seaPhysics.sinkerPos[0] + 0.35,
            seaPhysics.sinkerPos[1] + 0.05,
            0,
          ]}
          text={
            seaPhysics.isSweptAway
              ? `⚠️ ${sinkerGrams}g 被吹飘离底`
              : `水滴坠 ${sinkerGrams}g`
          }
          tone={seaPhysics.isSweptAway ? 'rose' : 'sky'}
        />
      </group>

      {/* Depth Ruler along left edge of water tank */}
      <LabelPin position={[-2.28, 1.55, 0.9]} compact text="0m 水面" tone="sky" />
      <LabelPin
        position={[-2.32, 0, 0.9]}
        compact
        text={`${Math.round(waterDepthMeters / 2)}m`}
        tone="sky"
      />
      <LabelPin
        position={[-2.28, SEABED_Y + 0.08, 0.9]}
        compact
        text={`${waterDepthMeters}m 海底`}
        tone="amber"
      />

      {/* Rod Tip Bite Signal Tag */}
      <LabelPin
        position={[seaPhysics.rodTip[0] + 0.55, seaPhysics.rodTip[1] - 0.05, 0]}
        text={
          seaBiteState === 'nibble'
            ? '⚡ 竿尖连续轻颤！(黄鱼试探)'
            : seaBiteState === 'hooked'
            ? '🔥 竿尖重重下顿！(稳抬扬竿)'
            : `夹角 ${seaPhysics.driftAngleDeg}° · 横飘约 ${seaPhysics.horizontalDriftMeters}m`
        }
        tone={seaBiteState !== 'idle' ? 'rose' : 'sky'}
      />

      {/* Yellow Croaker School patrolling bottom 0.5~2m zone */}
      <FishModel
        basePos={[
          seaBiteState !== 'idle' ? seaPhysics.hooks[0].baitPos[0] + 0.25 : 0.95,
          SEABED_Y + 0.34,
          0.16,
        ]}
        scale={0.92}
        swimRange={seaBiteState !== 'idle' ? 0.06 : 0.28}
        swimSpeed={seaBiteState !== 'idle' ? 2.1 : 1.0}
      />
      <FishModel
        basePos={[1.45, SEABED_Y + 0.52, -0.22]}
        scale={0.78}
        phaseOffset={2.2}
        swimRange={0.32}
      />
      <FishModel
        basePos={[-0.95, SEABED_Y + 0.42, 0.28]}
        scale={0.72}
        phaseOffset={4.1}
        direction={1}
      />
    </group>
  );
}
