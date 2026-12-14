import { describe, expect, it } from "vitest";
import {
  buildChainGeometry,
  cageAngleDeg,
  cogRadius,
  CAGE_MAX_DEG,
  CAGE_MIN_DEG,
  LOWER_PULLEY_TEETH,
  pulleyRadius,
  ringRadius,
  UPPER_PULLEY_TEETH,
} from "../chainGeometry";

describe("drivetrain radii", () => {
  it("scales radii proportionally with tooth count", () => {
    expect(cogRadius(28)).toBeGreaterThan(cogRadius(17));
    expect(ringRadius(52)).toBeGreaterThan(ringRadius(34));
    expect(pulleyRadius(LOWER_PULLEY_TEETH)).toBeGreaterThan(
      pulleyRadius(UPPER_PULLEY_TEETH),
    );
    expect(cogRadius(20) - cogRadius(10)).toBeCloseTo(10 * 0.72, 5);
    expect(ringRadius(44) - ringRadius(22)).toBeCloseTo(22 * 0.52, 5);
  });
});

describe("cageAngleDeg", () => {
  it("pulls the cage forward on big-big and relaxes on small-small", () => {
    const climbing = cageAngleDeg(34, 32);
    const highSpeed = cageAngleDeg(50, 11);
    expect(climbing).toBeGreaterThan(highSpeed);
    expect(climbing).toBeLessThanOrEqual(CAGE_MAX_DEG);
    expect(highSpeed).toBeGreaterThanOrEqual(CAGE_MIN_DEG);
  });

  it("clamps to the min/max range", () => {
    expect(cageAngleDeg(20, 9)).toBe(CAGE_MIN_DEG);
    expect(cageAngleDeg(60, 40)).toBe(CAGE_MAX_DEG);
  });
});

describe("buildChainGeometry", () => {
  it("builds an S-wrapped multi loop with derailleur pulleys", () => {
    const geom = buildChainGeometry({ frontTeeth: 50, rearTeeth: 17, mode: "multi" });
    expect(geom.chainPath.startsWith("M ")).toBe(true);
    expect(geom.chainPath.endsWith("Z")).toBe(true);
    expect(geom.chainPath).not.toContain("NaN");
    expect(geom.chainPath.match(/ A /g)).toHaveLength(4);
    expect(geom.chainPath.match(/ L /g)).toHaveLength(4);
    expect(geom.upperPulley.y).toBeGreaterThan(geom.rearCenter.y);
    expect(geom.lowerPulley.y).toBeGreaterThan(geom.upperPulley.y);
    expect(geom.rearRadius).toBeCloseTo(cogRadius(17), 5);
    expect(geom.frontRadius).toBeCloseTo(ringRadius(50), 5);
  });

  it("shifts the cage forward for climbing gears vs high-speed gears", () => {
    const climbing = buildChainGeometry({ frontTeeth: 34, rearTeeth: 32, mode: "multi" });
    const fast = buildChainGeometry({ frontTeeth: 50, rearTeeth: 11, mode: "multi" });
    expect(climbing.cageAngleDeg).toBeGreaterThan(fast.cageAngleDeg);
    expect(climbing.lowerPulley.x - climbing.upperPulley.x).toBeGreaterThan(
      fast.lowerPulley.x - fast.upperPulley.x,
    );
    expect(climbing.lowerPulley.y - climbing.upperPulley.y).toBeLessThan(
      fast.lowerPulley.y - fast.upperPulley.y,
    );
    expect(climbing.chainPath).not.toBe(fast.chainPath);
  });

  it("builds a clean direct fixie loop without derailleur arcs", () => {
    const fixie = buildChainGeometry({ frontTeeth: 48, rearTeeth: 16, mode: "fixie" });
    const multi = buildChainGeometry({ frontTeeth: 48, rearTeeth: 16, mode: "multi" });
    expect(fixie.chainPath).not.toContain("NaN");
    expect(fixie.chainPath.match(/ A /g)).toHaveLength(2);
    expect(fixie.chainPath.match(/ L /g)).toHaveLength(2);
    expect(fixie.chainPath.length).toBeLessThan(multi.chainPath.length);
    expect(fixie.chainPath).not.toBe(multi.chainPath);
  });
});
