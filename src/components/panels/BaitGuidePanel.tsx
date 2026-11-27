import { useEffect } from 'react';
import { AlertTriangle, Check, Sparkles } from 'lucide-react';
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

  useEffect(() => {
    let raf = 0;
    let start: number | null = null;
    setBaitHookProgress(0.05);
    const tick = (ts: number) => {
      if (start === null) start = ts;
      const p = Math.min(1, (ts - start) / 1300);
      setBaitHookProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activeBaitId, setBaitHookProgress]);

  return (
    <div className="space-y-3.5 text-xs text-slate-600">
      {/* 4 Bait Cards Grid */}
      <div>
        <div className="mb-1.5 font-bold text-slate-800">选择饵料对比（3D 放大看顺弯挂法）：</div>
        <div className="grid grid-cols-2 gap-1.5">
          {BAIT_GUIDE.map((item) => {
            const active = item.id === activeBaitId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveBaitId(item.id as BaitId)}
                className={`rounded-xl border p-2 text-left transition ${
                  active
                    ? 'border-[#149895] bg-teal-50/85 shadow-xs ring-1 ring-[#149895]/20'
                    : 'border-slate-200 bg-white hover:border-teal-300'
                }`}
              >
                <div className="font-bold text-slate-900">{item.name.split('（')[0]}</div>
                <div className="mt-0.5 truncate text-[10px] font-semibold text-[#149895]">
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
          <span className="font-bold text-slate-800">3D 沿钩弯穿钩过程</span>
          <span className="font-mono font-bold text-[#149895]">
            {Math.round(baitHookProgress * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={baitHookProgress}
          onChange={(e) => setBaitHookProgress(Number(e.target.value))}
          className="w-full accent-[#149895]"
        />
        <p className="mt-1 text-[11px] text-slate-500">
          拖动滑块看饵料如何沿不锈钢钩弧套牢——务必确保<strong>钩尖锋利微露</strong>！
        </p>
      </div>

      {/* Bait Detail Card */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">{bait.name}</h3>
            <p className="mt-0.5 text-[11px] font-semibold text-[#149895]">
              {bait.nickname} · {bait.targetFish}
            </p>
          </div>
        </div>

        <div className="space-y-1.5 rounded-lg bg-slate-50 p-2.5">
          <ScoreBar label="腥味诱鱼指数" score={bait.smellScore} color="bg-amber-500" />
          <ScoreBar label="抗杂鱼/耐甩韧性" score={bait.durabilityScore} color="bg-[#149895]" />
        </div>

        <div className="space-y-1.5 text-[11.5px] leading-relaxed">
          <p className="flex gap-1.5">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span>
              <strong className="text-slate-800">为什么好用：</strong>
              {bait.pros}
            </span>
          </p>
          <p className="text-slate-600">
            <strong className="text-slate-800">主要局限：</strong>
            {bait.cons}
          </p>
        </div>

        <div className="rounded-lg border border-teal-100 bg-teal-50/70 p-2.5">
          <div className="mb-1.5 flex items-center gap-1 font-bold text-teal-950">
            <Check className="h-3.5 w-3.5 text-teal-700" />
            {bait.hookMethodTitle}
          </div>
          <ul className="space-y-1 text-[11px] leading-relaxed text-teal-950">
            {bait.hookSteps.map((st, idx) => (
              <li key={idx}>{st}</li>
            ))}
          </ul>
        </div>

        <div className="flex items-start gap-1.5 rounded-lg bg-rose-50 p-2.5 text-[11px] font-semibold text-rose-900">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
          <span>新手避坑：{bait.avoidMistake}</span>
        </div>
      </div>
    </div>
  );
}
