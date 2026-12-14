import { describe, expect, it } from "vitest";
import { defaultSetup } from "../setupDefaults";
import { clampSpeed, SPEED_MAX, setupStats, buildSetupTracks, findClosestGear } from "../gearTracks";

describe("setupStats", () => {
  it("computes ratio/speed min-max and range for a multi setup", () => {
    const stats = setupStats(defaultSetup("a"));
    expect(stats.ratioMin).toBeCloseTo(34 / 28, 5);
    expect(stats.ratioMax).toBeCloseTo(50 / 11, 5);
    expect(stats.speedMin).toBeGreaterThan(0);
    expect(stats.speedMax).toBeGreaterThan(stats.speedMin);
    expect(stats.rangePct).toBeCloseTo((stats.ratioMax / stats.ratioMin) * 100, 5);
  });

  it("uses a single gear for fixie setups", () => {
    const fixie = { ...defaultSetup("a"), mode: "fixie" as const, frontRings: [48], activeFrontIndex: 0, cogs: [16], rearTeeth: 16 };
    const stats = setupStats(fixie);
    expect(stats.ratioMin).toBeCloseTo(48 / 16, 5);
    expect(stats.ratioMax).toBeCloseTo(48 / 16, 5);
    expect(stats.rangePct).toBeCloseTo(100, 5);
  });
});

describe("dynamic speed bounds", () => {
  it("clamps speed to an explicit max", () => {
    expect(clampSpeed(80, 65)).toBe(65);
    expect(clampSpeed(80)).toBe(SPEED_MAX);
  });

  it("finds the closest gear within an expanded max", () => {
    const setup = { ...defaultSetup("a"), rpm: 120 };
    const tracks = buildSetupTracks(setup);
    const closest = findClosestGear(tracks, 60, 65);
    expect(closest).not.toBeNull();
    expect(closest!.speedKmh).toBeLessThanOrEqual(65);
  });

  it("plots a single gear point for fixie setups", () => {
    const fixie = {
      ...defaultSetup("a"),
      mode: "fixie" as const,
      frontRings: [48],
      activeFrontIndex: 0,
      cogs: [16],
      rearTeeth: 16,
    };
    const tracks = buildSetupTracks(fixie);
    expect(tracks).toHaveLength(1);
    expect(tracks[0].points).toHaveLength(1);
    expect(tracks[0].points[0].rearTeeth).toBe(16);
  });
});
