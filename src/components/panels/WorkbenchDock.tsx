import { Anchor, Fish, Moon, Radio, Sun, Zap } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { SonarMiniCanvas } from './SonarMiniCanvas';

export function WorkbenchDock() {
  const rigType = useAppStore((s) => s.rigType);
  const timeOfDay = useAppStore((s) => s.timeOfDay);
  const seaBiteState = useAppStore((s) => s.seaBiteState);
  const sonarOverlay = useAppStore((s) => s.sonarOverlay);
  const taiBiteMode = useAppStore((s) => s.taiBiteMode);

  const setSeaParam = useAppStore((s) => s.setSeaParam);
  const triggerKnock = useAppStore((s) => s.triggerKnock);
  const setSonarOverlay = useAppStore((s) => s.setSonarOverlay);
  const triggerTaiBite = useAppStore((s) => s.triggerTaiBite);

  const isNight = timeOfDay === 'night';
  const isTai = rigType === 'tai_float';

  const pillSurface = isNight
    ? 'border-slate-700/90 bg-slate-900/85 text-slate-100'
    : 'border-[#24304a]/15 bg-white/88 text-slate-800';

  return (
    <div className="pointer-events-none flex flex-col items-end gap-2">
      {/* Live Scrolling Sonar Overlay Screen (when toggled on) */}
      {sonarOverlay && !isTai && (
        <div className="pointer-events-auto w-[290px] sm:w-[320px]">
          <SonarMiniCanvas />
        </div>
      )}

      {/* Compact Floating Action Dock (single scrollable row on mobile, wrapping on desktop) */}
      <div
        className={`pointer-events-auto flex max-w-[calc(100vw-1rem)] flex-nowrap items-center justify-start gap-1.5 overflow-x-auto rounded-2xl border p-1.5 shadow-lg backdrop-blur-md sm:flex-wrap sm:justify-end ${pillSurface}`}
      >
        {isTai ? (
          <>
            {(
              [
                ['dun', '👇 顿口 (-2目)'],
                ['ding', '👆 顶漂 (+2目)'],
                ['hei', '🌊 黑漂沉没'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => triggerTaiBite(mode)}
                className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                  taiBiteMode === mode
                    ? 'bg-[#149895] text-white'
                    : isNight
                    ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={triggerKnock}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                isNight
                  ? 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
              }`}
            >
              <Anchor className="h-3.5 w-3.5 text-[#149895]" />
              敲底逗鱼
            </button>

            <button
              type="button"
              onClick={() =>
                setSeaParam('seaBiteState', seaBiteState === 'nibble' ? 'idle' : 'nibble')
              }
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                seaBiteState === 'nibble'
                  ? 'bg-amber-500 text-white'
                  : isNight
                  ? 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <Fish className="h-3.5 w-3.5" />
              {seaBiteState === 'nibble' ? '取消轻口' : '轻口探测'}
            </button>

            <button
              type="button"
              onClick={() =>
                setSeaParam('seaBiteState', seaBiteState === 'hooked' ? 'idle' : 'hooked')
              }
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                seaBiteState === 'hooked'
                  ? 'bg-[#c0452f] text-white'
                  : isNight
                  ? 'bg-slate-800 text-rose-300 hover:bg-slate-700'
                  : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              {seaBiteState === 'hooked' ? '复位收线' : '中鱼猛顿'}
            </button>

            <button
              type="button"
              onClick={() => setSeaParam('timeOfDay', isNight ? 'day' : 'night')}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                isNight
                  ? 'bg-emerald-500/25 text-emerald-300 ring-1 ring-emerald-400/40'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isNight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              {isNight ? '夜钓灯:开' : '白昼'}
            </button>

            <button
              type="button"
              onClick={() => setSonarOverlay(!sonarOverlay)}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                sonarOverlay
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : isNight
                  ? 'bg-slate-800 text-cyan-300 hover:bg-slate-700'
                  : 'bg-cyan-50 text-cyan-800 hover:bg-cyan-100'
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              {sonarOverlay ? '关闭声呐' : '叠加声呐'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
