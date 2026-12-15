import { describe, expect, it } from "vitest";
import {
  calcEffectiveGears,
  getClimbingDifficultyLabel,
  validGearRatios,
} from "../effectiveGears";
import {
  formatCalculatorShare,
  formatCompareShare,
  type ShareSetup,
} from "../shareFormat";

const cogs11s28 = [11, 12, 13, 14, 15, 16, 17, 19, 21, 24, 28];
const cogs11s42 = [11, 13, 15, 17, 19, 21, 24, 28, 32, 37, 42];

const setupA: ShareSetup = {
  mode: "multi",
  chainringConfig: "2x",
  frontTeeth: 50,
  frontRings: [50, 34],
  rearTeeth: 17,
  cogs: cogs11s28,
  wheelMm: 2136,
  wheelLabel: '28" / 29" × 28 мм',
  rpm: 85,
};

const setupB: ShareSetup = {
  mode: "multi",
  chainringConfig: "1x",
  frontTeeth: 40,
  frontRings: [40],
  rearTeeth: 17,
  cogs: cogs11s42,
  wheelMm: 2136,
  wheelLabel: '28" / 29" × 40 мм',
  rpm: 85,
};

const fixieSetup: ShareSetup = {
  mode: "fixie",
  chainringConfig: "1x",
  frontTeeth: 48,
  frontRings: [48],
  rearTeeth: 16,
  cogs: [16],
  wheelMm: 2136,
  wheelLabel: '28" / 29" × 28 мм',
  rpm: 85,
};

describe("calcEffectiveGears", () => {
  it("returns a single gear for fixie and all cogs for 1x", () => {
    expect(calcEffectiveGears("fixie", [48], [16])).toEqual({ total: 1, effective: 1 });
    expect(calcEffectiveGears("1x", [40], cogs11s42)).toEqual({ total: 11, effective: 11 });
  });

  it("filters extreme cross-chain combinations on 2x", () => {
    // Outer ring 50 drops largest 2 cogs, inner ring 34 drops smallest 2.
    expect(calcEffectiveGears("2x", [50, 34], [11, 12, 28])).toEqual({
      total: 6,
      effective: 2,
    });
    expect(validGearRatios("2x", [50, 34], [11, 12, 28])).toEqual([34 / 28, 50 / 11]);
  });

  it("deduplicates overlapping ratios on 2x within 3.5 percent", () => {
    // 50/25 and 34/17 are both 2.00 and must be counted once.
    const result = calcEffectiveGears("2x", [50, 34], [11, 12, 17, 19, 25, 28, 32]);
    expect(result).toEqual({ total: 14, effective: 9 });
  });

  it("drops one extreme cog on each end of the 3x middle ring", () => {
    const result = calcEffectiveGears("3x", [50, 39, 30], [11, 13, 15, 17, 19]);
    expect(result).toEqual({ total: 15, effective: 9 });
  });
});

describe("getClimbingDifficultyLabel", () => {
  it("maps easiest ratio thresholds to Russian labels", () => {
    expect(getClimbingDifficultyLabel(0.84)).toBe("легко в любую горку");
    expect(getClimbingDifficultyLabel(0.85)).toBe("нормально для холмов");
    expect(getClimbingDifficultyLabel(1.14)).toBe("нормально для холмов");
    expect(getClimbingDifficultyLabel(1.15)).toBe("тяжеловато в крутые горки");
  });
});

describe("formatCalculatorShare", () => {
  it("formats a 2x share with effective gear dedup and climbing label", () => {
    const text = formatCalculatorShare(setupA);
    const lines = text.split("\n");
    expect(lines).toEqual([
      '⚙️ Расчёт трансмиссии (28" / 29" × 28 мм):',
      "• Спереди: 2x (50/34T)",
      "• Сзади: 11 ск. (11–28T)",
      "• Мин. передаточное: 1.21 (тяжеловато в крутые горки)",
      "• Макс. скорость: 49.5 км/ч (на 85 об/мин)",
      "• Передач: 22 (рабочих без дублей и перекосов: 16) · диапазон 374%",
      "Рассчитано в @BikeApp_bot",
    ]);
    expect(text).not.toMatch(/https?:\/\//);
  });

  it("formats a 1x share without cross-chain clause", () => {
    const text = formatCalculatorShare(setupB);
    expect(text).toContain("• Спереди: 1x (40T)");
    expect(text).toContain("• Сзади: 11 ск. (11–42T)");
    expect(text).toContain("• Мин. передаточное: 0.95 (нормально для холмов)");
    expect(text).toContain("• Передач: 11 · диапазон 382%");
    expect(text).not.toContain("рабочих без дублей");
    expect(text.endsWith("Рассчитано в @BikeApp_bot")).toBe(true);
  });

  it("formats a clean fixie share with skid patches", () => {
    const text = formatCalculatorShare(fixieSetup);
    expect(text).toContain("🚲 Фикс");
    expect(text).toContain("48×16");
    expect(text).toContain("· 85 RPM");
    expect(text).toContain("Скид-патчи: 1 (1 нога) / 2 (обе ноги)");
    expect(text.endsWith("Рассчитано в @BikeApp_bot")).toBe(true);
    expect(text).not.toMatch(/https?:\/\//);
  });
});

describe("formatCompareShare", () => {
  it("formats setup composition with cassette speed count and wheel", () => {
    const text = formatCompareShare(setupA, setupB);
    const lines = text.split("\n");
    expect(lines).toEqual([
      "⚖️ Сравнение трансмиссий (А → Б):",
      '• Сетап А: 2x 50/34T × 11 ск. 11–28T (28" / 29" × 28 мм)',
      '• Сетап Б: 1x 40T × 11 ск. 11–42T (28" / 29" × 40 мм)',
      "📊 Итоги (А / Б):",
      "• Мин. передаточное: 1.21 / 0.95 (Б легче в горку на 22%)",
      "• Скорость (на 85 об/мин): 13.2–49.5 / 10.4–39.6 км/ч",
      "• Покрытие диапазона: 374% / 382% (+7%)",
      "• Рабочих передач (без дублей и перекосов): 16 / 11",
      "Рассчитано в @BikeApp_bot",
    ]);
    expect(text).not.toMatch(/https?:\/\//);
  });

  it("keeps a clean fixie setup line in compare", () => {
    const text = formatCompareShare(fixieSetup, setupB);
    expect(text).toContain('• Сетап А: Фикс 48×16T (28" / 29" × 28 мм)');
  });
});
