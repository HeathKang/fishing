import { AlertTriangle, CheckCircle2, Gauge, Waves } from 'lucide-react';
import { TARGET_PRESETS } from '../../data/fishingGuideData';
import {
  computeSeaRigPhysics,
  type BaitChoiceId,
  type RigSystemId,
  type SeaTerrainType,
} from '../../physics/seaRigPhysics';
import { computeFloatRigPhysics } from '../../physics/floatRigPhysics';
import { useAppStore } from '../../store/useAppStore';

const RIG_OPTIONS: { id: RigSystemId; label: string }[] = [
  { id: 'string_rig', label: '船钓串钩' },
  { id: 'tenya_wire', label: '天亚+钢丝' },
  { id: 'shore_boom', label: '防缠天平' },
  { id: 'iso_abo', label: '浮游阿波' },
  { id: 'tai_float', label: '静水立漂' },
];

const BAIT_OPTIONS: { id: BaitChoiceId; label: string }[] = [
  { id: 'sandworm', label: '活沙蚕' },
  { id: 'shrimp', label: '鲜虾仁' },
  { id: 'saury_squid', label: '秋刀鱼/鱿鱼' },
  { id: 'dough', label: '淡水面饵' },
];

const TERRAIN_OPTIONS: { id: SeaTerrainType; label: string }[] = [
  { id: 'sand', label: '泥沙海沟' },
  { id: 'rock', label: '暗礁乱石' },
  { id: 'wreck', label: '沉船结构' },
];

export function WorkbenchPanel() {
  const activeSpecies = useAppStore((s) => s.activeSpecies);
  const seaMode = useAppStore((s) => s.seaMode);
  const rigType = useAppStore((s) => s.rigType);
  const baitChoice = useAppStore((s) => s.baitChoice);
  const currentSpeed = useAppStore((s) => s.currentSpeed);
  const sinkerGrams = useAppStore((s) => s.sinkerGrams);
  const waterDepthMeters = useAppStore((s) => s.waterDepthMeters);
  const terrain = useAppStore((s) => s.terrain);
  const lineControl = useAppStore((s) => s.lineControl);
  const timeOfDay = useAppStore((s) => s.timeOfDay);
  const seaBiteState = useAppStore((s) => s.seaBiteState);
  const taiLeadGrams = useAppStore((s) => s.taiLeadGrams);
  const taiFloatDepthCm = useAppStore((s) => s.taiFloatDepthCm);
  const taiBiteMode = useAppStore((s) => s.taiBiteMode);

  const applyTargetPreset = useAppStore((s) => s.applyTargetPreset);
  const setSeaParam = useAppStore((s) => s.setSeaParam);
  const setTaiParam = useAppStore((s) => s.setTaiParam);

  const activePreset =
    TARGET_PRESETS.find((p) => p.id === activeSpecies) ?? TARGET_PRESETS[0];

  const isNight = timeOfDay === 'night';
  const isTai = rigType === 'tai_float';

  const physics = computeSeaRigPhysics({
    mode: seaMode,
    rigType,
    species: activeSpecies,
    baitId: baitChoice,
    currentSpeed,
    sinkerGrams,
    waterDepthMeters,
    terrain,
    lineControl,
    biteState: seaBiteState,
    time: 0,
  });

  const taiRes = computeFloatRigPhysics({
    leadGrams: taiLeadGrams,
    floatDepthCm: taiFloatDepthCm,
    baitGrams: 0.35,
    biteMode: taiBiteMode,
    biteProgress: 0,
  });

  const cardSurface = isNight
    ? 'border-slate-700/80 bg-slate-800/75 text-slate-200'
    : 'border-slate-200/90 bg-white/85 text-slate-700';

  const mutedText = isNight ? 'text-slate-400' : 'text-slate-500';
  const hasCriticalAlert =
    physics.wireMissingWarning ||
    physics.doughWashoutWarning ||
    physics.isSweptAway ||
    physics.snagRisk === 'high';

  return (
    <div className="space-y-3.5 text-xs">
      {/* 1. Target Species Quick Presets */}
      <div>
        <div className={`mb-1.5 flex items-center justify-between font-bold ${isNight ? 'text-slate-200' : 'text-slate-800'}`}>
          <span>1. 选定目标鱼种（一键载入实战配方）</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {TARGET_PRESETS.map((preset) => {
            const active = preset.id === activeSpecies;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyTargetPreset(preset.id)}
                className={`rounded-xl border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-[#149895] bg-[#149895]/12 font-bold text-[#0f766e] shadow-xs ring-1 ring-[#149895]/30'
                    : isNight
                    ? 'border-slate-700 bg-slate-800/70 text-slate-300 hover:border-slate-500'
                    : 'border-slate-200 bg-white/85 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className={`flex items-center justify-between text-[11.5px] font-bold ${active && isNight ? 'text-teal-200' : ''}`}>
                  <span>{preset.name}</span>
                </div>
                <div className={`mt-0.5 truncate text-[10px] ${mutedText}`}>
                  {preset.badge}
                </div>
              </button>
            );
          })}
        </div>

        <div className={`mt-2 rounded-xl border p-2.5 ${cardSurface}`}>
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className={isNight ? 'text-teal-300' : 'text-[#149895]'}>
              狙击水层：{activePreset.targetLayerText}
            </span>
          </div>
          <p className={`mt-1 text-[11px] leading-relaxed ${isNight ? 'text-slate-300' : 'text-slate-600'}`}>
            {activePreset.keyTakeaway}
          </p>
        </div>
      </div>

      {/* Orthogonal Conflict Alerts */}
      {!isTai && hasCriticalAlert && (
        <div className="rounded-xl border border-rose-400/55 bg-rose-500/12 p-2.5 text-[11px]">
          <div className="flex items-start gap-1.5 font-bold text-rose-700">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
            <span className={isNight ? 'text-rose-200' : 'text-rose-800'}>
              {physics.statusTitle}
            </span>
          </div>
          <p className={`mt-1 leading-relaxed ${isNight ? 'text-rose-200/90' : 'text-rose-800/90'}`}>
            {physics.statusDetail}
          </p>
        </div>
      )}

      {/* 2. Orthogonal Rig, Bait & Environment Parameters */}
      <div className={`space-y-3 rounded-xl border p-3 ${cardSurface}`}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-bold">
            <Waves className="h-3.5 w-3.5 text-[#149895]" />
            2. 自由拆换物理与线组组合
          </span>
          {!isTai && (
            <div className="flex rounded-lg bg-slate-500/15 p-0.5 text-[10.5px]">
              {(['boat', 'shore'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSeaParam('seaMode', m)}
                  className={`rounded-md px-2 py-0.5 font-bold transition ${
                    seaMode === m ? 'bg-[#149895] text-white' : mutedText
                  }`}
                >
                  {m === 'boat' ? '⛵船钓' : '🪨岸钓'}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className={`mb-1 text-[10.5px] font-semibold ${mutedText}`}>线组结构：</div>
          <div className="flex flex-wrap gap-1">
            {RIG_OPTIONS.map((opt) => {
              const active = rigType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSeaParam('rigType', opt.id)}
                  className={`rounded-lg border px-2 py-1 text-[10.5px] font-bold transition ${
                    active
                      ? 'border-[#149895] bg-[#149895] text-white'
                      : isNight
                      ? 'border-slate-700 bg-slate-900/50 text-slate-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className={`mb-1 text-[10.5px] font-semibold ${mutedText}`}>饵料选择（试看误用警示）：</div>
          <div className="grid grid-cols-2 gap-1">
            {BAIT_OPTIONS.map((opt) => {
              const active = baitChoice === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSeaParam('baitChoice', opt.id)}
                  className={`rounded-lg border px-2 py-1 text-[10.5px] font-bold transition ${
                    active
                      ? 'border-amber-500 bg-amber-500/20 text-amber-800 dark:text-amber-200'
                      : isNight
                      ? 'border-slate-700 bg-slate-900/50 text-slate-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {isTai ? (
          <div className="space-y-2.5 pt-1">
            <div>
              <div className="mb-1 flex justify-between font-bold">
                <span>剪铅皮克重（0.1g 级）</span>
                <span className="font-mono text-[#149895]">{taiLeadGrams.toFixed(1)} g</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={3.5}
                step={0.1}
                value={taiLeadGrams}
                onChange={(e) => setTaiParam('taiLeadGrams', Number(e.target.value))}
                className="w-full accent-[#149895]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between font-bold">
                <span>浮漂水深调节（水底 200cm）</span>
                <span className="font-mono text-[#149895]">{taiFloatDepthCm} cm</span>
              </div>
              <input
                type="range"
                min={120}
                max={220}
                step={2}
                value={taiFloatDepthCm}
                onChange={(e) => setTaiParam('taiFloatDepthCm', Number(e.target.value))}
                className="w-full accent-[#149895]"
              />
            </div>

            <div className="rounded-lg bg-teal-500/10 px-2.5 py-2 text-[11px]">
              <div className="font-bold text-[#149895]">
                状态：{taiRes.stateLabel}（露 {taiRes.exposedMeshCount} 目）
              </div>
              <p className={`mt-0.5 leading-relaxed ${mutedText}`}>{taiRes.stateExplain}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 pt-1">
            <div>
              <div className="mb-1 flex justify-between font-bold">
                <span>海域水流速度</span>
                <span className="font-mono text-[#149895]">{currentSpeed.toFixed(1)} 节</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={0.2}
                value={currentSpeed}
                onChange={(e) => setSeaParam('currentSpeed', Number(e.target.value))}
                className="w-full accent-[#149895]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between font-bold">
                <span>铅坠 / 天亚克重</span>
                <span className="font-mono text-[#149895]">{sinkerGrams} g</span>
              </div>
              <input
                type="range"
                min={20}
                max={250}
                step={5}
                value={sinkerGrams}
                onChange={(e) => setSeaParam('sinkerGrams', Number(e.target.value))}
                className="w-full accent-[#149895]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between font-bold">
                <span>挑竿/计米离底搜层高度</span>
                <span className="font-mono text-[#149895]">
                  {lineControl < 0 ? '余线松弛贴底' : `${(lineControl * 0.1).toFixed(1)} m`}
                </span>
              </div>
              <input
                type="range"
                min={-8}
                max={Math.round(Math.max(4, waterDepthMeters - 2) * 10)}
                step={2}
                value={lineControl}
                onChange={(e) => setSeaParam('lineControl', Number(e.target.value))}
                className="w-full accent-[#149895]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between font-bold">
                <span>水域总深</span>
                <span className="font-mono text-[#149895]">{waterDepthMeters} m</span>
              </div>
              <input
                type="range"
                min={8}
                max={30}
                step={1}
                value={waterDepthMeters}
                onChange={(e) => setSeaParam('waterDepthMeters', Number(e.target.value))}
                className="w-full accent-[#149895]"
              />
            </div>

            <div>
              <div className={`mb-1 text-[10.5px] font-semibold ${mutedText}`}>海底地形：</div>
              <div className="grid grid-cols-3 gap-1">
                {TERRAIN_OPTIONS.map((tOpt) => (
                  <button
                    key={tOpt.id}
                    type="button"
                    onClick={() => setSeaParam('terrain', tOpt.id)}
                    className={`rounded-lg border py-1 text-[10.5px] font-bold transition ${
                      terrain === tOpt.id
                        ? 'border-[#24304a] bg-[#24304a] text-white'
                        : isNight
                        ? 'border-slate-700 bg-slate-900/40 text-slate-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    {tOpt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Real-Time Physics Telemetry Readout */}
      {!isTai && (
        <div className={`rounded-xl border p-2.5 ${cardSurface}`}>
          <div className="mb-1.5 flex items-center justify-between font-bold">
            <span className="inline-flex items-center gap-1">
              <Gauge className="h-3.5 w-3.5 text-[#149895]" />
              物理姿态诊断
            </span>
            <span className="font-mono text-[11px] text-[#149895]">
              斜角 {physics.driftAngleDeg}° · 建议 ≥{physics.recommendedSinkerMin}g
            </span>
          </div>
          <div className="flex items-start gap-1.5 text-[11px] leading-relaxed">
            {physics.statusCode === 'ideal_zone' ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
            ) : (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
            )}
            <span className={isNight ? 'text-slate-300' : 'text-slate-600'}>
              {physics.statusDetail}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
