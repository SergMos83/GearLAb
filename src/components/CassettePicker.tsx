import { useState } from "react";
import { CASSETTE_PRESETS, getCassettePreset } from "../core/cassettes";
import { applyCassette, CASSETTE_SPEEDS } from "../core/setupDefaults";
import { trackGearEvent } from "../utils/telemetry";
import { hapticTap } from "../utils/telegram";
import type { SetupState } from "../types/setup";
import { ACCENTS, SMALL_CHIP, type FormAccent } from "./formTheme";

interface CassettePickerProps {
  value: SetupState;
  onChange: (next: SetupState) => void;
  accent: FormAccent;
}

export default function CassettePicker({ value, onChange, accent }: CassettePickerProps) {
  const [speedFilter, setSpeedFilter] = useState<number | "all">("all");
  const theme = ACCENTS[accent];
  const filtered =
    speedFilter === "all"
      ? CASSETTE_PRESETS
      : CASSETTE_PRESETS.filter((preset) => preset.speeds === speedFilter);
  const current = getCassettePreset(value.cassetteId);
  const options = current && !filtered.includes(current) ? [current, ...filtered] : filtered;

  return (
    <div className="mt-3">
      <div className="mb-1 text-[11px] uppercase tracking-wide text-slate-400">Кассета</div>
      <div className="mb-1.5 flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setSpeedFilter("all")}
          className={`${SMALL_CHIP} ${
            speedFilter === "all" ? `${theme.bg} text-white` : "bg-slate-800 text-slate-300"
          }`}
        >
          Все
        </button>
        {CASSETTE_SPEEDS.map((speed) => (
          <button
            key={speed}
            type="button"
            onClick={() => setSpeedFilter(speed)}
            className={`${SMALL_CHIP} ${
              speedFilter === speed ? `${theme.bg} text-white` : "bg-slate-800 text-slate-300"
            }`}
          >
            {speed}
          </button>
        ))}
      </div>
      <select
        value={value.cassetteId}
        aria-label="Кассета"
        onChange={(e) => {
          hapticTap("light");
          onChange(applyCassette(value, e.target.value));
          trackGearEvent("shift_gear", { cassetteId: e.target.value });
        }}
        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-slate-100"
      >
        {options.map((preset) => (
          <option key={preset.id} value={preset.id}>
            {preset.label}
          </option>
        ))}
      </select>
    </div>
  );
}
