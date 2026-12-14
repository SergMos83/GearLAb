import { describe, expect, it } from "vitest";
import {
  calcWheelCircumferenceMm,
  clampTireWidthMm,
  getRimPreset,
  MAX_TIRE_MM,
  MIN_TIRE_MM,
  MM_PER_INCH,
  RIM_PRESETS,
  rimOptionLabel,
  wheelCircFor,
  wheelLabelFor,
} from "../wheelPresets";

describe("RIM_PRESETS", () => {
  it("exposes the seven unified rim diameters with ETRTO BSD values", () => {
    expect(RIM_PRESETS.map((rim) => rim.id)).toEqual([
      "16",
      "20",
      "24",
      "26",
      "27.5",
      "28",
      "32",
    ]);
    expect(getRimPreset("16").bsdMm).toBe(305);
    expect(getRimPreset("20").bsdMm).toBe(406);
    expect(getRimPreset("24").bsdMm).toBe(507);
    expect(getRimPreset("26").bsdMm).toBe(559);
    expect(getRimPreset("27.5").bsdMm).toBe(584);
    expect(getRimPreset("28").bsdMm).toBe(622);
    expect(getRimPreset("32").bsdMm).toBe(686);
  });

  it("formats compact rim dropdown labels with ETRTO BSD", () => {
    expect(rimOptionLabel(getRimPreset("16"))).toBe('16" (305 мм)');
    expect(rimOptionLabel(getRimPreset("28"))).toBe('28" / 29" (622 мм)');
  });

  it("provides context-aware quick tire presets", () => {
    expect(getRimPreset("28").tirePresets.map((p) => p.label)).toEqual([
      "28 мм",
      "32 мм",
      "40 мм",
      "45 мм",
      '2.25"',
      '2.40"',
    ]);
    expect(getRimPreset("26").tirePresets.map((p) => p.label)).toEqual([
      '2.10"',
      '2.35"',
      '4.00"',
      '4.80"',
    ]);
    expect(getRimPreset("20").tirePresets.map((p) => p.label)).toEqual([
      '1.75"',
      '2.00"',
      '4.00"',
    ]);
  });
});

describe("calcWheelCircumferenceMm", () => {
  it("computes 28/29 rim exact circumference across widths", () => {
    expect(calcWheelCircumferenceMm(622, 28)).toBe(2130);
    expect(calcWheelCircumferenceMm(622, 40)).toBe(2205);
    expect(calcWheelCircumferenceMm(622, 2.4 * MM_PER_INCH)).toBe(2337);
  });

  it("computes 26 fatbike 4.8 inch circumference", () => {
    expect(calcWheelCircumferenceMm(559, 4.8 * MM_PER_INCH)).toBe(2522);
  });

  it("computes 20 minivelo 1.75 inch circumference", () => {
    expect(calcWheelCircumferenceMm(406, 1.75 * MM_PER_INCH)).toBe(1555);
  });

  it("computes 32 inch circumference", () => {
    expect(calcWheelCircumferenceMm(686, 2.25 * MM_PER_INCH)).toBe(2514);
  });
});

describe("tire helpers", () => {
  it("clamps tire width to the safe range", () => {
    expect(clampTireWidthMm(5)).toBe(MIN_TIRE_MM);
    expect(clampTireWidthMm(500)).toBe(MAX_TIRE_MM);
    expect(clampTireWidthMm(Number.NaN)).toBe(28);
  });

  it("derives circumference and label from setup fields", () => {
    const setup = { rimId: "28" as const, tireWidthMm: 40 };
    expect(wheelCircFor(setup)).toBe(2205);
    expect(wheelLabelFor(setup)).toBe('28" / 29" × 40 мм');
    expect(wheelLabelFor({ rimId: "26", tireWidthMm: 4.8 * MM_PER_INCH })).toBe(
      '26" × 4.80"',
    );
  });
});
