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

const sortPresets = (list: number[][]): number[][] =>
  [...list].sort((a, b) => Math.max(...a) - Math.max(...b));

export default function FrontRingPicker({ value, onChange, accent }: FrontRingPickerProps) {
  const isFixie = value.mode === "fixie";
  const theme = ACCENTS[accent];
  const presets = sortPresets(
    isFixie ? FIXIE_RING_PRESETS : FRONT_RING_PRESETS[value.chainringConfig],
  );
  // 1 = smallest chainring (matches schematic stepper numbering).
  const ringsAsc = value.frontRings
    .map((teeth, index) => ({ teeth, index }))
    .sort((a, b) => a.teeth - b.teeth);

  const selectPreset = (combo: number[]) => {
    hapticTap("light");
    onChange({ ...value, frontRings: combo.slice(), activeFrontIndex: 0 });
    trackGearEvent("shift_gear", { frontRings: combo.join("/") });
  };

  const selectRing = (index: number) => {
    if (index === value.activeFrontIndex) return;
    hapticTap("light");
    onChange({ ...value, activeFrontIndex: index });
    trackGearEvent("shift_gear", { activeFrontIndex: index });
  };

  return (
    <div className="mt-3">
      <div className="mb-1 text-[11px] uppercase tracking-wide text-slate-400">
        Передние звёзды
      </div>
      <div className="flex flex-wrap gap-1">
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
      <div className="mt-2 flex flex-wrap gap-2">
        {ringsAsc.map(({ teeth, index }, rank) => (
          <div key={index} className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={`Выбрать звезду ${rank + 1}`}
              onClick={() => selectRing(index)}
              className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                index === value.activeFrontIndex
                  ? `${theme.bg} text-white`
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {rank + 1}
            </button>
            <ToothStepper
              value={teeth}
              min={20}
              max={60}
              accent={accent}
              ariaLabel={`Звезда ${rank + 1}`}
              onChange={(next) => onChange(withFrontRing(value, index, next))}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
