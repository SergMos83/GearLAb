import { useState } from "react";
import type { SetupState } from "../types/setup";
import {
  calcWheelCircumferenceMm,
  clampTireWidthMm,
  getRimPreset,
  MAX_TIRE_MM,
  MIN_TIRE_MM,
  MM_PER_INCH,
  RIM_PRESETS,
  rimOptionLabel,
} from "../core/wheelPresets";
import { hapticTap } from "../utils/telegram";
import { ACCENTS, type FormAccent } from "./formTheme";

type TireUnit = "mm" | "in";

const STEP_IN = 0.05;
const BTN =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-slate-800 text-base font-bold leading-none text-slate-100 disabled:opacity-35";
const PILL = "rounded-full border px-2 py-0.5 text-[10px] transition-colors";

interface WheelTirePickerProps {
  value: SetupState;
  onChange: (next: SetupState) => void;
  accent?: FormAccent;
}

const formatValue = (mm: number, unit: TireUnit): string =>
  unit === "mm" ? String(Math.round(mm)) : (mm / MM_PER_INCH).toFixed(2);

export default function WheelTirePicker({
  value,
  onChange,
  accent = "blue",
}: WheelTirePickerProps) {
  const [unit, setUnit] = useState<TireUnit>("mm");
  const [draft, setDraft] = useState<string | null>(null);
  const theme = ACCENTS[accent];
  const rim = getRimPreset(value.rimId);
  const stepMm = unit === "mm" ? 1 : STEP_IN * MM_PER_INCH;
  const circumference = calcWheelCircumferenceMm(rim.bsdMm, value.tireWidthMm);

  const applyMm = (rawMm: number) => {
    const next = clampTireWidthMm(rawMm);
    if (next === value.tireWidthMm) return;
    onChange({ ...value, tireWidthMm: next });
  };

  const step = (direction: number) => {
    hapticTap("light");
    applyMm(value.tireWidthMm + direction * stepMm);
  };

  const handleInput = (text: string) => {
    setDraft(text);
    const parsed = Number(text);
    if (text.trim() === "" || !Number.isFinite(parsed)) return;
    const mm = unit === "mm" ? parsed : parsed * MM_PER_INCH;
    if (mm >= MIN_TIRE_MM && mm <= MAX_TIRE_MM) applyMm(mm);
  };

  const switchUnit = (next: TireUnit) => {
    hapticTap("light");
    setUnit(next);
    setDraft(null);
  };

  const display = draft ?? formatValue(value.tireWidthMm, unit);

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col text-[11px] text-slate-400">
          <span className="flex h-7 items-center">Диаметр обода</span>
          <select
            value={value.rimId}
            aria-label="Диаметр обода"
            onChange={(e) => {
              hapticTap("light");
              onChange({ ...value, rimId: e.target.value as SetupState["rimId"] });
            }}
            className="h-11 rounded-lg border border-slate-700 bg-slate-800 px-2 text-[12px] text-slate-100"
          >
            {RIM_PRESETS.map((item) => (
              <option key={item.id} value={item.id}>
                {rimOptionLabel(item)}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-col text-[11px] text-slate-400">
          <div className="flex h-7 items-center justify-between gap-1">
            <span>Ширина покрышки</span>
            <div className="flex shrink-0 rounded-full bg-slate-800 p-0.5 text-[10px]">
              {(["mm", "in"] as TireUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-label={u === "mm" ? "Миллиметры" : "Дюймы"}
                  onClick={() => switchUnit(u)}
                  className={`rounded-full px-1.5 py-0.5 font-semibold leading-none ${
                    unit === u ? `${theme.bg} text-white` : "text-slate-400"
                  }`}
                >
                  {u === "mm" ? "мм" : "дюймы"}
                </button>
              ))}
            </div>
          </div>
          <div className={`flex h-11 items-center gap-1 rounded-lg border ${theme.border} bg-slate-900/60 p-1`}>
            <button type="button" aria-label="Уменьшить ширину" onClick={() => step(-1)} className={BTN}>−</button>
            <input
              type="number"
              inputMode="decimal"
              aria-label="Ширина покрышки"
              value={display}
              onChange={(e) => handleInput(e.target.value)}
              onBlur={() => setDraft(null)}
              className="min-w-0 flex-1 bg-transparent text-center text-sm font-semibold text-white outline-none"
            />
            <button type="button" aria-label="Увеличить ширину" onClick={() => step(1)} className={BTN}>+</button>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {rim.tirePresets.map((preset) => {
          const active = Math.abs(preset.mm - value.tireWidthMm) < 0.6;
          const tone = active
            ? `${theme.bg} border-transparent text-white`
            : "border-slate-700 bg-slate-800 text-slate-300";
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                hapticTap("light");
                setUnit(preset.label.trim().endsWith('"') ? "in" : "mm");
                setDraft(null);
                applyMm(preset.mm);
              }}
              className={`${PILL} ${tone}`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
      <div className="text-[10px] text-slate-500">
        Длина окружности: <span className="font-semibold text-slate-300">{circumference} мм</span>
      </div>
    </div>
  );
}
