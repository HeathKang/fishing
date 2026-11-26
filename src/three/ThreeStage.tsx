import { Suspense, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { CameraRig } from './CameraRig';
import { RotateCcw, Tag, MousePointerClick } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface ThreeStageProps {
  children: ReactNode;
}

export function ThreeStage({ children }: ThreeStageProps) {
  const showLabels = useAppStore((s) => s.showLabels);
  const toggleShowLabels = useAppStore((s) => s.toggleShowLabels);
  const resetLessonCamera = useAppStore((s) => s.resetLessonCamera);

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#f4f8fc] to-[#e6f0f8]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0.0, 1.85, 9.4], fov: 42, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#eef5fb']} />
        <fog attach="fog" args={['#eef5fb', 15, 32]} />

        <ambientLight intensity={0.55} />
        <hemisphereLight intensity={0.85} color="#ffffff" groundColor="#bfd7ea" />
        <directionalLight
          position={[5, 9, 6]}
          intensity={1.35}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
        />
        <directionalLight position={[-5, 4, -5]} intensity={0.45} color="#bae6fd" />

        {/* Subtle sea-blueprint floor grid */}
        <gridHelper args={[24, 24, '#bfd6ea', '#dbe8f4']} position={[0, -2.15, 0]} />

        <Suspense fallback={null}>{children}</Suspense>

        <CameraRig />
      </Canvas>

      {/* Top-right HUD quick tools */}
      <div className="pointer-events-none absolute right-3 top-3 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleShowLabels}
          className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-md transition ${
            showLabels
              ? 'border-sky-300 bg-white/90 text-sky-900 hover:bg-white'
              : 'border-slate-300 bg-slate-100/85 text-slate-600 hover:bg-white'
          }`}
        >
          <Tag className="h-3.5 w-3.5" />
          {showLabels ? '3D 标签：开' : '3D 标签：关'}
        </button>

        <button
          type="button"
          onClick={resetLessonCamera}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md transition hover:border-sky-300 hover:bg-white hover:text-sky-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          重置视角
        </button>
      </div>

      {/* Bottom-left interaction hint */}
      <div className="pointer-events-none absolute bottom-3 left-3 hidden items-center gap-1.5 rounded-full border border-sky-200/80 bg-white/85 px-3 py-1 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur-md sm:inline-flex">
        <MousePointerClick className="h-3.5 w-3.5 text-sky-600" />
        左键拖拽旋转 3D · 滚轮缩放 · 点击配件或标签聚焦详情
      </div>
    </div>
  );
}
