import { describe, expect, it } from "vitest";
import {
  applyChainringConfig,
  applyFixieMode,
  defaultSetup,
  isCrossChained,
} from "../setupDefaults";

describe("applyChainringConfig", () => {
  it("restores the full cassette when switching from fixie back to multi", () => {
    const multi = defaultSetup("a");
    const fixie = applyFixieMode(multi);
    expect(fixie.mode).toBe("fixie");
    expect(fixie.cogs).toHaveLength(1);

    const back = applyChainringConfig(fixie, "2x");
    expect(back.mode).toBe("multi");
    expect(back.chainringConfig).toBe("2x");
    expect(back.cassetteId).toBe("11s-11-28");
    expect(back.cogs.length).toBeGreaterThan(1);
    expect(back.cogs).toContain(back.rearTeeth);
  });

  it("keeps the active cassette when switching between multi configs", () => {
    const setup = defaultSetup("a");
    const next = applyChainringConfig(setup, "3x");
    expect(next.cogs).toEqual(setup.cogs);
    expect(next.frontRings).toEqual([50, 39, 30]);
  });
});

describe("isCrossChained", () => {
  const base = { ...defaultSetup("a"), chainringConfig: "2x" as const, frontRings: [50, 34] };

  it("flags big-big on a 2x drivetrain", () => {
    expect(
      isCrossChained({ ...base, activeFrontIndex: 0, rearTeeth: 28 }),
    ).toBe(true);
    expect(
      isCrossChained({ ...base, activeFrontIndex: 0, rearTeeth: 24 }),
    ).toBe(true);
  });

  it("flags small-small on a 2x drivetrain", () => {
    expect(
      isCrossChained({ ...base, activeFrontIndex: 1, rearTeeth: 11 }),
    ).toBe(true);
    expect(
      isCrossChained({ ...base, activeFrontIndex: 1, rearTeeth: 12 }),
    ).toBe(true);
  });

  it("stays quiet for mid gears and 1x setups", () => {
    expect(
      isCrossChained({ ...base, activeFrontIndex: 0, rearTeeth: 17 }),
    ).toBe(false);
    expect(
      isCrossChained({ ...base, chainringConfig: "1x", frontRings: [42], activeFrontIndex: 0, rearTeeth: 28 }),
    ).toBe(false);
  });
});
