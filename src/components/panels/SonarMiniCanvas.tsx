import { useEffect, useRef, useState } from 'react';
import {
  SONAR_MAX_DEPTH,
  SONAR_WORLD_SPAN,
  sampleSonarColumn,
  type SonarFrequency,
} from '../../physics/sonarPhysics';
import { sonarSimClock } from '../../physics/sonarClock';
import { useAppStore } from '../../store/useAppStore';

export function SonarMiniCanvas() {
  const activeSpecies = useAppStore((s) => s.activeSpecies);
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
  const [liveStats, setLiveStats] = useState({ depth: 18.0, hardness: 0.35 });

  useEffect(() => {
    const cols = 120;
    const pre: typeof historyRef.current = [];
    const startX = sonarSimClock.boatX;
    for (let i = cols - 1; i >= 0; i--) {
      const bx = (startX - i * 0.16 + SONAR_WORLD_SPAN * 4) % SONAR_WORLD_SPAN;
      const sample = sampleSonarColumn({
        boatX: bx,
        scenario: sonarScenario,
        freqKHz: sonarFreqKHz,
        sensitivity: sonarSensitivity,
        showBaitBall: sonarShowBaitBall,
        showWeeds: sonarShowWeeds,
        species: activeSpecies,
        time: sonarSimClock.time,
      });
      pre.push({
        seabedDepth: sample.seabed.depthMeters,
        hardness: sample.seabed.hardness,
        echoes: sample.echoes,
      });
    }
    historyRef.current = pre;
  }, [
    activeSpecies,
    sonarScenario,
    sonarFreqKHz,
    sonarSensitivity,
    sonarShowBaitBall,
    sonarShowWeeds,
  ]);

  useEffect(() => {
    let raf = 0;
    let lastTs = performance.now();
    let accum = 0;

    const draw = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (sonarPlaying) {
        sonarSimClock.time += dt;
        sonarSimClock.boatX = (sonarSimClock.boatX + dt * 1.9) % SONAR_WORLD_SPAN;
        accum += dt;
        if (accum >= 0.065) {
          accum = 0;
          const col = sampleSonarColumn({
            boatX: sonarSimClock.boatX,
            scenario: sonarScenario,
            freqKHz: sonarFreqKHz,
            sensitivity: sonarSensitivity,
            showBaitBall: sonarShowBaitBall,
            showWeeds: sonarShowWeeds,
            species: activeSpecies,
            time: sonarSimClock.time,
          });
          historyRef.current.push({
            seabedDepth: col.seabed.depthMeters,
            hardness: col.seabed.hardness,
            echoes: col.echoes,
          });
          if (historyRef.current.length > 130) {
            historyRef.current.shift();
          }
          setLiveStats({ depth: col.seabed.depthMeters, hardness: col.seabed.hardness });
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.fillStyle = '#071729';
          ctx.fillRect(0, 0, w, h);

          ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
          ctx.lineWidth = 1;
          ctx.fillStyle = '#94a3b8';
          ctx.font = '600 9px monospace';
          for (const d of [5, 10, 15, 20, 25]) {
            const y = (d / SONAR_MAX_DEPTH) * h;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w - 26, y);
            ctx.stroke();
            ctx.fillText(`${d}m`, w - 24, y + 3);
          }

          const cols = historyRef.current;
          const drawW = w - 28;
          const colW = drawW / Math.max(1, cols.length);

          for (let i = 0; i < cols.length; i++) {
            const col = cols[i];
            const x = i * colW;
            const bedY = (col.seabedDepth / SONAR_MAX_DEPTH) * h;

            const crustH = 3.5 + col.hardness * 7.5;
            ctx.fillStyle =
              col.hardness > 0.72
                ? '#ef4444'
                : col.hardness > 0.45
                ? '#f97316'
                : '#d97706';
            ctx.fillRect(x, bedY, colW + 0.8, crustH);

            ctx.fillStyle = col.hardness > 0.72 ? '#451a03' : '#261a10';
            ctx.fillRect(x, bedY + crustH, colW + 0.8, h - (bedY + crustH));

            for (const echo of col.echoes) {
              if (echo.kind === 'bottom') continue;
              const ey = (echo.depthMeters / SONAR_MAX_DEPTH) * h;
              if (echo.kind === 'weed') {
                ctx.fillStyle = 'rgba(34, 197, 94, 0.72)';
                ctx.fillRect(x, ey - 2, Math.max(2, colW), 3.5);
              } else if (echo.kind === 'baitball') {
                ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
                ctx.fillRect(x, ey - 1.5, Math.max(2.2, colW + 0.5), 3);
              } else {
                ctx.fillStyle =
                  echo.kind === 'hairtail'
                    ? '#e2e8f0'
                    : echo.strength > 0.72
                    ? '#ef4444'
                    : echo.strength > 0.48
                    ? '#facc15'
                    : '#22d3ee';
                const thickness = echo.kind === 'big_fish' ? 6 : 4;
                ctx.fillRect(x, ey - thickness / 2, Math.max(2.4, colW + 0.5), thickness);
              }
            }
          }

          ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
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
  }, [
    activeSpecies,
    sonarPlaying,
    sonarScenario,
    sonarFreqKHz,
    sonarSensitivity,
    sonarShowBaitBall,
    sonarShowWeeds,
  ]);

  return (
    <div className="space-y-2 rounded-xl border border-slate-700/80 bg-[#071729] p-2.5 text-slate-100 shadow-lg">
      <div className="flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 font-bold text-cyan-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            探鱼器声呐
          </span>
          <span className="font-mono text-[10.5px] text-slate-300">
            水深 {liveStats.depth.toFixed(1)}m · {liveStats.hardness > 0.72 ? '🔴硬底' : '🟡泥沙'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {([200, 83] as SonarFrequency[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setSonarParam('sonarFreqKHz', f)}
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold transition ${
                sonarFreqKHz === f
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {f}kHz
            </button>
          ))}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={280}
        height={138}
        className="block h-[132px] w-full rounded-lg border border-slate-700/90"
      />

      <div className="flex items-center justify-between text-[10px] text-slate-400">
        <span>
          {activeSpecies === 'hairtail'
            ? '白/红条回波：半水 7~13m 悬停带鱼带'
            : '倒月牙弧线 = 鱼群游过波束锥 · 底线粗红 = 暗礁/沉船'}
        </span>
      </div>
    </div>
  );
}
