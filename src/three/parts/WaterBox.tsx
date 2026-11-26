import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SeaTerrainType } from '../../physics/seaRigPhysics';

interface WaterBoxProps {
  width?: number;
  height?: number;
  depth?: number;
  position?: [number, number, number];
  terrain?: SeaTerrainType;
  currentSpeed?: number;
  showCroakerBand?: boolean;
  waterColor?: string;
}

export function WaterBox({
  width = 5.2,
  height = 3.2,
  depth = 2.0,
  position = [0, 0, 0],
  terrain = 'sand',
  currentSpeed = 4,
  showCroakerBand = true,
  waterColor = '#38bdf8',
}: WaterBoxProps) {
  const particlesRef = useRef<THREE.Group>(null);
  const surfaceRef = useRef<THREE.Mesh>(null);

  const halfH = height / 2;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (surfaceRef.current) {
      surfaceRef.current.position.y = halfH + Math.sin(t * 1.8) * (currentSpeed > 0 ? 0.02 : 0.006);
    }
    if (particlesRef.current && currentSpeed > 0) {
      const children = particlesRef.current.children;
      const spd = 0.25 + currentSpeed * 0.12;
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i];
        const span = width - 0.5;
        const offset = ((t * spd + i * 0.63) % span) - span / 2;
        mesh.position.x = offset;
      }
    }
  });

  const rocks: [number, number, number, number][] = [
    [-1.4, -halfH + 0.14, 0.35, 0.24],
    [-0.5, -halfH + 0.18, -0.3, 0.3],
    [0.55, -halfH + 0.16, 0.2, 0.28],
    [1.35, -halfH + 0.2, -0.15, 0.32],
    [0.05, -halfH + 0.12, 0.48, 0.19],
  ];

  return (
    <group position={position}>
      {/* Seabed floor */}
      <mesh position={[0, -halfH - 0.04, 0]} receiveShadow>
        <boxGeometry args={[width, 0.1, depth]} />
        <meshStandardMaterial
          color={terrain === 'rock' ? '#64748b' : '#dfc39d'}
          roughness={0.92}
        />
      </mesh>

      {/* Rocky reef outcrops when terrain === 'rock' */}
      {terrain === 'rock' &&
        rocks.map(([rx, ry, rz, rScale], idx) => (
          <mesh key={idx} position={[rx, ry, rz]} scale={[1.3, 0.75, 1.0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[rScale, 0]} />
            <meshStandardMaterial color="#475569" roughness={0.88} />
          </mesh>
        ))}

      {/* Sandy seabed ripples when terrain === 'sand' */}
      {terrain === 'sand' &&
        [-1.6, -0.8, 0, 0.8, 1.6].map((sx, idx) => (
          <mesh key={idx} position={[sx, -halfH + 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.35, depth * 0.85]} />
            <meshStandardMaterial color="#d4b287" roughness={0.95} />
          </mesh>
        ))}

      {/* Golden Yellow Croaker feeding zone highlight (bottom 0.5~2m) */}
      {showCroakerBand && (
        <mesh position={[0, -halfH + 0.42, 0]}>
          <boxGeometry args={[width - 0.04, 0.8, depth - 0.04]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.11} depthWrite={false} />
        </mesh>
      )}

      {/* Translucent water body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshPhysicalMaterial
          color={waterColor}
          transparent
          opacity={0.14}
          roughness={0.15}
          depthWrite={false}
        />
      </mesh>

      {/* Animated top water surface plane */}
      <mesh ref={surfaceRef} position={[0, halfH, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial
          color={waterColor}
          transparent
          opacity={0.34}
          roughness={0.12}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Glass tank wireframe edge */}
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(width, height, depth)]} />
        <lineBasicMaterial color="#0284c7" transparent opacity={0.35} />
      </lineSegments>

      {/* Current flow streak indicators */}
      {currentSpeed > 0 && (
        <group ref={particlesRef}>
          {Array.from({ length: 10 }).map((_, idx) => (
            <mesh
              key={idx}
              position={[
                0,
                -halfH + 0.4 + ((idx % 4) / 4) * (height - 0.7),
                idx % 2 === 0 ? 0.35 : -0.35,
              ]}
              rotation={[0, 0, -Math.PI / 2]}
            >
              <coneGeometry args={[0.025, 0.16, 6]} />
              <meshBasicMaterial color="#0284c7" transparent opacity={0.5} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
