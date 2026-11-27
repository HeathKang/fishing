import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  KNOT_METADATA,
  sampleGuidePoint,
  sampleKnotCurves,
  type KnotId,
} from '../../physics/knotCurves';
import { useAppStore } from '../../store/useAppStore';
import { DynamicTubeLine } from '../parts/DynamicTubeLine';
import { SwivelSnapMesh, HookMesh } from '../parts/SeaRigParts';
import { LabelPin } from '../parts/LabelPin';

const KNOT_VISUAL_CFG: Record<
  KnotId,
  {
    mainColor: string;
    tagColor: string;
    mainLabel: string;
    tagLabel: string;
    hardware: 'swivel' | 'hook' | 'ring' | 'none';
  }
> = {
  alberto: {
    mainColor: '#149895',
    tagColor: '#0284c7',
    mainLabel: 'PE 主线',
    tagLabel: '碳素前导',
    hardware: 'none',
  },
  clinch: {
    mainColor: '#0284c7',
    tagColor: '#f59e0b',
    mainLabel: '蓝色主线',
    tagLabel: '橙色绕线头',
    hardware: 'swivel',
  },
  palomar: {
    mainColor: '#149895',
    tagColor: '#e11d48',
    mainLabel: '双折 PE 主线',
    tagLabel: '线头穿套圈',
    hardware: 'swivel',
  },
  dropper: {
    mainColor: '#24304a',
    tagColor: '#149895',
    mainLabel: '串钩主干线',
    tagLabel: '垂直分支环',
    hardware: 'ring',
  },
  snell: {
    mainColor: '#0284c7',
    tagColor: '#f97316',
    mainLabel: '碳素手竿线',
    tagLabel: '贴柄绕线头',
    hardware: 'hook',
  },
};

export function KnotStudioScene() {
  const activeKnotId = useAppStore((s) => s.activeKnotId);
  const knotProgress = useAppStore((s) => s.knotProgress);
  const knotPlaying = useAppStore((s) => s.knotPlaying);
  const setKnotProgress = useAppStore((s) => s.setKnotProgress);
  const setCameraPreset = useAppStore((s) => s.setCameraPreset);

  const meta = KNOT_METADATA[activeKnotId];
  const cfg = KNOT_VISUAL_CFG[activeKnotId];
  const arrowRef = useRef<THREE.Mesh>(null);
  const accumRef = useRef(0);

  const curves = useMemo(
    () => sampleKnotCurves(activeKnotId, knotProgress),
    [activeKnotId, knotProgress]
  );

  useEffect(() => {
    const step = meta.steps[curves.activeStepIndex];
    if (step?.cameraPos) {
      setCameraPreset(step.cameraPos, [0, 0, 0]);
    }
  }, [activeKnotId, curves.activeStepIndex, meta.steps, setCameraPreset]);

  useEffect(() => {
    if (!knotPlaying) return;
    const timer = window.setInterval(() => {
      const cur = useAppStore.getState().knotProgress;
      const next = cur + 0.012;
      setKnotProgress(next >= 1 ? 0.05 : next);
    }, 50);
    return () => window.clearInterval(timer);
  }, [knotPlaying, setKnotProgress]);

  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tanVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const arrow = arrowRef.current;
    if (!arrow || curves.guidePath.length < 2) return;
    accumRef.current = (accumRef.current + delta * 0.45) % 1;
    const sample = sampleGuidePoint(curves.guidePath, accumRef.current);
    arrow.position.set(sample.pos[0], sample.pos[1], sample.pos[2]);
    tanVec.set(sample.tangent[0], sample.tangent[1], sample.tangent[2]);
    if (tanVec.lengthSq() > 0.0001) {
      tanVec.normalize();
      arrow.quaternion.setFromUnitVectors(upVec, tanVec);
    }
  });

  const primaryEnd = curves.primaryCurve[curves.primaryCurve.length - 1] ?? [0, 0, 0];
  const secondaryCurve = curves.secondaryCurve ?? curves.primaryCurve;
  const secondaryEnd = secondaryCurve[secondaryCurve.length - 1] ?? [0, 0, 0];

  return (
    <group>
      <mesh position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.95, 48]} />
        <meshStandardMaterial color="#ebe2d2" roughness={0.86} />
      </mesh>
      <mesh position={[0, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.88, 1.95, 48]} />
        <meshBasicMaterial color="#149895" transparent opacity={0.4} />
      </mesh>

      <DynamicTubeLine
        points={curves.primaryCurve}
        radius={0.045}
        color={cfg.mainColor}
        tubularSegments={84}
        radialSegments={10}
      />

      {curves.secondaryCurve && (
        <DynamicTubeLine
          points={curves.secondaryCurve}
          radius={0.036}
          color={cfg.tagColor}
          tubularSegments={84}
          radialSegments={10}
        />
      )}

      {curves.guidePath.length >= 2 && (
        <mesh ref={arrowRef} castShadow>
          <coneGeometry args={[0.072, 0.18, 12]} />
          <meshStandardMaterial color="#e11d48" emissive="#fb7185" emissiveIntensity={0.45} />
        </mesh>
      )}

      {cfg.hardware === 'swivel' && <SwivelSnapMesh position={[-0.95, 0, 0]} scale={1.75} />}
      {cfg.hardware === 'hook' && (
        <HookMesh position={[-0.85, -0.3, 0]} rotation={[0, 0, -0.3]} scale={1.85} />
      )}
      {cfg.hardware === 'ring' && (
        <mesh position={[0.05, 0.35, 0]}>
          <torusGeometry args={[0.3, 0.04, 12, 28]} />
          <meshStandardMaterial color="#c4933f" metalness={0.78} roughness={0.22} />
        </mesh>
      )}

      <LabelPin position={[primaryEnd[0], primaryEnd[1] + 0.25, primaryEnd[2]]} text={cfg.mainLabel} tone="teal" compact />
      {curves.secondaryCurve && (
        <LabelPin position={[secondaryEnd[0], secondaryEnd[1] - 0.22, secondaryEnd[2]]} text={cfg.tagLabel} tone="amber" compact />
      )}
    </group>
  );
}
