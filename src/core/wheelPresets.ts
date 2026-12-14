import type { RimId, RimPreset, TirePreset } from "../types/drivetrain";
import type { SetupState } from "../types/setup";

export const MM_PER_INCH = 25.4;
export const DEFAULT_RIM_ID: RimId = "28";
export const DEFAULT_TIRE_MM = 28;
export const MIN_TIRE_MM = 18;
export const MAX_TIRE_MM = 135;

const round2 = (value: number) => Math.round(value * 100) / 100;
const inch = (value: number): number => round2(value * MM_PER_INCH);
const asIn = (inches: number): TirePreset => ({
  mm: inch(inches),
  label: `${inches.toFixed(2)}"`,
});
const asMm = (mm: number): TirePreset => ({ mm, label: `${mm} мм` });

export const RIM_PRESETS: RimPreset[] = [
  { id: "16", label: '16"', bsdMm: 305, note: "Детский / BMX", tirePresets: [asMm(35), asIn(1.75)] },
  { id: "20", label: '20"', bsdMm: 406, note: "Минивело / Складной", tirePresets: [asIn(1.75), asIn(2), asIn(4)] },
  { id: "24", label: '24"', bsdMm: 507, note: "МТБ / Подростковый", tirePresets: [asIn(1.75), asIn(2.1), asIn(2.4)] },
  { id: "26", label: '26"', bsdMm: 559, note: "МТБ / Фэт", tirePresets: [asIn(2.1), asIn(2.35), asIn(4), asIn(4.8)] },
  { id: "27.5", label: '27.5"', bsdMm: 584, note: "650B", tirePresets: [asIn(2), asIn(2.2), asIn(2.4), asIn(2.8)] },
  {
    id: "28",
    label: '28" / 29"',
    bsdMm: 622,
    note: "Шоссе / Грэвел / 29er",
    tirePresets: [asMm(28), asMm(32), asMm(40), asMm(45), asIn(2.25), asIn(2.4)],
  },
  { id: "32", label: '32"', bsdMm: 686, note: "Найнер / Туринг", tirePresets: [asIn(2), asIn(2.25), asIn(2.4), asIn(2.6)] },
];

export function getRimPreset(id: RimId): RimPreset {
  return RIM_PRESETS.find((rim) => rim.id === id) ?? RIM_PRESETS[5];
}

/** Compact dropdown label that never truncates on mobile: 28" / 29" (622 мм). */
export function rimOptionLabel(rim: RimPreset): string {
  return `${rim.label} (${rim.bsdMm} мм)`;
}

/** Exact wheel circumference in millimeters from ETRTO bead seat + tire width. */
export function calcWheelCircumferenceMm(bsdMm: number, tireWidthMm: number): number {
  return Math.round(Math.PI * (bsdMm + 2 * tireWidthMm));
}

export function clampTireWidthMm(mm: number): number {
  if (!Number.isFinite(mm)) return DEFAULT_TIRE_MM;
  return Math.round(Math.min(MAX_TIRE_MM, Math.max(MIN_TIRE_MM, mm)) * 100) / 100;
}

export function wheelCircFor(setup: Pick<SetupState, "rimId" | "tireWidthMm">): number {
  const rim = getRimPreset(setup.rimId);
  return calcWheelCircumferenceMm(rim.bsdMm, setup.tireWidthMm);
}

export function wheelLabelFor(setup: Pick<SetupState, "rimId" | "tireWidthMm">): string {
  const rim = getRimPreset(setup.rimId);
  const mm = setup.tireWidthMm;
  const widthLabel =
    Math.abs(mm - Math.round(mm)) < 0.05
      ? `${Math.round(mm)} мм`
      : `${(mm / MM_PER_INCH).toFixed(2)}"`;
  return `${rim.label} × ${widthLabel}`;
}
