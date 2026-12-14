import { WHEEL_PRESETS } from "../types/drivetrain";
import type { SetupState } from "../types/setup";
import { hapticTap } from "../utils/telegram";

interface WheelSelectProps {
  value: SetupState;
  onChange: (next: SetupState) => void;
  inline?: boolean;
}

export default function WheelSelect({ value, onChange, inline = false }: WheelSelectProps) {
  return (
    <label
      className={`flex gap-1 text-[11px] text-slate-400 ${
        inline ? "items-center" : "flex-col"
      }`}
    >
      Колесо
      <select
        value={value.wheelId}
        aria-label="Колесо"
        onChange={(e) => {
          hapticTap("light");
          onChange({ ...value, wheelId: e.target.value as SetupState["wheelId"] });
        }}
        className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-100"
      >
        {WHEEL_PRESETS.map((wheel) => (
          <option key={wheel.id} value={wheel.id}>
            {wheel.label}
          </option>
        ))}
      </select>
    </label>
  );
}
