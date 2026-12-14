import { hapticTap } from "../utils/telegram";
import { ACCENTS, type FormAccent } from "./formTheme";

interface ToothStepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  accent: FormAccent;
  ariaLabel: string;
}

const BTN =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-lg font-bold leading-none text-slate-100 disabled:opacity-35";

export default function ToothStepper({
  value,
  min,
  max,
  onChange,
  accent,
  ariaLabel,
}: ToothStepperProps) {
  const theme = ACCENTS[accent];
  const apply = (raw: number) => {
    if (!Number.isFinite(raw)) return;
    const next = Math.min(max, Math.max(min, Math.round(raw)));
    if (next === value) return;
    onChange(next);
  };
  const step = (delta: number) => {
    const next = Math.min(max, Math.max(min, value + delta));
    if (next === value) return;
    hapticTap("light");
    onChange(next);
  };

  return (
    <div className={`inline-flex items-center gap-1 rounded-lg border ${theme.border} bg-slate-900/60 p-1`}>
      <button
        type="button"
        aria-label={`Уменьшить ${ariaLabel}`}
        disabled={value <= min}
        onClick={() => step(-1)}
        className={BTN}
      >
        −
      </button>
      <div className="flex min-w-[3.25rem] items-center justify-center">
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          aria-label={ariaLabel}
          onChange={(e) => apply(Number(e.target.value))}
          className="w-10 appearance-none bg-transparent text-center text-sm font-semibold text-white outline-none"
        />
        <span className="text-xs text-slate-400">T</span>
      </div>
      <button
        type="button"
        aria-label={`Увеличить ${ariaLabel}`}
        disabled={value >= max}
        onClick={() => step(1)}
        className={BTN}
      >
        +
      </button>
    </div>
  );
}
