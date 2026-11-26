import { Html } from '@react-three/drei';
import { useAppStore } from '../../store/useAppStore';

interface LabelPinProps {
  position: [number, number, number];
  text: string;
  active?: boolean;
  tone?: 'sky' | 'amber' | 'teal' | 'rose';
  onClick?: () => void;
}

const TONE_MAP = {
  sky: 'bg-white/92 text-slate-800 border-sky-400',
  amber: 'bg-amber-50/95 text-amber-950 border-amber-400',
  teal: 'bg-teal-50/95 text-teal-950 border-teal-400',
  rose: 'bg-rose-50/95 text-rose-950 border-rose-400',
};

export function LabelPin({
  position,
  text,
  active = false,
  tone = 'sky',
  compact = false,
  onClick,
}: LabelPinProps & { compact?: boolean }) {
  const showLabels = useAppStore((s) => s.showLabels);
  if (!showLabels) return null;

  return (
    <Html position={position} center zIndexRange={[10, 0]}>
      <button
        type="button"
        onClick={onClick}
        className={`pointer-events-auto whitespace-nowrap rounded-full border shadow-sm backdrop-blur-sm transition-transform hover:scale-105 ${
          compact ? 'px-2 py-0.5 text-[10px] font-semibold' : 'px-2.5 py-0.5 text-[11px] font-semibold'
        } ${
          active
            ? 'border-sky-600 bg-sky-600 text-white shadow-md ring-2 ring-sky-300'
            : TONE_MAP[tone]
        }`}
      >
        {text}
      </button>
    </Html>
  );
}
