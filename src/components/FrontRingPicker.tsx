import { FIXIE_RING_PRESETS, FRONT_RING_PRESETS, withFrontRing } from "../core/setupDefaults";
import { trackGearEvent } from "../utils/telemetry";
import { hapticTap } from "../utils/telegram";
import type { SetupState } from "../types/setup";
import { ACCENTS, SMALL_CHIP, type FormAccent } from "./formTheme";

interface FrontRingPickerProps {
  value: SetupState;
  onChange: (next: SetupState) => void;
  accent: FormAccent;
}

export default function FrontRingPicker({ value, onChange, accent }: FrontRingPickerProps) {
  const isFixie = value.mode === "fixie";
  const theme = ACCENTS[accent];
  const presets = isFixie ? FIXIE_RING_PRESETS : FRONT_RING_PRESETS[value.chainringConfig];

  const selectPreset = (combo: number[]) => {
    hapticTap("light");
    onChange({ ...value, frontRings: combo.slice(), activeFrontIndex: 0 });
    trackGearEvent("shift_gear", { frontRings: combo.join("/") });
  };

  return (
    <div className="mt-3">
      <div className="mb-1 text-[11px] uppercase tracking-wide text-slate-400">
        Передние звёзды
      </div>
      <div className="flex flex-wrap gap-2">
        {value.frontRings.map((teeth, index) => (
          <div
            key={index}
            className={`flex items-center gap-1 rounded-lg border px-2 py-1 ${
              index === value.activeFrontIndex ? theme.border : "border-slate-700"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                onChange({ ...value, activeFrontIndex: index });
                trackGearEvent("shift_gear", { activeFrontIndex: index });
              }}
              className="text-[10px] text-slate-400"
            >
              К{index + 1}
            </button>
            <input
              type="number"
              min={20}
              max={60}
              value={teeth}
              aria-label={`Звезда ${index + 1}`}
              onChange={(e) => onChange(withFrontRing(value, index, Number(e.target.value)))}
              className="w-12 bg-transparent text-right text-sm font-semibold text-white outline-none"
            />
            <span className="text-xs text-slate-400">T</span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex flex-wrap gap-1">
        {presets.map((combo) => (
          <button
            key={combo.join("/")}
            type="button"
            onClick={() => selectPreset(combo)}
            className={`${SMALL_CHIP} bg-slate-800 text-slate-300 hover:bg-slate-700`}
          >
            {combo.join("/")}
          </button>
        ))}
      </div>
    </div>
  );
}
