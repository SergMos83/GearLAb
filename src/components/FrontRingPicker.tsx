import { FIXIE_RING_PRESETS, FRONT_RING_PRESETS, withFrontRing } from "../core/setupDefaults";
import { trackGearEvent } from "../utils/telemetry";
import { hapticTap } from "../utils/telegram";
import type { SetupState } from "../types/setup";
import { ACCENTS, SMALL_CHIP, type FormAccent } from "./formTheme";
import ToothStepper from "./ToothStepper";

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
            className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${
              index === value.activeFrontIndex ? theme.border : "border-slate-700"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                onChange({ ...value, activeFrontIndex: index });
                trackGearEvent("shift_gear", { activeFrontIndex: index });
              }}
              className="text-[11px] font-semibold text-slate-400"
            >
              К{index + 1}
            </button>
            <ToothStepper
              value={teeth}
              min={20}
              max={60}
              accent={accent}
              ariaLabel={`Звезда ${index + 1}`}
              onChange={(next) => onChange(withFrontRing(value, index, next))}
            />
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
