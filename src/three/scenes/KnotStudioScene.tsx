import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAppStore } from '../../store/useAppStore';
import { sampleKnotCurves, KNOT_METADATA } from '../../physics/knotCurves';
import { DynamicTubeLine } from '../parts/DynamicTubeLine';
import { SwivelSnapMesh, HookMesh } from '../parts/SeaRigParts';
import { LabelPin } from '../parts/LabelPin';

export function KnotStudioScene() {
  const activeKnotId = useAppStore((s) => s.activeKnotId);
  const knotProgress = useAppStore((s) => s.knotProgress);
  const knotPlaying = useAppStore((s) => s.knotPlaying);
  const setKnotProgress = useAppStore((s) => s.setKnotProgress);

  useFrame((_, delta) => {
    if (!knotPlaying) return;
    const next = knotProgress + delta * 0.14;
    setKnotProgress(next > 1.08 ? 0 : Math.min(1, next));
  });

  const knotOut = useMemo(
    () => sampleKnotCurves(activeKnotId, knotProgress),
    [activeKnotId, knotProgress]
  );

  const stepInfo = KNOT_METADATA[activeKnotId].steps[knotOut.activeStepIndex];

  return (
    <group>
      {/* Inspection backdrop disc */}
      <mesh position={[0, -1.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.1, 48]} />
        <meshStandardMaterial color="#e6f0fa" roughness={0.9} />
      </mesh>

      {/* Reference hardware depending on knot type */}
      {(activeKnotId === 'clinch' || activeKnotId === 'palomar') && (
        <group position={[1.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <SwivelSnapMesh scale={3.1} />
          <LabelPin position={[0, -0.45, 0]} text="八字环 / 路亚别针孔" tone="sky" />
        </group>
      )}

      {activeKnotId === 'snell' && (
        <group position={[-0.35, -0.02, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <HookMesh scale={2.45} />
          <LabelPin position={[0.3, 0.55, 0]} text="鱼钩钩柄" tone="sky" />
        </group>
      )}

      {/* Primary line (High-contrast Ocean Blue or PE Emerald) */}
      <DynamicTubeLine
        points={knotOut.primaryCurve}
        radius={0.032}
        color={activeKnotId === 'alberto' ? '#10b981' : '#0284c7'}
        tubularSegments={56}
        radialSegments={8}
      />

      {/* Secondary line for PE-to-Carbon leader knot */}
      {knotOut.secondaryCurve && (
        <DynamicTubeLine
          points={knotOut.secondaryCurve}
          radius={0.032}
          color="#0284c7"
          tubularSegments={48}
          radialSegments={8}
        />
      )}

      {/* Glowing focus bead indicating where the current step happens */}
      <mesh position={knotOut.highlightPoint}>
        <sphereGeometry args={[0.062, 16, 16]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={0.65}
        />
      </mesh>
      <LabelPin
        position={[
          knotOut.highlightPoint[0],
          knotOut.highlightPoint[1] + 0.34,
          knotOut.highlightPoint[2],
        ]}
        text={stepInfo.title}
        tone="amber"
      />
    </group>
  );
}
