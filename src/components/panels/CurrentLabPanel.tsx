import { useMemo } from 'react';
import { ArrowUpDown, Fish, ShieldAlert } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { computeSeaRigPhysics } from '../../physics/seaRigPhysics';
import { computeFloatRigPhysics, type TaiBiteMode } from '../../physics/floatRigPhysics';

export function CurrentLabPanel() {
  const labTab = useAppStore((s) => s.labTab);
  const setLabTab = useAppStore((s) => s.setLabTab);

  // Sea params
  const seaMode = useAppStore((s) => s.seaMode);
  const currentSpeed = useAppStore((s) => s.currentSpeed);
  const sinkerGrams = useAppStore((s) => s.sinkerGrams);
  const waterDepthMeters = useAppStore((s) => s.waterDepthMeters);
  const terrain = useAppStore((s) => s.terrain);
  const lineControl = useAppStore((s) => s.lineControl);
  const seaBiteState = useAppStore((s) => s.seaBiteState);
  const setSeaParam = useAppStore((s) => s.setSeaParam);
  const triggerKnock = useAppStore((s) => s.triggerKnock);

  // Tai params
  const taiLeadGrams = useAppStore((s) => s.taiLeadGrams);
  const taiFloatDepthCm = useAppStore((s) => s.taiFloatDepthCm);
  const setTaiParam = useAppStore((s) => s.setTaiParam);
  const triggerTaiBite = useAppStore((s) => s.triggerTaiBite);

  const seaPhysics = useMemo(
    () =>
      computeSeaRigPhysics({
        mode: seaMode,
        currentSpeed,
        sinkerGrams,
        waterDepthMeters,
        terrain,
        lineControl,
        knockPhase: 0,
        biteState: seaBiteState,
        time: 0,
      }),
    [seaMode, currentSpeed, sinkerGrams, waterDepthMeters, terrain, lineControl, seaBiteState]
  );

  const taiPhysics = useMemo(
    () =>
      computeFloatRigPhysics({
        leadGrams: taiLeadGrams,
        floatDepthCm: taiFloatDepthCm,
        baitGrams: 0.4,
        biteMode: 'idle',
        biteProgress: 0,
      }),
    [taiLeadGrams, taiFloatDepthCm]
  );

  const statusTone =
    seaPhysics.statusCode === 'ideal_bottom'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
      : seaPhysics.statusCode === 'searching_mid'
      ? 'border-sky-200 bg-sky-50 text-sky-950'
      : 'border-rose-200 bg-rose-50 text-rose-950';

  return (
    <div className="space-y-4 text-xs text-slate-600">
      {/* Lab Mode Tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setLabTab('sea')}
          className={`rounded-lg py-2 font-bold transition ${
            labTab === 'sea' ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600'
          }`}
        >
          🌊 海钓水流实验室 (主力)
        </button>
        <button
          type="button"
          onClick={() => setLabTab('tai')}
          className={`rounded-lg py-2 font-bold transition ${
            labTab === 'tai' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600'
          }`}
        >
          🎋 台钓调漂对比
        </button>
      </div>

      {labTab === 'sea' ? (
        <>
          {/* Boat vs Shore + Sand vs Rock */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setSeaParam('seaMode', 'boat')}
                className={`flex-1 rounded-md py-1.5 text-[11px] font-bold ${
                  seaMode === 'boat' ? 'bg-sky-600 text-white' : 'text-slate-600'
                }`}
              >
                ⛵ 船钓垂直落线
              </button>
              <button
                type="button"
                onClick={() => setSeaParam('seaMode', 'shore')}
                className={`flex-1 rounded-md py-1.5 text-[11px] font-bold ${
                  seaMode === 'shore' ? 'bg-teal-600 text-white' : 'text-slate-600'
                }`}
              >
                🪨 岸钓斜抛
              </button>
            </div>

            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setSeaParam('terrain', 'sand')}
                className={`flex-1 rounded-md py-1.5 text-[11px] font-bold ${
                  terrain === 'sand' ? 'bg-amber-500 text-white' : 'text-slate-600'
                }`}
              >
                🏖️ 泥沙底
              </button>
              <button
                type="button"
                onClick={() => setSeaParam('terrain', 'rock')}
                className={`flex-1 rounded-md py-1.5 text-[11px] font-bold ${
                  terrain === 'rock' ? 'bg-slate-700 text-white' : 'text-slate-600'
                }`}
              >
                🪨 暗礁乱石
              </button>
            </div>
          </div>

          {/* Interactive Physics Sliders */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/90 p-3.5">
            <div>
              <div className="mb-1 flex justify-between">
                <span className="font-semibold text-slate-700">1. 海流速度（潮汐强弱）</span>
                <strong className="text-sky-700">
                  {currentSpeed}/10 ({currentSpeed <= 3 ? '初流缓水' : currentSpeed <= 6 ? '中缓黄金流' : '大潮急流'})
                </strong>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={currentSpeed}
                onChange={(e) => setSeaParam('currentSpeed', Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between">
                <span className="font-semibold text-slate-700">2. 水滴铅坠重量</span>
                <strong className="text-sky-700">{sinkerGrams} g</strong>
              </div>
              <input
                type="range"
                min={20}
                max={250}
                step={10}
                value={sinkerGrams}
                onChange={(e) => setSeaParam('sinkerGrams', Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between">
                <span className="font-semibold text-slate-700">3. 钓点水深</span>
                <strong className="text-sky-700">{waterDepthMeters} 米</strong>
              </div>
              <input
                type="range"
                min={6}
                max={30}
                value={waterDepthMeters}
                onChange={(e) => setSeaParam('waterDepthMeters', Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between">
                <span className="font-semibold text-slate-700">4. 放线余量 / 提竿搜层</span>
                <strong className="text-sky-700">
                  {lineControl < -2
                    ? '余线过多躺底'
                    : lineControl <= 3
                    ? '刚触底并收紧'
                    : `上提离底 ${(lineControl * 0.1).toFixed(1)}m`}
                </strong>
              </div>
              <input
                type="range"
                min={-10}
                max={18}
                value={lineControl}
                onChange={(e) => setSeaParam('lineControl', Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>
          </div>

          {/* Action Buttons: Knock & Yellow Croaker Bite */}
          <div className="space-y-2">
            <div className="font-bold text-slate-800">实操技巧演练（看 3D 竿尖和串钩变化）：</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={triggerKnock}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2 font-bold text-white shadow-xs hover:bg-teal-700"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                敲底逗鱼 (提放1米)
              </button>
              <button
                type="button"
                onClick={() =>
                  setSeaParam('seaBiteState', seaBiteState === 'nibble' ? 'idle' : 'nibble')
                }
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-bold shadow-xs ${
                  seaBiteState === 'nibble'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                }`}
              >
                <Fish className="h-3.5 w-3.5" />
                ① 黄鱼试探轻颤
              </button>
              <button
                type="button"
                onClick={() =>
                  setSeaParam('seaBiteState', seaBiteState === 'hooked' ? 'idle' : 'hooked')
                }
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-bold shadow-xs ${
                  seaBiteState === 'hooked'
                    ? 'bg-rose-600 text-white'
                    : 'bg-rose-100 text-rose-900 hover:bg-rose-200'
                }`}
              >
                🔥 ② 吞钩重顿信号
              </button>
              <button
                type="button"
                onClick={() => setSeaParam('seaBiteState', 'idle')}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-600 hover:bg-slate-50"
              >
                恢复平静状态
              </button>
            </div>
          </div>

          {/* Live Diagnostic Banner */}
          <div className={`rounded-xl border p-3.5 ${statusTone}`}>
            <div className="font-bold">{seaPhysics.statusTitle}</div>
            <p className="mt-1 text-[11.5px] leading-relaxed opacity-90">
              {seaPhysics.statusDetail}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-black/10 pt-2 text-[10.5px] font-semibold">
              <span className="rounded-md bg-white/80 px-2 py-0.5 text-sky-900">
                倾斜 {seaPhysics.driftAngleDeg}° · 横漂约 {seaPhysics.horizontalDriftMeters}m
              </span>
              {seaPhysics.hooks.map((h) => (
                <span
                  key={h.index}
                  className={`rounded-md px-2 py-0.5 ${
                    h.inCroakerZone ? 'bg-amber-200/80 text-amber-950' : 'bg-white/70 text-slate-600'
                  }`}
                >
                  第{h.index}钩 离底{h.heightAboveBottomMeters}m {h.inCroakerZone ? '✓黄鱼层' : ''}
                </span>
              ))}
            </div>
          </div>

          <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11.5px] text-amber-950">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <strong>黄鱼刺鱼秘诀：</strong>
              刚见竿尖“轻微连续颤抖”别急，等 1 秒或见竿尖<strong>重重下顿弯下去</strong>，再顺势向上
              <strong>稳稳抬竿匀速摇轮</strong>（千万别暴力猛抽，黄鱼嘴唇极薄会直接拉豁跑鱼！）。
            </div>
          </div>
        </>
      ) : (
        /* Tai Comparison Mode */
        <div className="space-y-3.5">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-[11.5px] text-teal-950">
            这里展示<strong>静水台钓</strong>的调漂原理，方便和上面的海钓做对比：没有海流冲刷，所以只用
            1~3g 微小铅皮就能让浮漂露出几目来看鱼口。
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div>
              <div className="mb-1 flex justify-between">
                <span className="font-semibold text-slate-700">修剪铅皮克重（调目）</span>
                <strong className="text-teal-700">{taiLeadGrams.toFixed(1)} g</strong>
              </div>
              <input
                type="range"
                min={1.1}
                max={3.1}
                step={0.1}
                value={taiLeadGrams}
                onChange={(e) => setTaiParam('taiLeadGrams', Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between">
                <span className="font-semibold text-slate-700">浮漂上推深度（找底钓目）</span>
                <strong className="text-teal-700">{taiFloatDepthCm} cm (水深200cm)</strong>
              </div>
              <input
                type="range"
                min={120}
                max={225}
                step={5}
                value={taiFloatDepthCm}
                onChange={(e) => setTaiParam('taiFloatDepthCm', Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['dun', '⬇️ 模拟顿口'],
                ['ding', '⬆️ 模拟顶漂'],
                ['hei', '🌊 模拟黑漂'],
              ] as [TaiBiteMode, string][]
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => triggerTaiBite(mode)}
                className="rounded-xl border border-teal-200 bg-white px-2 py-2 text-[11.5px] font-bold text-teal-900 hover:bg-teal-50"
              >
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">{taiPhysics.stateLabel}</span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-900">
                露出 {taiPhysics.exposedMeshCount} 目
              </span>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-600">
              {taiPhysics.stateExplain}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
