import { WHEEL_PRESETS, type ChainringConfig } from "../types/drivetrain";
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
}

export default function DrivetrainForm({
  value,
  onChange,
  title,
  accent,
  allowFixie = true,
  showCadence = true,
}: DrivetrainFormProps) {
  const theme = ACCENTS[accent];
  const isFixie = value.mode === "fixie";
  const activeMode: ModeKey = isFixie ? "fixie" : value.chainringConfig;
  const modes = allowFixie ? MODES : MODES.filter((mode) => mode.key !== "fixie");
  const rearLabel = isFixie ? "Задний ког" : "Задняя звезда";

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
      <h2 className={`mb-2 text-sm font-bold ${theme.text}`}>{title}</h2>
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

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-[11px] text-slate-400">
          {rearLabel}
          {isFixie ? (
            <ToothStepper
              value={value.rearTeeth}
              min={9}
              max={30}
              accent={accent}
              ariaLabel="Задний ког"
              onChange={changeRear}
            />
          ) : (
            <select
              value={value.rearTeeth}
              aria-label="Задняя звезда"
              onChange={(e) => changeRear(Number(e.target.value))}
              className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-slate-100"
            >
              {value.cogs.map((cog) => (
                <option key={cog} value={cog}>
                  {cog}T
                </option>
              ))}
            </select>
          )}
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-slate-400">
          Колесо
          <select
            value={value.wheelId}
            aria-label="Колесо"
            onChange={(e) => onChange({ ...value, wheelId: e.target.value as SetupState["wheelId"] })}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-slate-100"
          >
            {WHEEL_PRESETS.map((wheel) => (
              <option key={wheel.id} value={wheel.id}>
                {wheel.label}
              </option>
            ))}
          </select>
        </label>
      </div>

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
