import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BaitId } from '../../data/fishingGuideData';
import { HookMesh } from './SeaRigParts';

interface BaitModelProps {
  baitId: BaitId;
  hookProgress: number; // 0..1
  flowTest?: boolean;
}

export function BaitAndHookModel({ baitId, hookProgress, flowTest = false }: BaitModelProps) {
  const doughRef = useRef<THREE.Mesh>(null);
  const puffRefs = useRef<(THREE.Mesh | null)[]>([]);

  const puffSeeds = useMemo(
    () =>
      Array.from({ length: 16 }).map((_, i) => ({
        phase: (i / 16) * Math.PI * 2,
        speed: 0.45 + (i % 4) * 0.14,
        yOff: ((i % 5) - 2) * 0.048,
        zOff: (((i * 3) % 5) - 2) * 0.042,
        size: 0.018 + (i % 3) * 0.011,
      })),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (baitId === 'dough' && doughRef.current) {
      if (flowTest) {
        const shrink = Math.max(0.32, 1 - ((t * 0.22) % 0.68));
        doughRef.current.scale.setScalar(shrink);
      } else {
        doughRef.current.scale.setScalar(1);
      }
    }
    if (baitId === 'dough' && flowTest) {
      for (let i = 0; i < puffSeeds.length; i++) {
        const m = puffRefs.current[i];
        if (!m) continue;
        const seed = puffSeeds[i];
        const frac = (t * seed.speed + seed.phase) % 1;
        m.position.set(
          0.22 + frac * 1.15,
          -0.1 + seed.yOff + Math.sin(t * 3.5 + seed.phase) * 0.025,
          seed.zOff
        );
        const fade = Math.sin(frac * Math.PI);
        m.scale.setScalar(Math.max(0.1, fade * 1.3));
      }
    }
  });

  // Slide vector moving the bait smoothly along the hook curve into seat
  const p = hookProgress;
  const slideOffsetX = (1 - p) * 0.92;
  const slideOffsetY = -(1 - p) * 0.42;

  const sauryGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.34, 0.06);
    s.quadraticCurveTo(-0.08, 0.095, 0.18, 0.048);
    s.lineTo(0.45, 0.0);
    s.lineTo(0.18, -0.052);
    s.quadraticCurveTo(-0.08, -0.095, -0.34, -0.06);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.032,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.008,
      bevelThickness: 0.008,
    });
  }, []);

  useEffect(() => () => sauryGeo.dispose(), [sauryGeo]);

  return (
    <group scale={2.1}>
      {/* Realistic Maruseigo Stainless Hook (proportionally matched) */}
      <HookMesh position={[0, -0.06, 0]} scale={1.12} color="#8b95a5" />

      {/* 1. Sandworm threaded along shank & curve */}
      {baitId === 'sandworm' && (
        <group position={[slideOffsetX, slideOffsetY, 0]}>
          {[
            { x: 0.02, y: 0.25, r: 0.044, c: '#a6503a' },
            { x: 0.02, y: 0.12, r: 0.046, c: '#b85b43' },
            { x: 0.06, y: -0.02, r: 0.045, c: '#a6503a' },
            { x: 0.16, y: -0.1, r: 0.042, c: '#b85b43' },
            { x: 0.29, y: -0.08, r: 0.038, c: '#c46a4f' },
            { x: 0.42, y: -0.04, r: 0.031, c: '#cf795c' },
            { x: 0.54, y: -0.01, r: 0.022, c: '#d98a6f' },
          ].map((seg, i) => (
            <mesh key={i} position={[seg.x, seg.y, 0]} castShadow>
              <sphereGeometry args={[seg.r, 12, 10]} />
              <meshStandardMaterial color={seg.c} roughness={0.34} />
            </mesh>
          ))}
        </group>
      )}

      {/* 2. Fresh Peeled Shrimp Threaded Along Hook Curve */}
      {baitId === 'shrimp' && (
        <group position={[slideOffsetX, slideOffsetY, 0]} rotation={[0, 0, 0.2]}>
          {[
            { x: 0.05, y: 0.04, s: [0.062, 0.052, 0.044] as [number, number, number], c: '#f6b898' },
            { x: 0.14, y: -0.06, s: [0.058, 0.048, 0.041] as [number, number, number], c: '#fbd1ba' },
            { x: 0.24, y: -0.09, s: [0.05, 0.042, 0.037] as [number, number, number], c: '#f6b898' },
            { x: 0.34, y: -0.05, s: [0.04, 0.035, 0.03] as [number, number, number], c: '#fcdecb' },
          ].map((seg, i) => (
            <mesh key={i} position={[seg.x, seg.y, 0]} scale={seg.s} castShadow>
              <sphereGeometry args={[1, 14, 12]} />
              <meshStandardMaterial color={seg.c} roughness={0.28} />
            </mesh>
          ))}
          <mesh position={[0.41, -0.01, 0]} rotation={[0, 0, -0.45]}>
            <coneGeometry args={[0.026, 0.09, 6]} />
            <meshStandardMaterial color="#d8684e" roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* 3. Silver-Skinned Saury Fillet / Tough Squid Strip */}
      {baitId === 'saury_squid' && (
        <group position={[slideOffsetX * 0.8 + 0.16, slideOffsetY * 0.6 - 0.04, -0.014]} rotation={[0, 0, -0.18]}>
          {/* Pearly inner flesh */}
          <mesh geometry={sauryGeo} castShadow>
            <meshStandardMaterial color="#f4efe6" roughness={0.34} />
          </mesh>
          {/* Mirror silver outer skin (irresistible to night hairtail!) */}
          <mesh position={[-0.02, 0, 0.035]} scale={[0.92, 0.85, 0.25]}>
            <boxGeometry args={[0.58, 0.11, 0.02]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.14} />
          </mesh>
        </group>
      )}

      {/* 4. Freshwater Powder Dough Ball + Dissolving Flour Cloud Plumes */}
      {baitId === 'dough' && (
        <group position={[slideOffsetX * 0.5, slideOffsetY * 0.5, 0]}>
          <mesh ref={doughRef} position={[0.17, -0.1, 0]} castShadow>
            <sphereGeometry args={[0.11, 18, 16]} />
            <meshStandardMaterial color="#e6c47e" roughness={0.9} />
          </mesh>
          {flowTest &&
            puffSeeds.map((seed, i) => (
              <mesh
                key={i}
                ref={(el) => {
                  puffRefs.current[i] = el;
                }}
                position={[0.25 + i * 0.06, -0.1 + seed.yOff, seed.zOff]}
              >
                <sphereGeometry args={[seed.size, 8, 8]} />
                <meshStandardMaterial
                  color="#f5e6bf"
                  roughness={0.95}
                  transparent
                  opacity={0.72}
                />
              </mesh>
            ))}
        </group>
      )}
    </group>
  );
}
