import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BaitId } from '../../data/fishingGuideData';
import { LabelPin } from './LabelPin';

interface BaitAndHookModelsProps {
  baitId: BaitId;
  progress: number; // 0..1 hook-threading progress
}

export function BaitAndHookModels({ baitId, progress }: BaitAndHookModelsProps) {
  const tailWaveRef = useRef<THREE.Mesh>(null);

  // Oversized reference hook for clarity
  const hookGeo = useMemo(() => {
    const pts = [
      new THREE.Vector3(-0.15, 0.95, 0),
      new THREE.Vector3(-0.15, 0.1, 0),
      new THREE.Vector3(-0.08, -0.38, 0),
      new THREE.Vector3(0.18, -0.56, 0),
      new THREE.Vector3(0.48, -0.36, 0),
      new THREE.Vector3(0.55, 0.02, 0),
      new THREE.Vector3(0.48, 0.22, 0),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 54, 0.045, 12, false);
  }, []);

  // Threading animation offset: starts below-right, slides along bend & up shank
  const threadShiftY = (1 - progress) * -0.95;
  const threadShiftX = (1 - progress) * 0.75;

  // Dynamic sandworm curve along the hook
  const sandwormGeo = useMemo(() => {
    const p = progress;
    const startX = 0.55 + (1 - p) * 0.8;
    const pts = [
      new THREE.Vector3(-0.15 + (1 - p) * 0.5, 0.52 * p - 0.1 * (1 - p), 0),
      new THREE.Vector3(-0.14 + (1 - p) * 0.55, -0.15, 0.02),
      new THREE.Vector3(0.16 + (1 - p) * 0.55, -0.54, 0),
      new THREE.Vector3(startX, -0.25, 0),
      new THREE.Vector3(startX + 0.35, 0.05, 0.08),
      new THREE.Vector3(startX + 0.72, -0.08, -0.05),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 48, 0.095, 12, false);
  }, [progress]);

  // Dynamic shrimp meat arch
  const shrimpGeo = useMemo(() => {
    const p = progress;
    const ox = (1 - p) * 0.75;
    const oy = (1 - p) * -0.6;
    const pts = [
      new THREE.Vector3(-0.05 + ox, -0.22 + oy, 0),
      new THREE.Vector3(0.14 + ox, -0.56 + oy, 0),
      new THREE.Vector3(0.45 + ox, -0.34 + oy, 0),
      new THREE.Vector3(0.52 + ox, 0.04 + oy, 0),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 32, 0.135, 14, false);
  }, [progress]);

  useFrame(({ clock }) => {
    if (tailWaveRef.current) {
      tailWaveRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 3.2) * 0.1;
    }
  });

  return (
    <group position={[-0.1, 0, 0]}>
      {/* Main Line entering eye */}
      <mesh position={[-0.15, 1.38, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.75, 10]} />
        <meshStandardMaterial color="#0284c7" />
      </mesh>

      {/* Hook eye */}
      <mesh position={[-0.15, 1.0, 0]}>
        <torusGeometry args={[0.085, 0.032, 10, 20]} />
        <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Oversized Hook body */}
      <mesh geometry={hookGeo} castShadow>
        <meshStandardMaterial color="#64748b" metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Glowing Tip indicator */}
      <mesh position={[0.48, 0.22, 0]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.45} />
      </mesh>
      <LabelPin position={[0.68, 0.38, 0]} text="钩尖要微露！刺鱼才快" tone="rose" />

      {/* Bait Geometry */}
      {baitId === 'sandworm' && (
        <group>
          <mesh geometry={sandwormGeo} castShadow>
            <meshStandardMaterial color="#d97757" roughness={0.55} />
          </mesh>
          <LabelPin
            position={[-0.45, 0.55, 0]}
            text="1. 顺着钩柄往上穿紧防甩飞"
            tone="sky"
          />
          <LabelPin
            position={[0.95 + (1 - progress) * 0.6, -0.05, 0]}
            text="2. 尾巴留水里自然扭动诱鱼"
            tone="amber"
          />
        </group>
      )}

      {baitId === 'shrimp' && (
        <group>
          <mesh geometry={shrimpGeo} castShadow>
            <meshPhysicalMaterial
              color="#fb923c"
              roughness={0.35}
              transparent
              opacity={0.92}
            />
          </mesh>
          {/* Tail segment accent */}
          <mesh
            position={[0.54 + threadShiftX, 0.08 + threadShiftY * 0.6, 0]}
            rotation={[0, 0, -0.4]}
          >
            <coneGeometry args={[0.1, 0.25, 6]} />
            <meshStandardMaterial color="#fed7aa" roughness={0.45} />
          </mesh>
          <LabelPin
            position={[0.15 + threadShiftX * 0.5, -0.78 + threadShiftY * 0.5, 0]}
            text="从虾背弧线贯穿，肉紧不掉"
            tone="amber"
          />
        </group>
      )}

      {baitId === 'squid' && (
        <group ref={tailWaveRef} position={[0.5 + threadShiftX, -0.15 + threadShiftY, 0]}>
          <mesh position={[0.48, -0.06, 0]} rotation={[0, 0, -0.18]} castShadow>
            <boxGeometry args={[1.25, 0.26, 0.06]} />
            <meshPhysicalMaterial
              color="#f8fafc"
              roughness={0.25}
              transparent
              opacity={0.93}
            />
          </mesh>
          {/* Pierced hole ring highlight */}
          <mesh position={[-0.02, 0.04, 0]}>
            <torusGeometry args={[0.075, 0.018, 8, 16]} />
            <meshStandardMaterial color="#0284c7" />
          </mesh>
          <LabelPin position={[0.75, 0.28, 0]} text="单穿一头，白条长尾随流摆动" tone="teal" />
        </group>
      )}

      {baitId === 'dough' && (
        <group position={[0.3 + threadShiftX * 0.8, -0.32 + threadShiftY * 0.7, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.32, 20, 16]} />
            <meshStandardMaterial color="#facc15" roughness={0.85} />
          </mesh>
          <LabelPin position={[0.35, -0.45, 0]} text="静水台钓搓饵：入水会雾化散开" tone="amber" />
        </group>
      )}
    </group>
  );
}
