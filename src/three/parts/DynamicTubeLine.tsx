import { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../../physics/seaRigPhysics';

interface DynamicTubeLineProps {
  points: Vec3[];
  radius?: number;
  color?: string;
  opacity?: number;
  tubularSegments?: number;
  radialSegments?: number;
}

export function DynamicTubeLine({
  points,
  radius = 0.015,
  color = '#0284c7',
  opacity = 1,
  tubularSegments = 48,
  radialSegments = 8,
}: DynamicTubeLineProps) {
  const geometry = useMemo(() => {
    const vecs = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    if (vecs.length < 2) {
      vecs.push(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.1, 0));
    }
    const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.35);
    return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  }, [points, radius, tubularSegments, radialSegments]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={color}
        roughness={0.35}
        metalness={0.1}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}
