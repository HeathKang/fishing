import { WaterBox } from '../parts/WaterBox';
import { FishModel } from '../parts/FishSchool';
import { DynamicTubeLine } from '../parts/DynamicTubeLine';
import { LabelPin } from '../parts/LabelPin';
import {
  RodMesh,
  SpinningReelMesh,
  CounterDrumReelMesh,
  TeardropSinkerMesh,
  BobberMesh,
} from '../parts/SeaRigParts';
import { useAppStore } from '../../store/useAppStore';

/**
 * Lesson 1: 3-column underwater cross-section comparing
 * 1) Boat sea fishing for Yellow Croaker (deep water, vertical drop, bottom layer)
 * 2) Shore sea fishing (angled cast past nearshore rocks)
 * 3) Tai freshwater pond (still water, float on surface)
 */
export function UnderwaterWorldScene() {
  const worldFocus = useAppStore((s) => s.worldFocus);
  const setWorldFocus = useAppStore((s) => s.setWorldFocus);

  return (
    <group>
      {/* 1. LEFT: BOAT FISHING FOR YELLOW CROAKER */}
      <group position={[-2.35, 0, 0]}>
        {/* Mini boat hull silhouette at water surface */}
        <mesh position={[-0.35, 1.48, 0]} castShadow>
          <boxGeometry args={[1.3, 0.22, 0.85]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        <mesh position={[-0.35, 1.38, 0]}>
          <boxGeometry args={[1.15, 0.08, 0.75]} />
          <meshStandardMaterial color="#0284c7" roughness={0.5} />
        </mesh>

        <RodMesh variant="boat" length={1.2} position={[-0.1, 1.72, 0]} rotation={[0, 0, 0.25]} />
        <CounterDrumReelMesh position={[-0.3, 1.65, 0.06]} />

        <WaterBox
          width={2.0}
          height={2.6}
          depth={1.4}
          position={[0, 0, 0]}
          terrain="sand"
          currentSpeed={5}
          showCroakerBand
        />

        {/* Vertical rig with slight current bow */}
        <DynamicTubeLine
          points={[
            [0.52, 1.88, 0],
            [0.52, 1.3, 0],
            [0.64, 0.1, 0],
            [0.72, -1.12, 0],
          ]}
          radius={0.014}
          color="#10b981"
        />
        <TeardropSinkerMesh position={[0.72, -1.16, 0]} grams={120} />

        {/* 3 string hooks */}
        {[-0.35, -0.65, -0.92].map((hy, idx) => (
          <group key={idx}>
            <DynamicTubeLine
              points={[
                [0.65 + idx * 0.02, hy, 0],
                [0.88 + idx * 0.02, hy - 0.04, 0],
              ]}
              radius={0.01}
              color="#0284c7"
            />
            <mesh position={[0.9 + idx * 0.02, hy - 0.04, 0]}>
              <sphereGeometry args={[0.038, 10, 10]} />
              <meshStandardMaterial color="#fb7185" />
            </mesh>
          </group>
        ))}

        {/* Yellow croaker school near bottom */}
        <FishModel basePos={[0.05, -0.96, 0.2]} scale={0.78} phaseOffset={0} />
        <FishModel basePos={[-0.35, -0.78, -0.2]} scale={0.68} phaseOffset={1.5} />

        <LabelPin
          position={[0, 1.98, 0]}
          text="① 船钓黄鱼（主力）"
          active={worldFocus === 'boat'}
          tone="sky"
          onClick={() => setWorldFocus('boat')}
        />
        <LabelPin
          position={[0.1, -0.82, 0.4]}
          text="黄鱼贴底 0.5~2m 活动"
          tone="amber"
        />
      </group>

      {/* 2. CENTER: SHORE / BREAKWATER FISHING */}
      <group position={[0.0, 0, 0]}>
        {/* Breakwater / concrete jetty ledge */}
        <mesh position={[-0.72, 1.36, 0]} castShadow>
          <boxGeometry args={[0.68, 0.6, 1.25]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.85} />
        </mesh>
        <RodMesh variant="shore" length={1.45} position={[-0.45, 1.8, 0]} rotation={[0, 0, 0.42]} />
        <SpinningReelMesh position={[-0.78, 1.56, 0.08]} scale={0.65} />

        <WaterBox
          width={2.0}
          height={2.6}
          depth={1.4}
          position={[0, 0, 0]}
          terrain="rock"
          currentSpeed={4}
          showCroakerBand
        />

        {/* Angled shore cast line past rocks */}
        <DynamicTubeLine
          points={[
            [0.18, 2.08, 0],
            [0.38, 1.3, 0],
            [0.62, -0.1, 0],
            [0.72, -1.14, 0],
          ]}
          radius={0.014}
          color="#0284c7"
        />
        <TeardropSinkerMesh position={[0.72, -1.16, 0]} grams={60} />

        <FishModel basePos={[0.15, -0.88, 0.15]} scale={0.72} phaseOffset={2.1} />

        <LabelPin
          position={[0, 1.98, 0]}
          text="② 岸钓远投（随缘）"
          active={worldFocus === 'shore'}
          tone="teal"
          onClick={() => setWorldFocus('shore')}
        />
        <LabelPin position={[0.15, -1.15, -0.2]} text="近岸乱石易挂底" tone="rose" />
      </group>

      {/* 3. RIGHT: TAI FRESHWATER FLOAT FISHING */}
      <group position={[2.35, 0, 0]}>
        <RodMesh variant="tai" length={1.4} position={[-0.48, 1.78, 0]} rotation={[0, 0, 0.22]} />

        <WaterBox
          width={2.0}
          height={2.6}
          depth={1.4}
          position={[0, 0, 0]}
          terrain="sand"
          currentSpeed={0}
          showCroakerBand={false}
          waterColor="#2dd4bf"
        />

        <BobberMesh position={[0.25, 1.28, 0]} scale={0.8} />
        <DynamicTubeLine
          points={[
            [0.18, 1.93, 0],
            [0.25, 1.25, 0],
            [0.25, 0.9, 0],
            [0.25, -0.35, 0],
          ]}
          radius={0.011}
          color="#0f172a"
        />
        {/* Sublines */}
        <DynamicTubeLine
          points={[
            [0.25, -0.35, 0],
            [0.14, -1.02, 0.06],
          ]}
          radius={0.009}
          color="#0d9488"
        />
        <DynamicTubeLine
          points={[
            [0.25, -0.35, 0],
            [0.36, -1.24, -0.06],
          ]}
          radius={0.009}
          color="#0d9488"
        />
        <FishModel
          basePos={[-0.2, -1.05, 0]}
          color="#94a3b8"
          bellyColor="#f1f5f9"
          scale={0.65}
          swimSpeed={0.8}
        />

        <LabelPin
          position={[0, 1.98, 0]}
          text="③ 台钓静水（对比）"
          active={worldFocus === 'tai'}
          tone="amber"
          onClick={() => setWorldFocus('tai')}
        />
        <LabelPin position={[0.35, 1.48, 0]} text="无风浪才用浮漂" tone="amber" />
      </group>
    </group>
  );
}
