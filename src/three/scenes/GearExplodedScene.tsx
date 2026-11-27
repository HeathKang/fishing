import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { GEAR_KITS } from '../../data/fishingGuideData';
import { useAppStore } from '../../store/useAppStore';
import {
  AboFloatMesh,
  BobberMesh,
  CounterDrumReelMesh,
  HookMesh,
  LureBaitClusterMesh,
  RodMesh,
  SpinningReelMesh,
  SubFloatMesh,
  SwivelSnapMesh,
  TeardropSinkerMesh,
  TenyaHookMesh,
  AntiTangleBoomMesh,
} from '../parts/SeaRigParts';
import { DynamicTubeLine } from '../parts/DynamicTubeLine';
import { LabelPin } from '../parts/LabelPin';

interface ExplodablePartProps {
  basePos: [number, number, number];
  explodeOffset: [number, number, number];
  explodeTarget: number;
  children: React.ReactNode;
  onClick?: () => void;
}

function ExplodablePart({
  basePos,
  explodeOffset,
  explodeTarget,
  children,
  onClick,
}: ExplodablePartProps) {
  const grpRef = useRef<THREE.Group>(null);
  const currEx = useRef(explodeTarget);

  useFrame((_, delta) => {
    currEx.current = THREE.MathUtils.lerp(currEx.current, explodeTarget, Math.min(1, delta * 8));
    if (grpRef.current) {
      const ex = currEx.current;
      grpRef.current.position.set(
        basePos[0] + explodeOffset[0] * ex,
        basePos[1] + explodeOffset[1] * ex,
        basePos[2] + explodeOffset[2] * ex
      );
    }
  });

  useEffect(() => {
    if (grpRef.current) {
      grpRef.current.position.set(
        basePos[0] + explodeOffset[0] * explodeTarget,
        basePos[1] + explodeOffset[1] * explodeTarget,
        basePos[2] + explodeOffset[2] * explodeTarget
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <group
      ref={grpRef}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {children}
      {explodeTarget > 0.08 && (
        <Line
          points={[
            [0, 0, 0],
            [-explodeOffset[0] * explodeTarget, -explodeOffset[1] * explodeTarget, -explodeOffset[2] * explodeTarget],
          ]}
          color="#64748b"
          lineWidth={1.1}
          dashed
          dashScale={12}
          dashSize={0.5}
          gapSize={0.4}
          transparent
          opacity={0.42}
        />
      )}
    </group>
  );
}

export function GearExplodedScene() {
  const activeGearKit = useAppStore((s) => s.activeGearKit);
  const explodeFactor = useAppStore((s) => s.explodeFactor);
  const selectedGearPartId = useAppStore((s) => s.selectedGearPartId);
  const setSelectedGearPartId = useAppStore((s) => s.setSelectedGearPartId);
  const setCameraPreset = useAppStore((s) => s.setCameraPreset);

  const rootRef = useRef<THREE.Group>(null);
  const kit = GEAR_KITS[activeGearKit];

  const selectPart = (id: string, focus: [number, number, number]) => {
    setSelectedGearPartId(id);
    setCameraPreset([focus[0] + 0.9, focus[1] + 0.75, 4.2], focus);
  };

  useFrame(({ clock }) => {
    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.1) * 0.02;
    }
  });

  const ex = explodeFactor;

  return (
    <group ref={rootRef}>
      {/* Central Blueprint Assembly Spine */}
      <Line
        points={[
          [0.24, 1.35, 0],
          [0.24, -1.45, 0],
        ]}
        color="#24304a"
        lineWidth={1}
        dashed
        dashSize={0.12}
        gapSize={0.1}
        transparent
        opacity={0.22}
      />

      {activeGearKit === 'boat' && (() => {
        const [pRod, pReel, pLine, pLeader, pHooks, pSinker] = kit.parts;
        return (
          <>
            <ExplodablePart basePos={[-0.9, 0.95, 0]} explodeOffset={pRod.explodeOffset} explodeTarget={ex}>
              <RodMesh
                variant="boat"
                length={2.2}
                rotation={[0, 0, 0.22]}
                highlighted={selectedGearPartId === pRod.id}
                onClick={() => selectPart(pRod.id, pRod.focusPos)}
              />
              <LabelPin position={[-0.2, 0.25, 0]} text="1. 软尾船竿" active={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[-1.15, 0.62, 0.05]} explodeOffset={pReel.explodeOffset} explodeTarget={ex}>
              <SpinningReelMesh scale={1.15} highlighted={selectedGearPartId === pReel.id} onClick={() => selectPart(pReel.id, pReel.focusPos)} />
              <CounterDrumReelMesh position={[-0.36, -0.26, 0]} highlighted={selectedGearPartId === pReel.id} onClick={() => selectPart(pReel.id, pReel.focusPos)} />
              <LabelPin position={[0, -0.32, 0]} text="2. 纺车轮 / 计数轮" active={selectedGearPartId === pReel.id} onClick={() => selectPart(pReel.id, pReel.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0, 0, 0]} explodeOffset={pLine.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pLine.id, pLine.focusPos)}>
              <DynamicTubeLine points={[[0.12, 1.18, 0], [0.24, 0.85, 0], [0.25, 0.4, 0]]} radius={0.02} color={selectedGearPartId === pLine.id ? '#149895' : '#248f7b'} />
              <LabelPin position={[0.45, 0.85, 0]} text="3. 五彩 PE 主线" tone="teal" active={selectedGearPartId === pLine.id} onClick={() => selectPart(pLine.id, pLine.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.25, 0.18, 0]} explodeOffset={pLeader.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pLeader.id, pLeader.focusPos)}>
              <DynamicTubeLine points={[[0, 0.25, 0], [0, -0.05, 0]]} radius={0.017} color="#60a5fa" opacity={0.78} />
              <SwivelSnapMesh position={[0, -0.1, 0]} scale={1.25} highlighted={selectedGearPartId === pLeader.id} onClick={() => selectPart(pLeader.id, pLeader.focusPos)} />
              <LabelPin position={[0.42, -0.05, 0]} text="4. 碳前导 + 滚珠八字环" active={selectedGearPartId === pLeader.id} onClick={() => selectPart(pLeader.id, pLeader.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.25, -0.55, 0]} explodeOffset={pHooks.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pHooks.id, pHooks.focusPos)}>
              <DynamicTubeLine points={[[0, 0.52, 0], [0, -0.52, 0]]} radius={0.014} color="#475569" />
              {[0.35, 0, -0.35].map((hy, i) => (
                <group key={i} position={[0, hy, 0]}>
                  <DynamicTubeLine points={[[0, 0, 0], [0.35, -0.06, 0]]} radius={0.011} color="#149895" />
                  <HookMesh position={[0.38, -0.22, 0]} scale={0.68} highlighted={selectedGearPartId === pHooks.id} />
                </group>
              ))}
              <LabelPin position={[0.68, 0, 0]} text="5. 成品 3 钩串钩" tone="amber" active={selectedGearPartId === pHooks.id} onClick={() => selectPart(pHooks.id, pHooks.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.25, -1.3, 0]} explodeOffset={pSinker.explodeOffset} explodeTarget={ex}>
              <TeardropSinkerMesh grams={140} highlighted={selectedGearPartId === pSinker.id} onClick={() => selectPart(pSinker.id, pSinker.focusPos)} />
              <LabelPin position={[0.4, -0.05, 0]} text="6. 水滴铅坠 (60~200g)" active={selectedGearPartId === pSinker.id} onClick={() => selectPart(pSinker.id, pSinker.focusPos)} />
            </ExplodablePart>
          </>
        );
      })()}

      {activeGearKit === 'tenya' && (() => {
        const [pRod, pReel, pWire, pTenya, pTrailer] = kit.parts;
        return (
          <>
            <ExplodablePart basePos={[-0.95, 0.96, 0]} explodeOffset={pRod.explodeOffset} explodeTarget={ex}>
              <RodMesh variant="tenya" length={2.15} rotation={[0, 0, 0.24]} highlighted={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
              <LabelPin position={[-0.2, 0.25, 0]} text="1. 太刀鱼船竿" active={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[-1.18, 0.58, 0.05]} explodeOffset={pReel.explodeOffset} explodeTarget={ex}>
              <CounterDrumReelMesh position={[0, 0, 0]} highlighted={selectedGearPartId === pReel.id} onClick={() => selectPart(pReel.id, pReel.focusPos)} />
              <LabelPin position={[0, -0.28, 0]} text="2. 电子计米轮 (盯半水)" active={selectedGearPartId === pReel.id} onClick={() => selectPart(pReel.id, pReel.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.22, 0.26, 0]} explodeOffset={pWire.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pWire.id, pWire.focusPos)}>
              <DynamicTubeLine points={[[0, 0.42, 0], [0, -0.24, 0]]} radius={0.017} color={selectedGearPartId === pWire.id ? '#e11d48' : '#cbd5e1'} />
              <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.16, 12]} />
                <meshStandardMaterial color="#a3e635" emissive="#84cc16" emissiveIntensity={0.45} />
              </mesh>
              <SwivelSnapMesh position={[0, -0.28, 0]} scale={1.15} highlighted={selectedGearPartId === pWire.id} />
              <LabelPin position={[0.48, 0.05, 0]} text="3. 钢丝防咬前导 + 夜光管" tone="rose" active={selectedGearPartId === pWire.id} onClick={() => selectPart(pWire.id, pWire.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.22, -0.52, 0]} explodeOffset={pTenya.explodeOffset} explodeTarget={ex}>
              <TenyaHookMesh scale={1.25} highlighted={selectedGearPartId === pTenya.id} onClick={() => selectPart(pTenya.id, pTenya.focusPos)} />
              <LabelPin position={[0.48, 0.04, 0]} text="4. 天亚夜光铅头大单钩" tone="teal" active={selectedGearPartId === pTenya.id} onClick={() => selectPart(pTenya.id, pTenya.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.3, -1.16, 0]} explodeOffset={pTrailer.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pTrailer.id, pTrailer.focusPos)}>
              <DynamicTubeLine points={[[-0.08, 0.3, 0], [0.02, 0.02, 0]]} radius={0.011} color="#94a3b8" />
              <HookMesh position={[0.02, -0.18, 0]} scale={0.68} highlighted={selectedGearPartId === pTrailer.id} />
              <HookMesh position={[0.02, -0.18, 0]} rotation={[0, 2.1, 0]} scale={0.68} highlighted={selectedGearPartId === pTrailer.id} />
              <LabelPin position={[0.48, -0.08, 0]} text="5. 尾部偷袭辅助钩" tone="amber" active={selectedGearPartId === pTrailer.id} onClick={() => selectPart(pTrailer.id, pTrailer.focusPos)} />
            </ExplodablePart>
          </>
        );
      })()}

      {activeGearKit === 'shore' && (() => {
        const [pRod, pReel, pBoom, pHooks] = kit.parts;
        return (
          <>
            <ExplodablePart basePos={[-1.0, 1.0, 0]} explodeOffset={pRod.explodeOffset} explodeTarget={ex}>
              <RodMesh variant="shore" length={2.5} rotation={[0, 0, 0.28]} highlighted={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
              <LabelPin position={[-0.2, 0.3, 0]} text="1. 3.6m 远投海竿" active={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[-1.35, 0.52, 0.05]} explodeOffset={pReel.explodeOffset} explodeTarget={ex}>
              <SpinningReelMesh scale={1.3} highlighted={selectedGearPartId === pReel.id} onClick={() => selectPart(pReel.id, pReel.focusPos)} />
              <LabelPin position={[0, -0.32, 0]} text="2. 3000~4000 浅杯轮" active={selectedGearPartId === pReel.id} onClick={() => selectPart(pReel.id, pReel.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.2, -0.2, 0]} explodeOffset={pBoom.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pBoom.id, pBoom.focusPos)}>
              <DynamicTubeLine points={[[0, 1.25, 0], [0, 0.12, 0]]} radius={0.017} color="#149895" />
              <AntiTangleBoomMesh position={[0, 0.12, 0]} scale={1.55} highlighted={selectedGearPartId === pBoom.id} />
              <TeardropSinkerMesh position={[0, -0.32, 0]} grams={70} highlighted={selectedGearPartId === pBoom.id} />
              <LabelPin position={[0.52, 0.05, 0]} text="3. L型防缠天平 + 通心铅" tone="teal" active={selectedGearPartId === pBoom.id} onClick={() => selectPart(pBoom.id, pBoom.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.78, -0.42, 0]} explodeOffset={pHooks.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pHooks.id, pHooks.focusPos)}>
              <DynamicTubeLine points={[[-0.08, 0.34, 0], [0.2, -0.05, 0]]} radius={0.013} color="#60a5fa" />
              <HookMesh position={[0.2, -0.32, 0]} scale={0.95} highlighted={selectedGearPartId === pHooks.id} />
              <LabelPin position={[0.45, -0.18, 0]} text="4. 长柄丸世海钓钩" tone="amber" active={selectedGearPartId === pHooks.id} onClick={() => selectPart(pHooks.id, pHooks.focusPos)} />
            </ExplodablePart>
          </>
        );
      })()}

      {activeGearKit === 'lure' && (() => {
        const [pRod, pReel, pLeader, pBaits] = kit.parts;
        return (
          <>
            <ExplodablePart basePos={[-0.95, 0.95, 0]} explodeOffset={pRod.explodeOffset} explodeTarget={ex}>
              <RodMesh variant="lure" length={2.2} rotation={[0, 0, 0.24]} highlighted={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
              <LabelPin position={[-0.2, 0.26, 0]} text="1. 直柄路亚竿 (ML)" active={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[-1.25, 0.55, 0.05]} explodeOffset={pReel.explodeOffset} explodeTarget={ex}>
              <SpinningReelMesh scale={1.2} highlighted={selectedGearPartId === pReel.id} onClick={() => selectPart(pReel.id, pReel.focusPos)} />
              <LabelPin position={[0, -0.32, 0]} text="2. 浅杯高齿比纺车轮" active={selectedGearPartId === pReel.id} onClick={() => selectPart(pReel.id, pReel.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.22, 0.35, 0]} explodeOffset={pLeader.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pLeader.id, pLeader.focusPos)}>
              <DynamicTubeLine points={[[0, 0.65, 0], [0, 0.15, 0]]} radius={0.016} color="#149895" />
              <DynamicTubeLine points={[[0, 0.15, 0], [0, -0.25, 0]]} radius={0.014} color="#60a5fa" opacity={0.8} />
              <SwivelSnapMesh position={[0, -0.3, 0]} scale={1.15} highlighted={selectedGearPartId === pLeader.id} />
              <LabelPin position={[0.45, 0.1, 0]} text="3. 细PE + 碳前导 + 别针" tone="teal" active={selectedGearPartId === pLeader.id} onClick={() => selectPart(pLeader.id, pLeader.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.22, -0.58, 0]} explodeOffset={pBaits.explodeOffset} explodeTarget={ex}>
              <LureBaitClusterMesh highlighted={selectedGearPartId === pBaits.id} onClick={() => selectPart(pBaits.id, pBaits.focusPos)} />
              <LabelPin position={[0.55, 0, 0]} text="4. 米诺 / 铁板 / T尾软虫" tone="amber" active={selectedGearPartId === pBaits.id} onClick={() => selectPart(pBaits.id, pBaits.focusPos)} />
            </ExplodablePart>
          </>
        );
      })()}

      {activeGearKit === 'iso' && (() => {
        const [pRod, pStopper, pAbo, pSub, pHook] = kit.parts;
        return (
          <>
            <ExplodablePart basePos={[-1.0, 0.98, 0]} explodeOffset={pRod.explodeOffset} explodeTarget={ex}>
              <RodMesh variant="iso" length={2.55} rotation={[0, 0, 0.25]} highlighted={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
              <SpinningReelMesh position={[-0.45, -0.32, 0.05]} scale={1.0} />
              <LabelPin position={[-0.15, 0.3, 0]} text="1. 4.5~5.3m 矶钓竿 + 轮" active={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.22, 0.92, 0]} explodeOffset={pStopper.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pStopper.id, pStopper.focusPos)}>
              <DynamicTubeLine points={[[0, 0.35, 0], [0, -0.15, 0]]} radius={0.014} color="#24304a" />
              <mesh position={[0, 0.14, 0]}>
                <sphereGeometry args={[0.032, 10, 10]} />
                <meshStandardMaterial color="#c0452f" />
              </mesh>
              <mesh position={[0, 0.04, 0]}>
                <sphereGeometry args={[0.036, 12, 10]} />
                <meshStandardMaterial color="#eab308" emissive={selectedGearPartId === pStopper.id ? '#f59e0b' : '#000000'} emissiveIntensity={0.4} />
              </mesh>
              <LabelPin position={[0.42, 0.1, 0]} text="2. 棉线结 + 半圆挡豆" active={selectedGearPartId === pStopper.id} onClick={() => selectPart(pStopper.id, pStopper.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.22, 0.45, 0]} explodeOffset={pAbo.explodeOffset} explodeTarget={ex}>
              <AboFloatMesh scale={1.35} highlighted={selectedGearPartId === pAbo.id} onClick={() => selectPart(pAbo.id, pAbo.focusPos)} />
              <LabelPin position={[0.42, 0.05, 0]} text="3. 中通阿波浮漂" tone="amber" active={selectedGearPartId === pAbo.id} onClick={() => selectPart(pAbo.id, pAbo.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.22, -0.2, 0]} explodeOffset={pSub.explodeOffset} explodeTarget={ex}>
              <SubFloatMesh scale={1.35} highlighted={selectedGearPartId === pSub.id} onClick={() => selectPart(pSub.id, pSub.focusPos)} />
              <SwivelSnapMesh position={[0, -0.22, 0]} scale={1.0} />
              <LabelPin position={[0.45, 0, 0]} text="4. 卡拉棒 + 水中漂" tone="teal" active={selectedGearPartId === pSub.id} onClick={() => selectPart(pSub.id, pSub.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.22, -0.98, 0]} explodeOffset={pHook.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pHook.id, pHook.focusPos)}>
              <DynamicTubeLine points={[[0, 0.45, 0], [0.06, -0.15, 0]]} radius={0.012} color="#60a5fa" opacity={0.78} />
              <mesh position={[0.025, 0.16, 0]}>
                <sphereGeometry args={[0.036, 12, 12]} />
                <meshStandardMaterial color="#475569" metalness={0.7} />
              </mesh>
              <HookMesh position={[0.06, -0.38, 0]} scale={0.85} highlighted={selectedGearPartId === pHook.id} />
              <LabelPin position={[0.45, -0.1, 0]} text="5. 长碳子线 + 咬铅 + 钩" active={selectedGearPartId === pHook.id} onClick={() => selectPart(pHook.id, pHook.focusPos)} />
            </ExplodablePart>
          </>
        );
      })()}

      {activeGearKit === 'tai' && (() => {
        const [pRod, pFloat, pLead, pHooks] = kit.parts;
        return (
          <>
            <ExplodablePart basePos={[-0.9, 0.95, 0]} explodeOffset={pRod.explodeOffset} explodeTarget={ex}>
              <RodMesh variant="tai" length={2.3} rotation={[0, 0, 0.18]} highlighted={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
              <LabelPin position={[-0.2, 0.25, 0]} text="1. 碳素手竿 (无轮)" active={selectedGearPartId === pRod.id} onClick={() => selectPart(pRod.id, pRod.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.18, 0.5, 0]} explodeOffset={pFloat.explodeOffset} explodeTarget={ex}>
              <BobberMesh scale={1.2} highlighted={selectedGearPartId === pFloat.id} onClick={() => selectPart(pFloat.id, pFloat.focusPos)} />
              <LabelPin position={[0.4, 0.15, 0]} text="2. 纳米立式浮漂" tone="amber" active={selectedGearPartId === pFloat.id} onClick={() => selectPart(pFloat.id, pFloat.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.18, -0.32, 0]} explodeOffset={pLead.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pLead.id, pLead.focusPos)}>
              <DynamicTubeLine points={[[0, 0.55, 0], [0, -0.35, 0]]} radius={0.012} color="#24304a" />
              <mesh>
                <cylinderGeometry args={[0.042, 0.042, 0.16, 14]} />
                <meshStandardMaterial color="#64748b" emissive={selectedGearPartId === pLead.id ? '#149895' : '#000000'} emissiveIntensity={0.4} />
              </mesh>
              <LabelPin position={[0.42, 0, 0]} text="3. 太空豆 + 卷铅皮 (2g)" active={selectedGearPartId === pLead.id} onClick={() => selectPart(pLead.id, pLead.focusPos)} />
            </ExplodablePart>

            <ExplodablePart basePos={[0.18, -0.95, 0]} explodeOffset={pHooks.explodeOffset} explodeTarget={ex} onClick={() => selectPart(pHooks.id, pHooks.focusPos)}>
              <SwivelSnapMesh position={[0, 0.25, 0]} scale={0.9} />
              <DynamicTubeLine points={[[0, 0.2, 0], [-0.18, -0.22, 0.05]]} radius={0.01} color="#149895" />
              <DynamicTubeLine points={[[0, 0.2, 0], [0.2, -0.34, -0.05]]} radius={0.01} color="#149895" />
              <HookMesh position={[-0.18, -0.4, 0.05]} scale={0.62} highlighted={selectedGearPartId === pHooks.id} />
              <HookMesh position={[0.2, -0.52, -0.05]} scale={0.62} highlighted={selectedGearPartId === pHooks.id} />
              <LabelPin position={[0.45, -0.25, 0]} text="4. 一长一短双袖钩" tone="teal" active={selectedGearPartId === pHooks.id} onClick={() => selectPart(pHooks.id, pHooks.focusPos)} />
            </ExplodablePart>
          </>
        );
      })()}
    </group>
  );
}
