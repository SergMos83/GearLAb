import { MAX_RPM, MIN_RPM } from "../core/setupDefaults";
import { hapticTap } from "../utils/telegram";

interface CadenceSliderProps {
  value: number;
  onChange: (rpm: number) => void;
  label?: string;
}

export default function CadenceSlider({
  value,
  onChange,
  label = "Каденс (RPM)",
}: CadenceSliderProps) {
  return (
    <label className="block rounded-xl border border-slate-700 bg-slate-900/70 p-3 text-[11px] text-slate-400">
      {label}: <span className="font-semibold text-slate-100">{value} RPM</span>
      <input
        type="range"
        min={MIN_RPM}
        max={MAX_RPM}
        step={1}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={() => hapticTap("light")}
        className="mt-2 w-full accent-[#F97316]"
      />
    </label>
  );
}
