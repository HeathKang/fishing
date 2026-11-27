import { Suspense, type ReactNode } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  OrthographicCamera,
  PerspectiveCamera,
} from '@react-three/drei';
import { Box, Eye, RotateCcw, Tag } from 'lucide-react';
import { CameraRig } from './CameraRig';
import { useAppStore } from '../store/useAppStore';

interface ThreeStageProps {
  children: ReactNode;
}

export function ThreeStage({ children }: ThreeStageProps) {
  const showLabels = useAppStore((s) => s.showLabels);
  const toggleShowLabels = useAppStore((s) => s.toggleShowLabels);
  const resetSceneCamera = useAppStore((s) => s.resetSceneCamera);
  const camMode = useAppStore((s) => s.camMode);
  const setCamMode = useAppStore((s) => s.setCamMode);
  const activeMode = useAppStore((s) => s.activeMode);
  const timeOfDay = useAppStore((s) => s.timeOfDay);

  const isNight = activeMode === 'workbench' && timeOfDay === 'night';

  return (
    <div
      className={`relative h-full w-full overflow-hidden transition-colors duration-500 ${
        isNight ? 'drafting-stage-night' : 'drafting-stage-day'
      }`}
    >
      <Canvas
        shadows="variance"
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isNight ? 0.98 : 1.05,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
      >
        <OrthographicCamera
          makeDefault={camMode === 'ortho'}
          position={[5.4, 3.2, 8.6]}
          zoom={82}
          near={-30}
          far={60}
        />
        <PerspectiveCamera
          makeDefault={camMode === 'persp'}
          position={[5.4, 3.2, 8.6]}
          fov={36}
          near={0.1}
          far={60}
        />

        {/* Procedural Studio Environment Reflections (no external HDR requests) */}
        <Environment resolution={128} frames={1}>
          <color attach="background" args={[isNight ? '#0e1d33' : '#f4ecd9']} />
          <Lightformer
            form="rect"
            intensity={isNight ? 0.95 : 2.1}
            color={isNight ? '#7ab5e8' : '#ffffff'}
            scale={[10, 5, 1]}
            position={[0, 8, 2]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={isNight ? 0.5 : 1.15}
            color={isNight ? '#24c493' : '#fff0d6'}
            scale={[6, 6, 1]}
            position={[-7, 2, 5]}
            rotation={[0, Math.PI / 2.4, 0]}
          />
          <Lightformer
            form="rect"
            intensity={isNight ? 0.45 : 0.9}
            color="#a9d7eb"
            scale={[6, 5, 1]}
            position={[7, 3, -4]}
            rotation={[0, -Math.PI / 2.4, 0]}
          />
        </Environment>

        {/* Three-point museum-grade studio rig */}
        <ambientLight intensity={isNight ? 0.28 : 0.42} />
        <hemisphereLight
          intensity={isNight ? 0.42 : 0.68}
          color={isNight ? '#6aa7db' : '#fffdf8'}
          groundColor={isNight ? '#091525' : '#cfc2aa'}
        />
        <directionalLight
          position={[6.2, 10.5, 6.8]}
          intensity={isNight ? 0.72 : 1.48}
          color={isNight ? '#b5d6ff' : '#fffaf0'}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={28}
          shadow-camera-left={-7}
          shadow-camera-right={7}
          shadow-camera-top={7}
          shadow-camera-bottom={-7}
          shadow-bias={-0.0003}
          shadow-radius={4}
          shadow-blurSamples={8}
        />
        <directionalLight
          position={[-5.5, 4.2, -5.0]}
          intensity={isNight ? 0.38 : 0.52}
          color={isNight ? '#2dd4bf' : '#c6e5f5'}
        />

        {/* Soft architectural VSM floor shadow catcher */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.72, 0]} receiveShadow>
          <planeGeometry args={[28, 28]} />
          <shadowMaterial transparent opacity={isNight ? 0.34 : 0.16} color="#17243b" />
        </mesh>

        <Suspense fallback={null}>{children}</Suspense>

        <CameraRig />
      </Canvas>

      {/* Top-right compact camera & label HUD buttons (moves to second row on narrow viewports to avoid top nav overlap) */}
      <div className="pointer-events-none absolute right-2.5 top-14 z-20 flex flex-wrap items-center justify-end gap-1.5 lg:right-3 lg:top-3">
        <button
          type="button"
          onClick={() => setCamMode(camMode === 'ortho' ? 'persp' : 'ortho')}
          title="切换正交工程视图 / 透视视角"
          className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-md transition ${
            isNight
              ? 'border-sky-400/35 bg-slate-900/80 text-sky-100 hover:bg-slate-800/90'
              : 'border-slate-300/80 bg-white/88 text-slate-800 hover:bg-white'
          }`}
        >
          {camMode === 'ortho' ? (
            <>
              <Box className="h-3.5 w-3.5 text-teal-600" />
              正交视图
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5 text-sky-600" />
              透视视图
            </>
          )}
        </button>

        <button
          type="button"
          onClick={toggleShowLabels}
          className={`pointer-events-auto inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-md transition ${
            showLabels
              ? isNight
                ? 'border-teal-400/45 bg-teal-950/80 text-teal-100 hover:bg-teal-900/90'
                : 'border-teal-500/40 bg-white/88 text-teal-900 hover:bg-white'
              : isNight
              ? 'border-slate-600 bg-slate-900/75 text-slate-400 hover:text-slate-200'
              : 'border-slate-300/80 bg-slate-100/85 text-slate-500 hover:bg-white'
          }`}
        >
          <Tag className="h-3.5 w-3.5" />
          {showLabels ? '标注: 开' : '标注: 关'}
        </button>

        <button
          type="button"
          onClick={resetSceneCamera}
          className={`pointer-events-auto inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-md transition ${
            isNight
              ? 'border-slate-600 bg-slate-900/80 text-slate-200 hover:border-sky-400/60 hover:bg-slate-800'
              : 'border-slate-300/80 bg-white/88 text-slate-700 hover:border-slate-400 hover:bg-white'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          复位
        </button>
      </div>
    </div>
  );
}
