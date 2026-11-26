import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FishModelProps {
  basePos: [number, number, number];
  color?: string;
  bellyColor?: string;
  scale?: number;
  swimSpeed?: number;
  swimRange?: number;
  phaseOffset?: number;
  direction?: 1 | -1;
}

/**
 * Procedural Yellow Croaker / Fish silhouette with subtle tail oscillation.
 */
export function FishModel({
  basePos,
  color = '#eab308',
  bellyColor = '#fef9c3',
  scale = 1,
  swimSpeed = 1.1,
  swimRange = 0.25,
  phaseOffset = 0,
  direction = -1,
}: FishModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * swimSpeed + phaseOffset;
    if (groupRef.current) {
      groupRef.current.position.x = basePos[0] + Math.sin(t * 0.7) * swimRange;
      groupRef.current.position.y = basePos[1] + Math.sin(t * 1.4) * 0.035;
      groupRef.current.rotation.y = (direction === -1 ? Math.PI : 0) + Math.cos(t * 0.7) * 0.08;
    }
    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 6.5) * 0.35;
    }
  });

  return (
    <group ref={groupRef} position={basePos} scale={scale}>
      {/* Main body */}
      <mesh scale={[1.8, 0.72, 0.45]} castShadow>
        <sphereGeometry args={[0.14, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.15} />
      </mesh>
      {/* Golden-white belly */}
      <mesh position={[0, -0.04, 0]} scale={[1.5, 0.42, 0.38]}>
        <sphereGeometry args={[0.12, 12, 10]} />
        <meshStandardMaterial color={bellyColor} roughness={0.4} />
      </mesh>
      {/* Dorsal fin */}
      <mesh position={[-0.02, 0.1, 0]} rotation={[0, 0, -0.25]}>
        <coneGeometry args={[0.055, 0.14, 4]} />
        <meshStandardMaterial color="#ca8a04" roughness={0.5} />
      </mesh>
      {/* Eyes */}
      <mesh position={[0.16, 0.025, 0.045]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.16, 0.025, -0.045]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Tail fin */}
      <mesh ref={tailRef} position={[-0.26, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.085, 0.15, 3]} />
        <meshStandardMaterial color="#d97706" roughness={0.45} />
      </mesh>
    </group>
  );
}
