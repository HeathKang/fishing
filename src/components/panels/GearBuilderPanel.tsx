import { Layers, ShoppingBag, Wrench } from 'lucide-react';
import { GEAR_KITS, type GearKitId } from '../../data/fishingGuideData';
import { useAppStore } from '../../store/useAppStore';

export function GearBuilderPanel() {
  const activeGearKit = useAppStore((s) => s.activeGearKit);
  const explodeFactor = useAppStore((s) => s.explodeFactor);
  const selectedGearPartId = useAppStore((s) => s.selectedGearPartId);
  const setActiveGearKit = useAppStore((s) => s.setActiveGearKit);
  const setExplodeFactor = useAppStore((s) => s.setExplodeFactor);
  const setSelectedGearPartId = useAppStore((s) => s.setSelectedGearPartId);
  const setCameraPreset = useAppStore((s) => s.setCameraPreset);

  const kit = GEAR_KITS[activeGearKit];
  const selectedPart =
    kit.parts.find((p) => p.id === selectedGearPartId) || kit.parts[0];

  return (
    <div className="space-y-4 text-xs text-slate-600">
      {/* 5-Rig Kit Switcher */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
        {(
          [
            ['boat', '⛵ 船钓串钩'],
            ['shore', '🪨 岸钓天平'],
            ['lure', '🎯 路亚钓组'],
            ['iso', '🌊 浮游矶钓'],
            ['tai', '🎋 台钓对照'],
          ] as [GearKitId, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveGearKit(id)}
            className={`rounded-lg px-1.5 py-2 text-[11px] font-bold transition ${
              activeGearKit === id
                ? 'bg-white text-sky-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Kit summary */}
      <div className="rounded-xl border border-sky-100 bg-sky-50/70 p-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-sky-950">{kit.label}</span>
          <span className="rounded-full bg-sky-200/70 px-2 py-0.5 text-[10.5px] font-bold text-sky-900">
            {kit.tag}
          </span>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-sky-900/85">
          {kit.summary}
        </p>
      </div>

      {/* Explode Slider */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
            <Layers className="h-3.5 w-3.5 text-sky-600" />
            3D 爆炸视图拆解程度
          </span>
          <span className="font-bold text-sky-700">
            {Math.round(explodeFactor * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={explodeFactor}
          onChange={(e) => setExplodeFactor(Number(e.target.value))}
          className="w-full accent-sky-600"
        />
        <div className="mt-1 flex justify-between text-[10.5px] text-slate-400">
          <span>装配完成态</span>
          <span>全拆解看连接顺序</span>
        </div>
      </div>

      {/* Clickable Part Chips */}
      <div>
        <div className="mb-1.5 font-bold text-slate-800">
          点击部件查看「怎么买 & 干嘛用」（顺序由上到下）：
        </div>
        <div className="flex flex-wrap gap-1.5">
          {kit.parts.map((part, idx) => {
            const active = selectedPart.id === part.id;
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => {
                  setSelectedGearPartId(part.id);
                  setCameraPreset(
                    [part.focusPos[0] + 0.5, part.focusPos[1] + 0.65, 3.3],
                    part.focusPos
                  );
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
                  active
                    ? 'border-sky-500 bg-sky-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                }`}
              >
                {idx + 1}. {part.name.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Part Detail Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="text-sm font-extrabold text-slate-900">{selectedPart.name}</div>
        <div className="mt-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700">
          推荐规格：{selectedPart.spec}
        </div>
        <div className="mt-2.5 space-y-2 leading-relaxed">
          <p className="flex gap-1.5">
            <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
            <span>
              <strong className="text-slate-800">作用：</strong>
              {selectedPart.role}
            </span>
          </p>
          <p className="flex gap-1.5 text-emerald-900">
            <ShoppingBag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>
              <strong className="text-emerald-950">避坑怎么买：</strong>
              {selectedPart.buyTip}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
