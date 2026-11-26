import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GEAR_KITS } from '../../data/fishingGuideData';
import { useAppStore } from '../../store/useAppStore';
import {
  RodMesh,
  SpinningReelMesh,
  CounterDrumReelMesh,
  SwivelSnapMesh,
  TeardropSinkerMesh,
  HookMesh,
  BobberMesh,
  AboFloatMesh,
  SubFloatMesh,
  LureBaitClusterMesh,
} from '../parts/SeaRigParts';
import { DynamicTubeLine } from '../parts/DynamicTubeLine';
import { LabelPin } from '../parts/LabelPin';

export function GearExplodedScene() {
  const activeGearKit = useAppStore((s) => s.activeGearKit);
  const explodeFactor = useAppStore((s) => s.explodeFactor);
  const selectedGearPartId = useAppStore((s) => s.selectedGearPartId);
  const setSelectedGearPartId = useAppStore((s) => s.setSelectedGearPartId);
  const setCameraPreset = useAppStore((s) => s.setCameraPreset);

  const groupRef = useRef<THREE.Group>(null);
  const kit = GEAR_KITS[activeGearKit];

  const selectPart = (id: string, focus: [number, number, number]) => {
    setSelectedGearPartId(id);
    setCameraPreset([focus[0] + 0.5, focus[1] + 0.65, 3.3], focus);
  };

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.1) * 0.025;
    }
  });

  const ex = explodeFactor;

  if (activeGearKit === 'boat') {
    const pRod = kit.parts[0];
    const pReel = kit.parts[1];
    const pLine = kit.parts[2];
    const pLeader = kit.parts[3];
    const pHooks = kit.parts[4];
    const pSinker = kit.parts[5];

    return (
      <group ref={groupRef}>
        {/* Boat Rod */}
        <group
          position={[
            -0.9 + pRod.explodeOffset[0] * ex,
            0.95 + pRod.explodeOffset[1] * ex,
            pRod.explodeOffset[2] * ex,
          ]}
        >
          <RodMesh
            variant="boat"
            length={2.2}
            rotation={[0, 0, 0.22]}
            highlighted={selectedGearPartId === pRod.id}
            onClick={() => selectPart(pRod.id, pRod.focusPos)}
          />
          <LabelPin
            position={[-0.2, 0.25, 0]}
            text="1. 软尾船竿"
            active={selectedGearPartId === pRod.id}
            onClick={() => selectPart(pRod.id, pRod.focusPos)}
          />
        </group>

        {/* Reel */}
        <group
          position={[
            -1.15 + pReel.explodeOffset[0] * ex,
            0.62 + pReel.explodeOffset[1] * ex,
            0.05 + pReel.explodeOffset[2] * ex,
          ]}
        >
          <SpinningReelMesh
            scale={1.15}
            highlighted={selectedGearPartId === pReel.id}
            onClick={() => selectPart(pReel.id, pReel.focusPos)}
          />
          <CounterDrumReelMesh
            position={[-0.36, -0.26, 0]}
            highlighted={selectedGearPartId === pReel.id}
            onClick={() => selectPart(pReel.id, pReel.focusPos)}
          />
          <LabelPin
            position={[0, -0.32, 0]}
            text="2. 纺车轮 / 计数轮"
            active={selectedGearPartId === pReel.id}
            onClick={() => selectPart(pReel.id, pReel.focusPos)}
          />
        </group>

        {/* PE Main Line */}
        <group
          position={[
            pLine.explodeOffset[0] * ex,
            pLine.explodeOffset[1] * ex,
            pLine.explodeOffset[2] * ex,
          ]}
          onClick={(e) => {
            e.stopPropagation();
            selectPart(pLine.id, pLine.focusPos);
          }}
        >
          <DynamicTubeLine
            points={[
              [0.12, 1.18, 0],
              [0.24, 0.85, 0],
              [0.25, 0.4, 0],
            ]}
            radius={0.022}
            color={selectedGearPartId === pLine.id ? '#0ea5e9' : '#10b981'}
          />
          <LabelPin
            position={[0.45, 0.85, 0]}
            text="3. PE 编织主线"
            tone="teal"
            active={selectedGearPartId === pLine.id}
            onClick={() => selectPart(pLine.id, pLine.focusPos)}
          />
        </group>

        {/* Carbon Leader + Swivel */}
        <group
          position={[
            0.25 + pLeader.explodeOffset[0] * ex,
            0.18 + pLeader.explodeOffset[1] * ex,
            pLeader.explodeOffset[2] * ex,
          ]}
          onClick={(e) => {
            e.stopPropagation();
            selectPart(pLeader.id, pLeader.focusPos);
          }}
        >
          <DynamicTubeLine
            points={[
              [0, 0.25, 0],
              [0, -0.05, 0],
            ]}
            radius={0.018}
            color="#38bdf8"
            opacity={0.75}
          />
          <SwivelSnapMesh
            position={[0, -0.1, 0]}
            scale={1.3}
            highlighted={selectedGearPartId === pLeader.id}
            onClick={() => selectPart(pLeader.id, pLeader.focusPos)}
          />
          <LabelPin
            position={[0.4, -0.05, 0]}
            text="4. 碳前导 + 八字环"
            active={selectedGearPartId === pLeader.id}
            onClick={() => selectPart(pLeader.id, pLeader.focusPos)}
          />
        </group>

        {/* 3-hook String Rig */}
        <group
          position={[
            0.25 + pHooks.explodeOffset[0] * ex,
            -0.55 + pHooks.explodeOffset[1] * ex,
            pHooks.explodeOffset[2] * ex,
          ]}
          onClick={(e) => {
            e.stopPropagation();
            selectPart(pHooks.id, pHooks.focusPos);
          }}
        >
          <DynamicTubeLine
            points={[
              [0, 0.52, 0],
              [0, -0.52, 0],
            ]}
            radius={0.015}
            color="#475569"
          />
          {[0.35, 0, -0.35].map((hy, i) => (
            <group key={i} position={[0, hy, 0]}>
              <DynamicTubeLine
                points={[
                  [0, 0, 0],
                  [0.35, -0.06, 0],
                ]}
                radius={0.012}
                color="#0284c7"
              />
              <HookMesh
                position={[0.38, -0.22, 0]}
                scale={0.68}
                highlighted={selectedGearPartId === pHooks.id}
              />
            </group>
          ))}
          <LabelPin
            position={[0.68, 0, 0]}
            text="5. 成品 3 钩串钩"
            tone="amber"
            active={selectedGearPartId === pHooks.id}
            onClick={() => selectPart(pHooks.id, pHooks.focusPos)}
          />
        </group>

        {/* Teardrop Sinker */}
        <group
          position={[
            0.25 + pSinker.explodeOffset[0] * ex,
            -1.3 + pSinker.explodeOffset[1] * ex,
            pSinker.explodeOffset[2] * ex,
          ]}
        >
          <TeardropSinkerMesh
            grams={140}
            highlighted={selectedGearPartId === pSinker.id}
            onClick={() => selectPart(pSinker.id, pSinker.focusPos)}
          />
          <LabelPin
            position={[0.38, -0.05, 0]}
            text="6. 水滴铅坠 (60~200g)"
            active={selectedGearPartId === pSinker.id}
            onClick={() => selectPart(pSinker.id, pSinker.focusPos)}
          />
        </group>
      </group>
    );
  }

  if (activeGearKit === 'shore') {
    const [pRod, pReel, pBoom, pHooks] = kit.parts;
    return (
      <group ref={groupRef}>
        <group
          position={[
            -1.0 + pRod.explodeOffset[0] * ex,
            1.0 + pRod.explodeOffset[1] * ex,
            pRod.explodeOffset[2] * ex,
          ]}
        >
          <RodMesh
            variant="shore"
            length={2.5}
            rotation={[0, 0, 0.28]}
            highlighted={selectedGearPartId === pRod.id}
            onClick={() => selectPart(pRod.id, pRod.focusPos)}
          />
          <LabelPin
            position={[-0.2, 0.3, 0]}
            text="1. 3.6m+ 海竿/远投竿"
            active={selectedGearPartId === pRod.id}
            onClick={() => selectPart(pRod.id, pRod.focusPos)}
          />
        </group>

        <group
          position={[
            -1.35 + pReel.explodeOffset[0] * ex,
            0.52 + pReel.explodeOffset[1] * ex,
            0.05 + pReel.explodeOffset[2] * ex,
          ]}
        >
          <SpinningReelMesh
            scale={1.3}
            highlighted={selectedGearPartId === pReel.id}
            onClick={() => selectPart(pReel.id, pReel.focusPos)}
          />
          <LabelPin
            position={[0, -0.32, 0]}
            text="2. 3000~4000 纺车轮"
            active={selectedGearPartId === pReel.id}
            onClick={() => selectPart(pReel.id, pReel.focusPos)}
          />
        </group>

        {/* Anti-tangle Boom + Sinker */}
        <group
          position={[
            0.2 + pBoom.explodeOffset[0] * ex,
            -0.2 + pBoom.explodeOffset[1] * ex,
            pBoom.explodeOffset[2] * ex,
          ]}
          onClick={(e) => {
            e.stopPropagation();
            selectPart(pBoom.id, pBoom.focusPos);
          }}
        >
          <DynamicTubeLine
            points={[
              [0, 1.35, 0],
              [0, 0.1, 0],
            ]}
            radius={0.018}
            color="#10b981"
          />
          {/* L-boom */}
          <DynamicTubeLine
            points={[
              [0, 0.1, 0],
              [0, -0.18, 0],
              [0.55, -0.18, 0],
            ]}
            radius={0.02}
            color={selectedGearPartId === pBoom.id ? '#0284c7' : '#94a3b8'}
          />
          <TeardropSinkerMesh
            position={[0, -0.38, 0]}
            grams={70}
            highlighted={selectedGearPartId === pBoom.id}
          />
          <LabelPin
            position={[0.45, 0.05, 0]}
            text="3. 防缠绕天平 + 铅坠"
            tone="teal"
            active={selectedGearPartId === pBoom.id}
            onClick={() => selectPart(pBoom.id, pBoom.focusPos)}
          />
        </group>

        {/* Shore hooks */}
        <group
          position={[
            0.78 + pHooks.explodeOffset[0] * ex,
            -0.55 + pHooks.explodeOffset[1] * ex,
            pHooks.explodeOffset[2] * ex,
          ]}
          onClick={(e) => {
            e.stopPropagation();
            selectPart(pHooks.id, pHooks.focusPos);
          }}
        >
          <DynamicTubeLine
            points={[
              [-0.03, 0.17, 0],
              [0.2, -0.1, 0],
            ]}
            radius={0.013}
            color="#38bdf8"
          />
          <HookMesh
            position={[0.2, -0.35, 0]}
            scale={0.95}
            highlighted={selectedGearPartId === pHooks.id}
          />
          <LabelPin
            position={[0.45, -0.2, 0]}
            text="4. 长柄丸世钩"
            tone="amber"
            active={selectedGearPartId === pHooks.id}
            onClick={() => selectPart(pHooks.id, pHooks.focusPos)}
          />
        </group>
      </group>
    );
  }

  if (activeGearKit === 'lure') {
    const [pRod, pReel, pLeader, pBaits] = kit.parts;
    return (
      <group ref={groupRef}>
        <group
          position={[
            -0.95 + pRod.explodeOffset[0] * ex,
            0.95 + pRod.explodeOffset[1] * ex,
            pRod.explodeOffset[2] * ex,
          ]}
        >
          <RodMesh
            variant="lure"
            length={2.2}
            rotation={[0, 0, 0.24]}
            highlighted={selectedGearPartId === pRod.id}
            onClick={() => selectPart(pRod.id, pRod.focusPos)}
          />
          <LabelPin
            position={[-0.2, 0.26, 0]}
            text="1. 直柄路亚竿 (ML调)"
            active={selectedGearPartId === pRod.id}
            onClick={() => selectPart(pRod.id, pRod.focusPos)}
          />
        </group>

        <group
          position={[
            -1.25 + pReel.explodeOffset[0] * ex,
            0.55 + pReel.explodeOffset[1] * ex,
            0.05 + pReel.explodeOffset[2] * ex,
          ]}
        >
          <SpinningReelMesh
            scale={1.2}
            highlighted={selectedGearPartId === pReel.id}
            onClick={() => selectPart(pReel.id, pReel.focusPos)}
          />
          <LabelPin
            position={[0, -0.32, 0]}
            text="2. 2500~3000 纺车轮"
            active={selectedGearPartId === pReel.id}
            onClick={() => selectPart(pReel.id, pReel.focusPos)}
          />
        </group>

        <group
          position={[
            0.22 + pLeader.explodeOffset[0] * ex,
            0.35 + pLeader.explodeOffset[1] * ex,
            pLeader.explodeOffset[2] * ex,
          ]}
          onClick={(e) => {
            e.stopPropagation();
            selectPart(pLeader.id, pLeader.focusPos);
          }}
        >
          <DynamicTubeLine
            points={[
              [0, 0.65, 0],
              [0, 0.15, 0],
            ]}
            radius={0.016}
            color="#10b981"
          />
          <DynamicTubeLine
            points={[
              [0, 0.15, 0],
              [0, -0.25, 0],
            ]}
            radius={0.014}
            color="#38bdf8"
            opacity={0.8}
          />
          <SwivelSnapMesh
            position={[0, -0.3, 0]}
            scale={1.15}
            highlighted={selectedGearPartId === pLeader.id}
          />
          <LabelPin
            position={[0.45, 0.1, 0]}
            text="3. PE线 + 碳前导 + 别针"
            tone="teal"
            active={selectedGearPartId === pLeader.id}
            onClick={() => selectPart(pLeader.id, pLeader.focusPos)}
          />
        </group>

        <group
          position={[
            0.22 + pBaits.explodeOffset[0] * ex,
            -0.58 + pBaits.explodeOffset[1] * ex,
            pBaits.explodeOffset[2] * ex,
          ]}
        >
          <LureBaitClusterMesh
            highlighted={selectedGearPartId === pBaits.id}
            onClick={() => selectPart(pBaits.id, pBaits.focusPos)}
          />
          <LabelPin
            position={[0.55, 0.0, 0]}
            text="4. 米诺 / 铁板 / T尾软虫"
            tone="amber"
            active={selectedGearPartId === pBaits.id}
            onClick={() => selectPart(pBaits.id, pBaits.focusPos)}
          />
        </group>
      </group>
    );
  }

  if (activeGearKit === 'iso') {
    const [pRod, pStopper, pAbo, pSub, pHook] = kit.parts;
    return (
      <group ref={groupRef}>
        <group
          position={[
            -1.0 + pRod.explodeOffset[0] * ex,
            0.98 + pRod.explodeOffset[1] * ex,
            pRod.explodeOffset[2] * ex,
          ]}
        >
          <RodMesh
            variant="iso"
            length={2.55}
            rotation={[0, 0, 0.25]}
            highlighted={selectedGearPartId === pRod.id}
            onClick={() => selectPart(pRod.id, pRod.focusPos)}
          />
          <SpinningReelMesh position={[-0.45, -0.32, 0.05]} scale={1.0} />
          <LabelPin
            position={[-0.15, 0.3, 0]}
            text="1. 4.5~5.3m 矶钓竿 + 轮"
            active={selectedGearPartId === pRod.id}
            onClick={() => selectPart(pRod.id, pRod.focusPos)}
          />
        </group>

        <group
          position={[
            0.22 + pStopper.explodeOffset[0] * ex,
            0.92 + pStopper.explodeOffset[1] * ex,
            pStopper.explodeOffset[2] * ex,
          ]}
          onClick={(e) => {
            e.stopPropagation();
            selectPart(pStopper.id, pStopper.focusPos);
          }}
        >
          <DynamicTubeLine
            points={[
              [0, 0.35, 0],
              [0, -0.15, 0],
            ]}
            radius={0.014}
            color="#0284c7"
          />
          <mesh position={[0, 0.14, 0]}>
            <sphereGeometry args={[0.032, 10, 10]} />
            <meshStandardMaterial color="#ef4444" />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <sphereGeometry args={[0.036, 12, 10]} />
            <meshStandardMaterial
              color="#facc15"
              emissive={selectedGearPartId === pStopper.id ? '#f59e0b' : '#000000'}
              emissiveIntensity={0.4}
            />
          </mesh>
          <LabelPin
            position={[0.42, 0.1, 0]}
            text="2. 棉线结 + 半圆挡豆"
            active={selectedGearPartId === pStopper.id}
            onClick={() => selectPart(pStopper.id, pStopper.focusPos)}
          />
        </group>

        <group
          position={[
            0.22 + pAbo.explodeOffset[0] * ex,
            0.45 + pAbo.explodeOffset[1] * ex,
            pAbo.explodeOffset[2] * ex,
          ]}
        >
          <AboFloatMesh
            scale={1.35}
            highlighted={selectedGearPartId === pAbo.id}
            onClick={() => selectPart(pAbo.id, pAbo.focusPos)}
          />
          <LabelPin
            position={[0.42, 0.05, 0]}
            text="3. 阿波浮漂 (中通)"
            tone="amber"
            active={selectedGearPartId === pAbo.id}
            onClick={() => selectPart(pAbo.id, pAbo.focusPos)}
          />
        </group>

        <group
          position={[
            0.22 + pSub.explodeOffset[0] * ex,
            -0.2 + pSub.explodeOffset[1] * ex,
            pSub.explodeOffset[2] * ex,
          ]}
        >
          <SubFloatMesh
            scale={1.35}
            highlighted={selectedGearPartId === pSub.id}
            onClick={() => selectPart(pSub.id, pSub.focusPos)}
          />
          <SwivelSnapMesh position={[0, -0.22, 0]} scale={1.0} />
          <LabelPin
            position={[0.45, 0, 0]}
            text="4. 卡拉棒 + 水中漂"
            tone="teal"
            active={selectedGearPartId === pSub.id}
            onClick={() => selectPart(pSub.id, pSub.focusPos)}
          />
        </group>

        <group
          position={[
            0.22 + pHook.explodeOffset[0] * ex,
            -0.98 + pHook.explodeOffset[1] * ex,
            pHook.explodeOffset[2] * ex,
          ]}
          onClick={(e) => {
            e.stopPropagation();
            selectPart(pHook.id, pHook.focusPos);
          }}
        >
          <DynamicTubeLine
            points={[
              [0, 0.45, 0],
              [0.06, -0.15, 0],
            ]}
            radius={0.012}
            color="#38bdf8"
            opacity={0.78}
          />
          {/* Small split-shot weight */}
          <mesh position={[0.025, 0.16, 0]}>
            <sphereGeometry args={[0.036, 12, 12]} />
            <meshStandardMaterial color="#475569" metalness={0.7} />
          </mesh>
          <HookMesh
            position={[0.06, -0.38, 0]}
            scale={0.85}
            highlighted={selectedGearPartId === pHook.id}
          />
          <LabelPin
            position={[0.45, -0.1, 0]}
            text="5. 长碳子线 + 咬铅 + 钩"
            active={selectedGearPartId === pHook.id}
            onClick={() => selectPart(pHook.id, pHook.focusPos)}
          />
        </group>
      </group>
    );
  }

  // Tai hand-rod comparison kit
  const [pRod, pFloat, pLead, pHooks] = kit.parts;
  return (
    <group ref={groupRef}>
      <group
        position={[
          -0.9 + pRod.explodeOffset[0] * ex,
          0.95 + pRod.explodeOffset[1] * ex,
          pRod.explodeOffset[2] * ex,
        ]}
      >
        <RodMesh
          variant="tai"
          length={2.3}
          rotation={[0, 0, 0.18]}
          highlighted={selectedGearPartId === pRod.id}
          onClick={() => selectPart(pRod.id, pRod.focusPos)}
        />
        <LabelPin
          position={[-0.2, 0.25, 0]}
          text="1. 碳素手竿 (无轮)"
          active={selectedGearPartId === pRod.id}
          onClick={() => selectPart(pRod.id, pRod.focusPos)}
        />
      </group>

      <group
        position={[
          0.18 + pFloat.explodeOffset[0] * ex,
          0.5 + pFloat.explodeOffset[1] * ex,
          pFloat.explodeOffset[2] * ex,
        ]}
      >
        <BobberMesh
          scale={1.2}
          highlighted={selectedGearPartId === pFloat.id}
          onClick={() => selectPart(pFloat.id, pFloat.focusPos)}
        />
        <LabelPin
          position={[0.4, 0.15, 0]}
          text="2. 立式浮漂"
          tone="amber"
          active={selectedGearPartId === pFloat.id}
          onClick={() => selectPart(pFloat.id, pFloat.focusPos)}
        />
      </group>

      <group
        position={[
          0.18 + pLead.explodeOffset[0] * ex,
          -0.32 + pLead.explodeOffset[1] * ex,
          pLead.explodeOffset[2] * ex,
        ]}
        onClick={(e) => {
          e.stopPropagation();
          selectPart(pLead.id, pLead.focusPos);
        }}
      >
        <DynamicTubeLine
          points={[
            [0, 0.55, 0],
            [0, -0.35, 0],
          ]}
          radius={0.012}
          color="#0f172a"
        />
        <mesh>
          <cylinderGeometry args={[0.042, 0.042, 0.16, 14]} />
          <meshStandardMaterial
            color="#64748b"
            emissive={selectedGearPartId === pLead.id ? '#0284c7' : '#000000'}
            emissiveIntensity={0.4}
          />
        </mesh>
        <LabelPin
          position={[0.4, 0, 0]}
          text="3. 太空豆 + 铅皮座 (1~3g)"
          active={selectedGearPartId === pLead.id}
          onClick={() => selectPart(pLead.id, pLead.focusPos)}
        />
      </group>

      <group
        position={[
          0.18 + pHooks.explodeOffset[0] * ex,
          -0.95 + pHooks.explodeOffset[1] * ex,
          pHooks.explodeOffset[2] * ex,
        ]}
        onClick={(e) => {
          e.stopPropagation();
          selectPart(pHooks.id, pHooks.focusPos);
        }}
      >
        <SwivelSnapMesh position={[0, 0.25, 0]} scale={0.9} />
        <DynamicTubeLine
          points={[
            [0, 0.2, 0],
            [-0.18, -0.22, 0.05],
          ]}
          radius={0.01}
          color="#0d9488"
        />
        <DynamicTubeLine
          points={[
            [0, 0.2, 0],
            [0.2, -0.34, -0.05],
          ]}
          radius={0.01}
          color="#0d9488"
        />
        <HookMesh position={[-0.18, -0.4, 0.05]} scale={0.62} highlighted={selectedGearPartId === pHooks.id} />
        <HookMesh position={[0.2, -0.52, -0.05]} scale={0.62} highlighted={selectedGearPartId === pHooks.id} />
        <LabelPin
          position={[0.45, -0.25, 0]}
          text="4. 一长一短双子线钩"
          tone="teal"
          active={selectedGearPartId === pHooks.id}
          onClick={() => selectPart(pHooks.id, pHooks.focusPos)}
        />
      </group>
    </group>
  );
}
