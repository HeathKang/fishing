import { Html } from '@react-three/drei';
import { useAppStore } from '../../store/useAppStore';

interface LabelPinProps {
  position: [number, number, number];
  text: string;
  active?: boolean;
  tone?: 'sky' | 'amber' | 'teal' | 'rose' | 'navy';
  compact?: boolean;
  onClick?: () => void;
}

const TONE_MAP = {
  sky: 'bg-white/92 text-slate-800 border-slate-300/90',
  amber: 'bg-amber-50/95 text-amber-950 border-amber-400/80',
  teal: 'bg-teal-50/95 text-teal-950 border-teal-500/70',
  rose: 'bg-rose-50/95 text-rose-950 border-rose-400/80',
  navy: 'bg-slate-900/90 text-slate-100 border-sky-400/50',
};

export function LabelPin({
  position,
  text,
  active = false,
  tone = 'sky',
  compact = false,
  onClick,
}: LabelPinProps) {
  const showLabels = useAppStore((s) => s.showLabels);
  const activeMode = useAppStore((s) => s.activeMode);
  const timeOfDay = useAppStore((s) => s.timeOfDay);
  if (!showLabels) return null;

  const isNight = activeMode === 'workbench' && timeOfDay === 'night';
  const effectiveTone = isNight && tone === 'sky' ? 'navy' : tone;

  return (
    <Html position={position} center zIndexRange={[8, 0]}>
      <button
        type="button"
        onClick={onClick}
        className={`pointer-events-auto whitespace-nowrap rounded-md border font-medium tracking-tight shadow-sm backdrop-blur-sm transition-transform hover:scale-105 ${
          compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
        } ${
          active
            ? 'border-[#149895] bg-[#149895] text-white shadow ring-2 ring-[#149895]/30'
            : TONE_MAP[effectiveTone]
        }`}
      >
        {text}
      </button>
    </Html>
  );
}
