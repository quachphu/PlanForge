import type { ViewMode } from '../../store/houseStore';

interface Props {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export function ViewToggle({ mode, onChange }: Props) {
  return (
    <div className="flex items-center gap-1 bg-[#1A1D26]/80 border border-white/10 rounded-lg p-1 backdrop-blur-sm">
      {(['2d', '3d'] as ViewMode[]).map((m) => (
        <button
          key={m}
          onClick={() => onChange(m)}
          className={`px-4 py-1.5 rounded-md text-xs font-mono font-semibold tracking-widest uppercase transition-all duration-150 ${
            mode === m
              ? 'bg-[#E8D5B0] text-[#0F1117] shadow-sm'
              : 'text-[#6B7280] hover:text-[#F0EDE8]'
          }`}
        >
          {m}
        </button>
      ))}
    </div>
  );
}
