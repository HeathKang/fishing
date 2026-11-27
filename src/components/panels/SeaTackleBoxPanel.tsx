import { CheckSquare, PackageCheck, Square } from 'lucide-react';
import { TACKLE_BOX_ITEMS, type TacklePresetId } from '../../data/fishingGuideData';
import { useAppStore } from '../../store/useAppStore';

const PRESET_TABS: [TacklePresetId, string][] = [
  ['croaker', '🐟 船钓黄鱼'],
  ['hairtail', '⚔️ 夜钓带鱼'],
  ['bream', '🪨 岸钓黑鲷'],
  ['tai', '🎋 台钓'],
];

export function SeaTackleBoxPanel() {
  const tacklePreset = useAppStore((s) => s.tacklePreset);
  const selectedTackleId = useAppStore((s) => s.selectedTackleId);
  const checkedTackleIds = useAppStore((s) => s.checkedTackleIds);
  const setSelectedTackleId = useAppStore((s) => s.setSelectedTackleId);
  const toggleCheckedTackle = useAppStore((s) => s.toggleCheckedTackle);
  const applyTacklePresetChecklist = useAppStore((s) => s.applyTacklePresetChecklist);
  const setCameraPreset = useAppStore((s) => s.setCameraPreset);

  const selectedItem =
    TACKLE_BOX_ITEMS.find((i) => i.id === selectedTackleId) || TACKLE_BOX_ITEMS[0];

  const relevantItems = TACKLE_BOX_ITEMS.filter((i) => i.presets.includes(tacklePreset));
  const packedCount = relevantItems.filter((i) => checkedTackleIds.includes(i.id)).length;

  const applyPreset = (preset: TacklePresetId) => {
    const ids = TACKLE_BOX_ITEMS.filter((i) => i.presets.includes(preset)).map((i) => i.id);
    applyTacklePresetChecklist(preset, ids);
  };

  return (
    <div className="space-y-3.5 text-xs text-slate-600">
      {/* Preset Bar synced with Target Species */}
      <div>
        <div className="mb-1.5 font-bold text-slate-800">按目标鱼种一键生成行前装备清单：</div>
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
          {PRESET_TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                tacklePreset === id
                  ? 'bg-white text-[#149895] shadow-xs ring-1 ring-[#149895]/20'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Selected 3D Item Spotlight */}
      <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-extrabold text-slate-900">{selectedItem.name}</span>
          <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#149895]">
            {selectedItem.category}
          </span>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-800">
          <strong>为什么必须带：</strong>
          {selectedItem.whyNeed}
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-teal-900">
          <strong>实用贴士：</strong>
          {selectedItem.tip}
        </p>
      </div>

      {/* Checklist Header */}
      <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900">
        <span className="inline-flex items-center gap-1.5 font-bold">
          <PackageCheck className="h-4 w-4 text-emerald-600" />
          当前目标打包进度
        </span>
        <span className="font-mono font-extrabold">
          {packedCount} / {relevantItems.length} 件已装包
        </span>
      </div>

      {/* Interactive Checklist */}
      <div className="space-y-1.5">
        {relevantItems.map((item) => {
          const checked = checkedTackleIds.includes(item.id);
          const selected = selectedItem.id === item.id;
          return (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition ${
                selected
                  ? 'border-[#149895] bg-teal-50/55'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedTackleId(item.id);
                  setCameraPreset(
                    [item.position[0] * 1.12 + 0.65, 2.5, item.position[2] * 1.32 + 2.8],
                    [item.position[0] * 1.12, 0.2, item.position[2] * 1.32]
                  );
                }}
                className="flex-1 text-left"
              >
                <div className={`font-bold ${checked ? 'text-slate-900' : 'text-slate-700'}`}>
                  {item.name}
                </div>
                <div className="text-[10px] text-slate-400">{item.category}</div>
              </button>

              <button
                type="button"
                onClick={() => toggleCheckedTackle(item.id)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold"
              >
                {checked ? (
                  <>
                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                    <span className="text-emerald-700">已备</span>
                  </>
                ) : (
                  <>
                    <Square className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-500">待装</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
