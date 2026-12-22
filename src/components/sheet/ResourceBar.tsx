import { INPUT_CLASS, LABEL_CLASS } from '../../types/sheet';
import { parseIntOrZero } from '../../utils/sheetHelpers';

interface ResourceBarProps {
  label: string;
  current: number;
  max: number;
  colorClass: string;
  editMode: boolean;
  onAdjust: (delta: number) => void;
  onSetCurrent: (value: number) => void;
  onSetMax: (value: number) => void;
}

export function ResourceBar({
  label,
  current,
  max,
  colorClass,
  editMode,
  onAdjust,
  onSetCurrent,
  onSetMax,
}: ResourceBarProps) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (current / max) * 100)) : 0;

  if (editMode) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-200">
            {label}
          </span>
          <span
            className={`h-2 w-12 rounded-full ${colorClass}`}
            aria-hidden="true"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-0.5">
            <span className={LABEL_CLASS}>Atual</span>
            <input
              type="number"
              value={current}
              onChange={(e) => onSetCurrent(parseIntOrZero(e.target.value))}
              className={`${INPUT_CLASS} text-center font-mono`}
            />
          </label>
          <label className="space-y-0.5">
            <span className={LABEL_CLASS}>Máximo</span>
            <input
              type="number"
              min={0}
              value={max}
              onChange={(e) =>
                onSetMax(Math.max(0, parseIntOrZero(e.target.value)))
              }
              className={`${INPUT_CLASS} text-center font-mono`}
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
        <span>{label}</span>
        <span>
          {current} / {max}
        </span>
      </div>
      <div className="relative flex h-6 items-center overflow-hidden rounded border border-zinc-800 bg-zinc-950">
        <div
          className={`h-full transition-all ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-1.5 text-xs font-bold text-white">
          <button
            type="button"
            onClick={() => onAdjust(-5)}
            className="rounded px-1 hover:bg-black/30"
          >
            &lt;&lt;
          </button>
          <button
            type="button"
            onClick={() => onAdjust(-1)}
            className="rounded px-1 hover:bg-black/30"
          >
            &lt;
          </button>
          <span className="drop-shadow">{current}</span>
          <button
            type="button"
            onClick={() => onAdjust(1)}
            className="rounded px-1 hover:bg-black/30"
          >
            &gt;
          </button>
          <button
            type="button"
            onClick={() => onAdjust(5)}
            className="rounded px-1 hover:bg-black/30"
          >
            &gt;&gt;
          </button>
        </div>
      </div>
    </div>
  );
}