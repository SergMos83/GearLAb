import { describe, expect, it } from "vitest";
import { WHEEL_CIRCUMFERENCE_MM } from "../../types/drivetrain";
import {
  calcSkidPatches,
  circumferenceM,
  developmentM,
  gcd,
  gearRatio,
  speedKmh,
  totalRangePct,
} from "../drivetrainMath";

describe("gcd", () => {
  it("finds the greatest common divisor", () => {
    expect(gcd(48, 16)).toBe(16);
    expect(gcd(49, 16)).toBe(1);
    expect(gcd(46, 16)).toBe(2);
    expect(gcd(50, 34)).toBe(2);
  });
});

describe("wheel circumference presets", () => {
  it("exposes the expected millimeter values", () => {
    expect(WHEEL_CIRCUMFERENCE_MM["700x25c"]).toBe(2105);
    expect(WHEEL_CIRCUMFERENCE_MM["700x28c"]).toBe(2136);
    expect(WHEEL_CIRCUMFERENCE_MM["700x40c"]).toBe(2224);
    expect(WHEEL_CIRCUMFERENCE_MM['29x2.25"']).toBe(2288);
    expect(WHEEL_CIRCUMFERENCE_MM['27.5x2.2"']).toBe(2180);
    expect(WHEEL_CIRCUMFERENCE_MM['20x1.75"']).toBe(1515);
  });

  it("converts wheel millimeters to meters", () => {
    expect(circumferenceM(2105)).toBeCloseTo(2.105, 5);
    expect(circumferenceM(2288)).toBeCloseTo(2.288, 5);
  });
});

describe("drivetrain math", () => {
  it("computes gear ratio as front / rear", () => {
    expect(gearRatio(50, 17)).toBeCloseTo(2.941176, 5);
    expect(gearRatio(34, 34)).toBe(1);
  });

  it("computes development in meters", () => {
    expect(developmentM(50, 17, 2136)).toBeCloseTo(6.282353, 5);
    expect(developmentM(34, 34, 2000)).toBeCloseTo(2, 5);
  });

  it("computes speed in km/h from development, rpm and 0.06 factor", () => {
    const dev = developmentM(50, 17, 2136);
    expect(speedKmh(50, 17, 2136, 90)).toBeCloseTo(dev * 90 * 0.06, 5);
    expect(speedKmh(50, 17, 2136, 90)).toBeCloseTo(33.924706, 4);
  });

  it("computes total range percentage", () => {
    const maxRatio = gearRatio(50, 11);
    const minRatio = gearRatio(34, 34);
    expect(totalRangePct(maxRatio, minRatio)).toBeCloseTo(
      (maxRatio / minRatio) * 100,
      5,
    );
    expect(totalRangePct(4, 1)).toBe(400);
  });

  it("rejects non-positive inputs", () => {
    expect(() => gearRatio(0, 16)).toThrow(RangeError);
    expect(() => circumferenceM(-1)).toThrow(RangeError);
    expect(() => totalRangePct(4, 0)).toThrow(RangeError);
  });
});

describe("calcSkidPatches", () => {
  it("48x16 gives 1/2 patches", () => {
    expect(calcSkidPatches(48, 16)).toEqual({
      gcd: 16,
      frontReduced: 3,
      rearReduced: 1,
      oneLeg: 1,
      ambidextrous: 2,
    });
  });

  it("48x17 gives 17/17 patches", () => {
    const result = calcSkidPatches(48, 17);
    expect(result.oneLeg).toBe(17);
    expect(result.ambidextrous).toBe(17);
  });

  it("49x16 gives 16/32 patches", () => {
    const result = calcSkidPatches(49, 16);
    expect(result.oneLeg).toBe(16);
    expect(result.ambidextrous).toBe(32);
  });

  it("46x16 gives 8/16 patches", () => {
    const result = calcSkidPatches(46, 16);
    expect(result.gcd).toBe(2);
    expect(result.frontReduced).toBe(23);
    expect(result.rearReduced).toBe(8);
    expect(result.oneLeg).toBe(8);
    expect(result.ambidextrous).toBe(16);
  });

  it("rejects non-positive teeth", () => {
    expect(() => calcSkidPatches(0, 16)).toThrow(RangeError);
    expect(() => calcSkidPatches(48, -2)).toThrow(RangeError);
  });
});
