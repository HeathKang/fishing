import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useAppStore } from '../store/useAppStore';

export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const cameraPreset = useAppStore((s) => s.cameraPreset);

  const desiredPos = useRef(new THREE.Vector3(...cameraPreset.position));
  const desiredTarget = useRef(new THREE.Vector3(...cameraPreset.target));
  const isTransitioning = useRef(true);

  useEffect(() => {
    desiredPos.current.set(...cameraPreset.position);
    desiredTarget.current.set(...cameraPreset.target);
    isTransitioning.current = true;
  }, [cameraPreset]);

  useFrame((_, delta) => {
    const ctrl = controlsRef.current;
    if (!ctrl || !isTransitioning.current) return;

    const step = Math.min(1, delta * 5.2);
    camera.position.lerp(desiredPos.current, step);
    ctrl.target.lerp(desiredTarget.current, step);
    ctrl.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.025 &&
      ctrl.target.distanceTo(desiredTarget.current) < 0.025
    ) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={1.8}
      maxDistance={15}
      maxPolarAngle={Math.PI * 0.49}
      onStart={() => {
        // Yield immediately when user manually drags/zooms
        isTransitioning.current = false;
      }}
    />
  );
}
