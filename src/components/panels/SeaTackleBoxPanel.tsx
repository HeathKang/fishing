import { CheckSquare, Square, PackageCheck } from 'lucide-react';
import { TACKLE_BOX_ITEMS, type TacklePresetId } from '../../data/fishingGuideData';
import { useAppStore } from '../../store/useAppStore';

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
    <div className="space-y-4 text-xs text-slate-600">
      {/* Preset Bar */}
      <div>
        <div className="mb-1.5 font-bold text-slate-800">按出钓场景过滤并自动生成必带清单：</div>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
          {(
            [
              ['boat', '⛵ 船钓黄鱼'],
              ['shore', '🪨 岸钓随缘'],
              ['tai', '🎋 台钓'],
            ] as [TacklePresetId, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className={`rounded-lg py-2 text-[11.5px] font-bold transition ${
                tacklePreset === id
                  ? 'bg-white text-sky-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Selected 3D Item Spotlight */}
      <div className="rounded-xl border border-sky-200 bg-sky-50/75 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-extrabold text-sky-950">{selectedItem.name}</span>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-bold text-sky-700">
            {selectedItem.category}
          </span>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-sky-950">
          <strong>为什么必须带：</strong>
          {selectedItem.whyNeed}
        </p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-teal-900">
          <strong>实用贴士：</strong>
          {selectedItem.tip}
        </p>
      </div>

      {/* Checklist Header */}
      <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900">
        <span className="inline-flex items-center gap-1.5 font-bold">
          <PackageCheck className="h-4 w-4 text-emerald-600" />
          当前场景打包进度
        </span>
        <span className="font-extrabold">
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
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                selected
                  ? 'border-sky-400 bg-sky-50/50'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedTackleId(item.id);
                  setCameraPreset(
                    [item.position[0] * 1.12 + 0.2, 1.9, item.position[2] * 1.32 + 2.3],
                    [item.position[0] * 1.12, 0.2, item.position[2] * 1.32]
                  );
                }}
                className="flex-1 text-left"
              >
                <div className={`font-bold ${checked ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                  {item.name}
                </div>
                <div className="text-[10.5px] text-slate-400">{item.category}</div>
              </button>

              <button
                type="button"
                onClick={() => toggleCheckedTackle(item.id)}
                className="shrink-0 p-1 text-sky-600 hover:text-sky-700"
                aria-label={`勾选 ${item.name}`}
              >
                {checked ? (
                  <CheckSquare className="h-5 w-5 text-emerald-600" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
