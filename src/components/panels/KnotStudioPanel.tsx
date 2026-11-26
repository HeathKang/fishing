import { Compass, Pause, Play, RotateCcw } from 'lucide-react';
import { KNOT_METADATA, sampleKnotCurves, type KnotId } from '../../physics/knotCurves';
import { useAppStore } from '../../store/useAppStore';

const KNOT_IDS: KnotId[] = ['alberto', 'clinch', 'palomar', 'dropper', 'snell'];

export function KnotStudioPanel() {
  const activeKnotId = useAppStore((s) => s.activeKnotId);
  const knotProgress = useAppStore((s) => s.knotProgress);
  const knotPlaying = useAppStore((s) => s.knotPlaying);
  const setActiveKnotId = useAppStore((s) => s.setActiveKnotId);
  const setKnotProgress = useAppStore((s) => s.setKnotProgress);
  const setKnotPlaying = useAppStore((s) => s.setKnotPlaying);
  const setCameraPreset = useAppStore((s) => s.setCameraPreset);

  const meta = KNOT_METADATA[activeKnotId];
  const { activeStepIndex } = sampleKnotCurves(activeKnotId, knotProgress);
  const currentStep = meta.steps[activeStepIndex];

  const alignStepCamera = (stepIdx: number) => {
    const cam = meta.steps[stepIdx]?.cameraPos;
    if (cam) {
      setCameraPreset(cam, [0, 0, 0]);
    }
  };

  return (
    <div className="space-y-4 text-xs text-slate-600">
      {/* Knot Tabs */}
      <div className="grid grid-cols-2 gap-1.5">
        {KNOT_IDS.map((id) => {
          const k = KNOT_METADATA[id];
          const active = id === activeKnotId;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveKnotId(id)}
              className={`rounded-xl border p-2 text-left transition ${
                active
                  ? 'border-sky-500 bg-sky-50 text-sky-950 shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-sky-200'
              }`}
            >
              <div className="font-bold">{k.name.split('（')[0]}</div>
              <div className="mt-0.5 truncate text-[10.5px] text-slate-500">
                {k.name.match(/（(.*?)）/)?.[1] || k.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Info Box */}
      <div className="rounded-xl border border-sky-100 bg-sky-50/70 p-3">
        <div className="font-bold text-sky-950">{meta.name}</div>
        <p className="mt-1 text-[11.5px] leading-relaxed text-sky-900/90">{meta.usage}</p>
      </div>

      {/* Player Controls */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setKnotPlaying(!knotPlaying)}
              className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-[11.5px] font-bold text-white hover:bg-sky-700"
            >
              {knotPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {knotPlaying ? '暂停' : '慢放演示'}
            </button>
            <button
              type="button"
              onClick={() => {
                setKnotProgress(0);
                setKnotPlaying(true);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重头看
            </button>
          </div>
          <span className="font-bold text-sky-700">{Math.round(knotProgress * 100)}%</span>
        </div>

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={knotProgress}
          onChange={(e) => {
            setKnotPlaying(false);
            setKnotProgress(Number(e.target.value));
          }}
          className="w-full accent-sky-600"
        />
      </div>

      {/* Step Cards */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-slate-800">分步口诀（点击跳看该步）：</span>
          {currentStep?.cameraPos && (
            <button
              type="button"
              onClick={() => alignStepCamera(activeStepIndex)}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-[11px] font-bold text-sky-800 hover:bg-sky-100"
            >
              <Compass className="h-3 w-3" />
              对齐当前步视角
            </button>
          )}
        </div>
        {meta.steps.map((st, idx) => {
          const isCurrent = idx === activeStepIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setKnotPlaying(false);
                setKnotProgress(Math.min(1, st.progressAt + 0.08));
                alignStepCamera(idx);
              }}
              className={`w-full rounded-xl border p-2.5 text-left transition ${
                isCurrent
                  ? 'border-amber-400 bg-amber-50/90 shadow-xs'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="font-bold text-slate-900">{st.title}</div>
              <div className="mt-0.5 text-[11.5px] leading-relaxed text-slate-600">{st.tip}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
