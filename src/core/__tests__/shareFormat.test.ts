import { describe, expect, it } from "vitest";
import { formatCalculatorShare, formatCompareShare } from "../shareFormat";

const baseGear = {
  frontTeeth: 48,
  rearTeeth: 16,
  wheelMm: 2136,
  wheelLabel: "700x28c",
  rpm: 85,
};

describe("shareFormat", () => {
  it("formats fixie calculator share with skid patches and bot footer", () => {
    const text = formatCalculatorShare(baseGear, "fixie");
    expect(text).toContain("48×16");
    expect(text).toContain("Скид-патчи: 1 (1 нога) / 2 (обе ноги)");
    expect(text).toContain("@BikeApp_bot");
    expect(text.endsWith("Рассчитано в @BikeApp_bot")).toBe(true);
    expect(text).not.toMatch(/https?:\/\//);
  });

  it("formats multi calculator share with chainring config", () => {
    const text = formatCalculatorShare(
      { ...baseGear, frontTeeth: 50, rearTeeth: 17 },
      "multi",
      "2x",
    );
    expect(text).toContain("Трансмиссия 2x");
    expect(text).toContain("50×17");
    expect(text).toContain("700x28c");
    expect(text).not.toMatch(/https?:\/\//);
    expect(text.endsWith("Рассчитано в @BikeApp_bot")).toBe(true);
  });

  it("formats A/B compare share without urls", () => {
    const text = formatCompareShare(
      { ...baseGear, frontTeeth: 34, rearTeeth: 34 },
      { ...baseGear, frontTeeth: 50, rearTeeth: 17 },
    );
    expect(text).toContain("Сетап А:");
    expect(text).toContain("Сетап Б:");
    expect(text).toContain("Разница скорости:");
    expect(text.endsWith("Рассчитано в @BikeApp_bot")).toBe(true);
    expect(text).not.toMatch(/https?:\/\//);
  });
});
