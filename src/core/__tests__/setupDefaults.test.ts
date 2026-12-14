import { describe, expect, it } from "vitest";
import { calcSkidPatches } from "../drivetrainMath";
import {
  applyChainringConfig,
  applyFixieMode,
  defaultSetup,
  isCrossChained,
  withRearTeeth,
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

describe("applyFixieMode", () => {
  const multi = (frontTeeth: number, rearTeeth: number) => ({
    ...defaultSetup("a"),
    frontRings: [frontTeeth],
    activeFrontIndex: 0,
    rearTeeth,
  });

  it("avoids a degenerate 1-patch ratio for 48x16 by picking a 17T cog", () => {
    const fixie = applyFixieMode(multi(48, 16));
    expect(fixie.mode).toBe("fixie");
    expect(fixie.frontRings).toEqual([48]);
    expect(fixie.rearTeeth).toBe(17);
    expect(fixie.cogs).toEqual([17]);
    expect(calcSkidPatches(48, fixie.rearTeeth).oneLeg).toBeGreaterThan(1);
  });

  it("avoids 42x14 and keeps 16T for odd chainrings like 49T", () => {
    const even = applyFixieMode(multi(42, 14));
    expect(even.rearTeeth).toBe(17);
    expect(calcSkidPatches(42, even.rearTeeth).oneLeg).toBeGreaterThan(1);

    const odd = applyFixieMode(multi(49, 16));
    expect(odd.rearTeeth).toBe(16);
    expect(calcSkidPatches(49, odd.rearTeeth).oneLeg).toBe(16);
  });

  it("preserves the setup's own wheel and tire on mode switch", () => {
    const setup = {
      ...defaultSetup("a"),
      frontRings: [48],
      activeFrontIndex: 0,
      rearTeeth: 16,
      rimId: "20" as const,
      tireWidthMm: 44.45,
    };
    const fixie = applyFixieMode(setup);
    expect(fixie.rimId).toBe("20");
    expect(fixie.tireWidthMm).toBe(44.45);
  });

  it("keeps a manual 16T step while already in fixie mode", () => {
    const fixie = applyFixieMode(multi(48, 16));
    const stepped = withRearTeeth(fixie, 16);
    expect(stepped.rearTeeth).toBe(16);
    expect(stepped.cogs).toEqual([16]);
    expect(applyFixieMode(stepped)).toBe(stepped);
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
