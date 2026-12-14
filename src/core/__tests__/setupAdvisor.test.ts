import { describe, expect, it } from "vitest";
import { speedKmh } from "../drivetrainMath";
import {
  buildComparisonVerdict,
  getNeighborCogs,
} from "../setupAdvisor";

describe("getNeighborCogs", () => {
  it("returns rear-1T harder and rear+1T easier previews", () => {
    const result = getNeighborCogs(50, 17, 2136, 90);

    expect(result.base.rearTeeth).toBe(17);
    expect(result.base.speedDeltaKmh).toBe(0);

    expect(result.harder.rearTeeth).toBe(16);
    expect(result.harder.ratio).toBeCloseTo(50 / 16, 5);
    expect(result.harder.speedDeltaKmh).toBeGreaterThan(0);

    expect(result.easier.rearTeeth).toBe(18);
    expect(result.easier.ratio).toBeCloseTo(50 / 18, 5);
    expect(result.easier.speedDeltaKmh).toBeLessThan(0);

    expect(result.harder.speedKmh).toBeGreaterThan(result.base.speedKmh);
    expect(result.easier.speedKmh).toBeLessThan(result.base.speedKmh);
  });

  it("computes development for each neighbor", () => {
    const result = getNeighborCogs(34, 28, 2000, 100);

    expect(result.base.developmentM).toBeCloseTo((34 / 28) * 2, 5);
    expect(result.harder.developmentM).toBeCloseTo((34 / 27) * 2, 5);
    expect(result.easier.developmentM).toBeCloseTo((34 / 29) * 2, 5);
  });

  it("rejects rear teeth <= 1", () => {
    expect(() => getNeighborCogs(50, 1, 2136, 90)).toThrow(RangeError);
  });
});

describe("buildComparisonVerdict", () => {
  it("reports top speed delta and climbing ease for A/B setups", () => {
    const wheelMm = 2000;
    const rpm = 100;
    // A: 2x reference gear 34x28; B: 1x gear 34x34 (easier).
    const verdict = buildComparisonVerdict(
      { frontTeeth: 34, rearTeeth: 28, chainringConfig: "2x" },
      { frontTeeth: 34, rearTeeth: 34, chainringConfig: "1x" },
      wheelMm,
      rpm,
    );

    const aSpeed = (34 / 28) * 2 * rpm * 0.06;
    const bSpeed = (34 / 34) * 2 * rpm * 0.06;
    expect(verdict.topSpeedDeltaKmh).toBeCloseTo(bSpeed - aSpeed, 5);
    expect(verdict.climbingEasePct).toBeCloseTo(
      (((34 / 28) * 2 - 2) / ((34 / 28) * 2)) * 100,
      5,
    );
    expect(verdict.climbingEasePct).toBeGreaterThan(0);
  });

  it("uses each setup's own wheel circumference independently", () => {
    const roadMm = 2136;
    const miniMm = 1500;
    const rpm = 90;
    const verdict = buildComparisonVerdict(
      { frontTeeth: 48, rearTeeth: 17, chainringConfig: "1x" },
      { frontTeeth: 48, rearTeeth: 17, chainringConfig: "1x" },
      roadMm,
      rpm,
      miniMm,
    );
    const roadSpeed = speedKmh(48, 17, roadMm, rpm);
    const miniSpeed = speedKmh(48, 17, miniMm, rpm);
    expect(verdict.topSpeedDeltaKmh).toBeCloseTo(miniSpeed - roadSpeed, 5);
    expect(verdict.topSpeedDeltaKmh).toBeLessThan(0);
  });

  it("gives 32-34T ring advice when converting 2x/3x to 1x", () => {
    const fromTwoBy = buildComparisonVerdict(
      { frontTeeth: 50, rearTeeth: 17, chainringConfig: "2x" },
      { frontTeeth: 40, rearTeeth: 17, chainringConfig: "1x" },
      2136,
      90,
    );
    expect(fromTwoBy.ringAdvice).toContain("32–34T");

    const fromThreeBy = buildComparisonVerdict(
      { frontTeeth: 30, rearTeeth: 28, chainringConfig: "3x" },
      { frontTeeth: 34, rearTeeth: 32, chainringConfig: "1x" },
      2136,
      90,
    );
    expect(fromThreeBy.ringAdvice).toContain("32–34T");
  });

  it("omits ring advice when not converting to 1x", () => {
    const verdict = buildComparisonVerdict(
      { frontTeeth: 50, rearTeeth: 17, chainringConfig: "1x" },
      { frontTeeth: 52, rearTeeth: 17, chainringConfig: "1x" },
      2136,
      90,
    );
    expect(verdict.ringAdvice).toBeNull();
    expect(verdict.topSpeedDeltaKmh).toBeGreaterThan(0);
    expect(verdict.climbingEasePct).toBeLessThan(0);
  });
});
