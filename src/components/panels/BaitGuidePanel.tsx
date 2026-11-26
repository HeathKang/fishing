import { useEffect } from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { BAIT_GUIDE, type BaitId } from '../../data/fishingGuideData';
import { useAppStore } from '../../store/useAppStore';

function ScoreBar({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <div className="flex items-center justify-between gap-2 text-[11px]">
      <span className="text-slate-500">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`h-2 w-4 rounded-full ${i <= score ? color : 'bg-slate-200'}`}
          />
        ))}
      </div>
    </div>
  );
}

export function BaitGuidePanel() {
  const activeBaitId = useAppStore((s) => s.activeBaitId);
  const baitHookProgress = useAppStore((s) => s.baitHookProgress);
  const setActiveBaitId = useAppStore((s) => s.setActiveBaitId);
  const setBaitHookProgress = useAppStore((s) => s.setBaitHookProgress);

  const bait = BAIT_GUIDE.find((b) => b.id === activeBaitId) || BAIT_GUIDE[0];

  // Auto animate softly when switching bait from 0 -> 1
  useEffect(() => {
    let raf = 0;
    let start: number | null = null;
    setBaitHookProgress(0.05);
    const tick = (ts: number) => {
      if (start === null) start = ts;
      const p = Math.min(1, (ts - start) / 1400);
      setBaitHookProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activeBaitId, setBaitHookProgress]);

  return (
    <div className="space-y-4 text-xs text-slate-600">
      {/* 4 Bait Cards Grid */}
      <div>
        <div className="mb-1.5 font-bold text-slate-800">选择饵料对比（3D 放大看挂钩方法）：</div>
        <div className="grid grid-cols-2 gap-2">
          {BAIT_GUIDE.map((item) => {
            const active = item.id === activeBaitId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveBaitId(item.id as BaitId)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  active
                    ? 'border-sky-500 bg-sky-50/90 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-sky-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-slate-900">{item.name.split('（')[0]}</span>
                </div>
                <div className="mt-0.5 text-[10.5px] font-semibold text-sky-700">
                  {item.sceneBadge}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Hooking Progress Scrubber */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3">
        <div className="mb-1 flex items-center justify-between">
          <span className="font-bold text-slate-800">3D 穿钩过程控制</span>
          <span className="font-bold text-sky-700">{Math.round(baitHookProgress * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={baitHookProgress}
          onChange={(e) => setBaitHookProgress(Number(e.target.value))}
          className="w-full accent-sky-600"
        />
        <p className="mt-1 text-[11px] text-slate-500">
          拖动滑块看饵料如何沿钩弯穿到钩柄上——重点看红色圆点：<strong>钩尖务必微露</strong>！
        </p>
      </div>

      {/* Bait Detail Card */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">{bait.name}</h3>
            <div className="text-[11px] text-slate-500">适合目标鱼：{bait.targetFish}</div>
          </div>
          <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-bold text-amber-900">
            {bait.nickname}
          </span>
        </div>

        <div className="space-y-1.5 rounded-lg bg-slate-50 p-2.5">
          <ScoreBar label="腥味诱鱼力" score={bait.smellScore} color="bg-amber-500" />
          <ScoreBar label="耐咬防盗饵" score={bait.durabilityScore} color="bg-emerald-500" />
        </div>

        <div className="space-y-1 text-[11.5px] leading-relaxed">
          <p>
            <strong className="text-emerald-700">优点：</strong>
            {bait.pros}
          </p>
          <p>
            <strong className="text-slate-700">短板：</strong>
            {bait.cons}
          </p>
        </div>

        <div className="rounded-lg border border-sky-100 bg-sky-50/70 p-2.5">
          <div className="flex items-center gap-1 font-bold text-sky-900">
            <Sparkles className="h-3.5 w-3.5 text-sky-600" />
            {bait.hookMethodTitle}
          </div>
          <ul className="mt-1.5 space-y-1 text-[11.5px] text-sky-950">
            {bait.hookSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </div>

        <div className="flex gap-1.5 rounded-lg border border-rose-200/80 bg-rose-50/80 p-2.5 text-[11.5px] text-rose-900">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
          <div>
            <strong>常见踩坑：</strong>
            {bait.avoidMistake}
          </div>
        </div>
      </div>
    </div>
  );
}
