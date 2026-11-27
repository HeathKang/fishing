import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useAppStore } from '../store/useAppStore';

export function computeResponsiveOrthoZoom(
  width: number,
  height: number,
  mode: 'workbench' | 'components' | 'reference',
  componentsTab: 'rigs' | 'bait' | 'knots'
): number {
  const isDesktopSplit = width >= 1024;
  const effectiveW = isDesktopSplit ? width - 360 : width;
  const baseScale = Math.min(112, Math.max(46, Math.min(effectiveW / 7.8, height / 5.7)));
  if (mode === 'components') {
    if (componentsTab === 'bait') return baseScale * 1.45;
    if (componentsTab === 'knots') return baseScale * 1.32;
    return baseScale * 1.1;
  }
  if (mode === 'reference') {
    return baseScale * 0.96;
  }
  return baseScale;
}

export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();
  const cameraPreset = useAppStore((s) => s.cameraPreset);
  const camMode = useAppStore((s) => s.camMode);
  const activeMode = useAppStore((s) => s.activeMode);
  const componentsTab = useAppStore((s) => s.componentsTab);

  const computeFramedOffset = (w: number, h: number): [number, number] => {
    if (w >= 1024) {
      // Shift target + camera left so the floating 360px inspector drawer never covers the hero model
      return [-1.35, -0.05];
    }
    if (h > w) {
      // Pure vertical pan downward in world space so 3D scene frames cleanly above mobile bottom drawer
      return [0, -2.15];
    }
    return [0, -0.55];
  };

  const [initOx, initOy] = computeFramedOffset(size.width, size.height);
  const desiredPos = useRef(
    new THREE.Vector3(
      cameraPreset.position[0] + initOx,
      cameraPreset.position[1] + initOy,
      cameraPreset.position[2]
    )
  );
  const desiredTarget = useRef(
    new THREE.Vector3(
      cameraPreset.target[0] + initOx,
      cameraPreset.target[1] + initOy,
      cameraPreset.target[2]
    )
  );
  const desiredZoom = useRef(
    computeResponsiveOrthoZoom(size.width, size.height, activeMode, componentsTab)
  );
  const isTransitioning = useRef(true);

  useEffect(() => {
    const [ox, oy] = computeFramedOffset(size.width, size.height);
    desiredPos.current.set(
      cameraPreset.position[0] + ox,
      cameraPreset.position[1] + oy,
      cameraPreset.position[2]
    );
    desiredTarget.current.set(
      cameraPreset.target[0] + ox,
      cameraPreset.target[1] + oy,
      cameraPreset.target[2]
    );
    desiredZoom.current = computeResponsiveOrthoZoom(
      size.width,
      size.height,
      activeMode,
      componentsTab
    );
    isTransitioning.current = true;
  }, [cameraPreset, camMode, size.width, size.height, activeMode, componentsTab]);

  useFrame((_, delta) => {
    const ctrl = controlsRef.current;
    if (!ctrl || !isTransitioning.current) return;

    const step = Math.min(1, delta * 5.6);
    camera.position.lerp(desiredPos.current, step);
    ctrl.target.lerp(desiredTarget.current, step);

    let zoomSettled = true;
    if ((camera as THREE.OrthographicCamera).isOrthographicCamera) {
      const ortho = camera as THREE.OrthographicCamera;
      ortho.zoom = THREE.MathUtils.lerp(ortho.zoom, desiredZoom.current, step);
      ortho.updateProjectionMatrix();
      zoomSettled = Math.abs(ortho.zoom - desiredZoom.current) < 0.35;
    }

    ctrl.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.03 &&
      ctrl.target.distanceTo(desiredTarget.current) < 0.03 &&
      zoomSettled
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
      maxDistance={24}
      minZoom={30}
      maxZoom={260}
      maxPolarAngle={Math.PI * 0.495}
      onStart={() => {
        // Yield immediately when user manually drags/zooms
        isTransitioning.current = false;
      }}
    />
  );
}
