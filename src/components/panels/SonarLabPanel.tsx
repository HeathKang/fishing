import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Radio } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  SONAR_MAX_DEPTH,
  SONAR_WORLD_SPAN,
  sampleSonarColumn,
  type SonarFrequency,
  type SonarScenario,
} from '../../physics/sonarPhysics';
import { sonarSimClock } from '../../physics/sonarClock';

const SCENARIOS: { id: SonarScenario; label: string; desc: string }[] = [
  { id: 'croaker_channel', label: '🏖️ 泥沙深沟黄鱼群', desc: '20m 潮流深沟，黄鱼贴底巡游' },
  { id: 'rock_reef', label: '🪨 暗礁陡坡结构', desc: '硬石脊凸起，高挂底+藏大鱼' },
  { id: 'wreck_drop', label: '🚢 海底沉船鱼礁', desc: '平坦泥底突然隆起金属硬回波' },
];

export function SonarLabPanel() {
  const sonarScenario = useAppStore((s) => s.sonarScenario);
  const sonarFreqKHz = useAppStore((s) => s.sonarFreqKHz);
  const sonarSensitivity = useAppStore((s) => s.sonarSensitivity);
  const sonarPlaying = useAppStore((s) => s.sonarPlaying);
  const sonarShowBaitBall = useAppStore((s) => s.sonarShowBaitBall);
  const sonarShowWeeds = useAppStore((s) => s.sonarShowWeeds);
  const setSonarParam = useAppStore((s) => s.setSonarParam);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const historyRef = useRef<
    {
      seabedDepth: number;
      hardness: number;
      echoes: ReturnType<typeof sampleSonarColumn>['echoes'];
    }[]
  >([]);
  const [liveStats, setLiveStats] = useState({ depth: 16.0, hardness: 0.3 });

  useEffect(() => {
    // Pre-fill initial sonar history when scenario/freq changes so screen is immediately informative
    const cols = 140;
    const pre: typeof historyRef.current = [];
    const startX = sonarSimClock.boatX;
    for (let i = cols - 1; i >= 0; i--) {
      const bx = (startX - i * 0.14 + SONAR_WORLD_SPAN * 4) % SONAR_WORLD_SPAN;
      const sample = sampleSonarColumn({
        boatX: bx,
        scenario: sonarScenario,
        freqKHz: sonarFreqKHz,
        sensitivity: sonarSensitivity,
        showBaitBall: sonarShowBaitBall,
        showWeeds: sonarShowWeeds,
        time: sonarSimClock.time,
      });
      pre.push({
        seabedDepth: sample.seabed.depthMeters,
        hardness: sample.seabed.hardness,
        echoes: sample.echoes,
      });
    }
    historyRef.current = pre;
  }, [sonarScenario, sonarFreqKHz, sonarSensitivity, sonarShowBaitBall, sonarShowWeeds]);

  useEffect(() => {
    let raf = 0;
    let lastTs = performance.now();
    let sampleAccum = 0;

    const draw = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (sonarPlaying) {
        sonarSimClock.time += dt;
        sonarSimClock.boatX = (sonarSimClock.boatX + dt * 1.9) % SONAR_WORLD_SPAN;
        sampleAccum += dt;
        if (sampleAccum >= 0.065) {
          sampleAccum = 0;
          const col = sampleSonarColumn({
            boatX: sonarSimClock.boatX,
            scenario: sonarScenario,
            freqKHz: sonarFreqKHz,
            sensitivity: sonarSensitivity,
            showBaitBall: sonarShowBaitBall,
            showWeeds: sonarShowWeeds,
            time: sonarSimClock.time,
          });
          historyRef.current.push({
            seabedDepth: col.seabed.depthMeters,
            hardness: col.seabed.hardness,
            echoes: col.echoes,
          });
          if (historyRef.current.length > 150) {
            historyRef.current.shift();
          }
          setLiveStats({
            depth: col.seabed.depthMeters,
            hardness: col.seabed.hardness,
          });
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          // Deep navy marine fish-finder background
          ctx.fillStyle = '#061526';
          ctx.fillRect(0, 0, w, h);

          // Horizontal depth grid lines
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
          ctx.lineWidth = 1;
          ctx.fillStyle = '#94a3b8';
          ctx.font = '600 10px monospace';
          for (const d of [5, 10, 15, 20, 25]) {
            const y = (d / SONAR_MAX_DEPTH) * h;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w - 30, y);
            ctx.stroke();
            ctx.fillText(`${d}m`, w - 27, y + 3);
          }

          const cols = historyRef.current;
          const drawW = w - 32;
          const colW = drawW / Math.max(1, cols.length);

          for (let i = 0; i < cols.length; i++) {
            const col = cols[i];
            const x = i * colW;
            const bedY = (col.seabedDepth / SONAR_MAX_DEPTH) * h;

            // Seabed top echo crust (Red/thick = hard rock/wreck, Orange/thin = mud/sand)
            const crustH = 4 + col.hardness * 9;
            ctx.fillStyle =
              col.hardness > 0.72
                ? '#ef4444'
                : col.hardness > 0.45
                ? '#f97316'
                : '#d97706';
            ctx.fillRect(x, bedY, colW + 0.8, crustH);

            // Sub-bottom fill
            ctx.fillStyle = col.hardness > 0.72 ? '#451a03' : '#291d12';
            ctx.fillRect(x, bedY + crustH, colW + 0.8, h - (bedY + crustH));

            // Water column echoes (fish arches, baitballs, weeds)
            for (const echo of col.echoes) {
              if (echo.kind === 'bottom') continue;
              const ey = (echo.depthMeters / SONAR_MAX_DEPTH) * h;
              if (echo.kind === 'weed') {
                ctx.fillStyle = 'rgba(34, 197, 94, 0.7)';
                ctx.fillRect(x, ey - 2, Math.max(2, colW), 4);
              } else if (echo.kind === 'baitball') {
                ctx.fillStyle =
                  echo.strength > 0.55 ? 'rgba(56, 189, 248, 0.9)' : 'rgba(14, 165, 233, 0.65)';
                ctx.fillRect(x, ey - 2, Math.max(2.5, colW + 0.5), 4);
              } else {
                // Classic fish-arch heat color: Red core -> Yellow -> Cyan rim
                ctx.fillStyle =
                  echo.strength > 0.72
                    ? '#ef4444'
                    : echo.strength > 0.48
                    ? '#facc15'
                    : '#22d3ee';
                const thickness = echo.kind === 'big_fish' ? 7 : 5;
                ctx.fillRect(x, ey - thickness / 2, Math.max(2.6, colW + 0.6), thickness);
              }
            }
          }

          // Vertical live ping cursor at right edge of sonar trace
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.6)';
          ctx.beginPath();
          ctx.moveTo(drawW, 0);
          ctx.lineTo(drawW, h);
          ctx.stroke();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [sonarPlaying, sonarScenario, sonarFreqKHz, sonarSensitivity, sonarShowBaitBall, sonarShowWeeds]);

  const bottomDesc =
    liveStats.hardness > 0.72
      ? '🔴 硬礁石/沉船底（易挂底但藏大鱼）'
      : liveStats.hardness > 0.45
      ? '🟠 砂砾混合底'
      : '🟡 软泥沙底（适合串钩敲底）';

  return (
    <div className="space-y-3.5 text-xs text-slate-600">
      {/* Live Fish Finder Screen */}
      <div className="overflow-hidden rounded-xl border-2 border-slate-800 bg-[#061526] shadow-md">
        <div className="flex items-center justify-between border-b border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-[11px] text-sky-200">
          <span className="inline-flex items-center gap-1.5 font-bold">
            <Radio className="h-3.5 w-3.5 text-emerald-400" />
            模拟声呐屏 ({sonarFreqKHz} kHz)
          </span>
          <span className="font-mono font-bold text-amber-300">
            水深 {liveStats.depth.toFixed(1)}m
          </span>
        </div>
        <canvas ref={canvasRef} width={380} height={175} className="block h-[175px] w-full" />
        <div className="border-t border-slate-800 bg-slate-950/90 px-3 py-1.5 text-[11px] font-semibold text-slate-200">
          当前底质：{bottomDesc}
        </div>
      </div>

      {/* Scenario + Playback Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSonarParam('sonarPlaying', !sonarPlaying)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 font-bold text-white hover:bg-sky-700"
        >
          {sonarPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {sonarPlaying ? '暂停船行' : '继续行驶'}
        </button>

        <div className="flex flex-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5">
          {([200, 83] as SonarFrequency[]).map((freq) => (
            <button
              key={freq}
              type="button"
              onClick={() => setSonarParam('sonarFreqKHz', freq)}
              className={`flex-1 rounded-md py-1 text-[11px] font-bold transition ${
                sonarFreqKHz === freq ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600'
              }`}
            >
              {freq === 200 ? '200kHz 窄波' : '83kHz 宽波'}
            </button>
          ))}
        </div>
      </div>

      {/* Scenario Cards */}
      <div className="grid grid-cols-3 gap-1.5">
        {SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => setSonarParam('sonarScenario', sc.id)}
            className={`rounded-xl border p-2 text-left transition ${
              sonarScenario === sc.id
                ? 'border-sky-500 bg-sky-50 text-sky-950'
                : 'border-slate-200 bg-white hover:border-sky-200'
            }`}
          >
            <div className="text-[11px] font-bold leading-tight">{sc.label}</div>
            <div className="mt-0.5 text-[10px] text-slate-500">{sc.desc}</div>
          </button>
        ))}
      </div>

      {/* Sensitivity & Toggles */}
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/90 p-3">
        <div>
          <div className="mb-1 flex justify-between">
            <span className="font-semibold text-slate-700">声呐灵敏度 (Gain)</span>
            <strong className="text-sky-700">{Math.round(sonarSensitivity * 100)}%</strong>
          </div>
          <input
            type="range"
            min={0.4}
            max={1.0}
            step={0.05}
            value={sonarSensitivity}
            onChange={(e) => setSonarParam('sonarSensitivity', Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>

        <div className="flex gap-2">
          <label className="flex flex-1 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold">
            <input
              type="checkbox"
              checked={sonarShowBaitBall}
              onChange={(e) => setSonarParam('sonarShowBaitBall', e.target.checked)}
              className="accent-sky-600"
            />
            显示中层饵鱼球
          </label>
          <label className="flex flex-1 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold">
            <input
              type="checkbox"
              checked={sonarShowWeeds}
              onChange={(e) => setSonarParam('sonarShowWeeds', e.target.checked)}
              className="accent-sky-600"
            />
            显示水草杂波
          </label>
        </div>
      </div>

      {/* Sonar Legend Cheat Sheet */}
      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3 text-[11.5px] leading-relaxed">
        <div className="font-bold text-slate-800">📖 船上秒懂探鱼器口诀：</div>
        <p>
          • <strong className="text-rose-600">鱼影呈倒月牙弧线</strong>：代表较单尾/大鱼穿过声呐波束中心（越宽越粗的红黄弧，鱼越大）。
        </p>
        <p>
          • <strong className="text-sky-700">蓝色密集斑点团</strong>：中层小杂鱼球，下方常跟着掠食鱼。
        </p>
        <p>
          • <strong className="text-amber-700">底部颜色与粗细</strong>：亮红加粗 = 礁石硬底（防挂底）；暗橙细线 = 泥沙平底（适合串钩贴底钓黄鱼）。
        </p>
      </div>
    </div>
  );
}
