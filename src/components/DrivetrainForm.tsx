import type { ChainringConfig } from "../types/drivetrain";
import type { SetupState } from "../types/setup";
import {
  applyChainringConfig,
  applyFixieMode,
  MAX_RPM,
  MIN_RPM,
  withRearTeeth,
} from "../core/setupDefaults";
import { trackGearEvent } from "../utils/telemetry";
import { hapticTap } from "../utils/telegram";
import CassettePicker from "./CassettePicker";
import FrontRingPicker from "./FrontRingPicker";
import ToothStepper from "./ToothStepper";
import WheelSelect from "./WheelSelect";
import { ACCENTS, CHIP, type FormAccent } from "./formTheme";

type ModeKey = ChainringConfig | "fixie";

const MODES: { key: ModeKey; label: string }[] = [
  { key: "1x", label: "1x" },
  { key: "2x", label: "2x" },
  { key: "3x", label: "3x" },
  { key: "fixie", label: "Фикс" },
];

interface DrivetrainFormProps {
  value: SetupState;
  onChange: (next: SetupState) => void;
  title: string;
  accent: FormAccent;
  allowFixie?: boolean;
  showCadence?: boolean;
  showWheel?: boolean;
  showFixieRear?: boolean;
  onSendToCalculator?: () => void;
}

export default function DrivetrainForm({
  value,
  onChange,
  title,
  accent,
  allowFixie = true,
  showCadence = true,
  showWheel = true,
  showFixieRear = true,
  onSendToCalculator,
}: DrivetrainFormProps) {
  const theme = ACCENTS[accent];
  const isFixie = value.mode === "fixie";
  const activeMode: ModeKey = isFixie ? "fixie" : value.chainringConfig;
  const modes = allowFixie ? MODES : MODES.filter((mode) => mode.key !== "fixie");
  const fixieRear = isFixie && showFixieRear;

  const selectMode = (key: ModeKey) => {
    hapticTap("light");
    if (key === "fixie") {
      if (value.mode !== "fixie") trackGearEvent("switch_fixie", { from: value.mode });
      onChange(applyFixieMode(value));
    } else {
      onChange(applyChainringConfig(value, key));
      trackGearEvent("shift_gear", { config: key });
    }
  };

  const changeRear = (teeth: number) => {
    onChange(withRearTeeth(value, teeth));
    trackGearEvent("shift_gear", { rearTeeth: teeth, mode: value.mode });
  };

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className={`text-sm font-bold ${theme.text}`}>{title}</h2>
        {onSendToCalculator && (
          <button
            type="button"
            onClick={onSendToCalculator}
            className="rounded-lg border border-slate-600 bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 transition-colors hover:border-slate-500"
          >
            В калькулятор ↗
          </button>
        )}
      </div>
      <div className={`grid gap-1.5 ${allowFixie ? "grid-cols-4" : "grid-cols-3"}`}>
        {modes.map((mode) => (
          <button
            key={mode.key}
            type="button"
            onClick={() => selectMode(mode.key)}
            className={`${CHIP} ${
              activeMode === mode.key ? `${theme.bg} text-white` : "bg-slate-800 text-slate-300"
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <FrontRingPicker value={value} onChange={onChange} accent={accent} />
      {!isFixie && <CassettePicker value={value} onChange={onChange} accent={accent} />}

      {(fixieRear || showWheel) && (
        <div className="mt-3 flex items-end gap-3">
          {fixieRear && (
            <div className="flex flex-col gap-1 text-[11px] text-slate-400">
              Задний ког
              <ToothStepper
                value={value.rearTeeth}
                min={9}
                max={30}
                accent={accent}
                ariaLabel="Задний ког"
                onChange={changeRear}
              />
            </div>
          )}
          {showWheel && <WheelSelect value={value} onChange={onChange} />}
        </div>
      )}

      {showCadence && (
        <label className="mt-3 block text-[11px] text-slate-400">
          Каденс: <span className="font-semibold text-slate-100">{value.rpm} RPM</span>
          <input
            type="range"
            min={MIN_RPM}
            max={MAX_RPM}
            step={1}
            value={value.rpm}
            aria-label="Каденс"
            onChange={(e) => onChange({ ...value, rpm: Number(e.target.value) })}
            className="mt-1 w-full accent-[#F97316]"
          />
        </label>
      )}
    </section>
  );
}
