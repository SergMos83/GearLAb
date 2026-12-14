import type { SkidPatches } from "../types/drivetrain";

/** Greatest common divisor of two positive integers. */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function assertTeeth(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive number, got ${value}`);
  }
}

/** Wheel circumference in meters (wheelMm is in millimeters). */
export function circumferenceM(wheelMm: number): number {
  assertTeeth(wheelMm, "wheelMm");
  return wheelMm / 1000;
}

/** Gear ratio front / rear. */
export function gearRatio(frontTeeth: number, rearTeeth: number): number {
  assertTeeth(frontTeeth, "frontTeeth");
  assertTeeth(rearTeeth, "rearTeeth");
  return frontTeeth / rearTeeth;
}

/** Development in meters per crank revolution. */
export function developmentM(
  frontTeeth: number,
  rearTeeth: number,
  wheelMm: number,
): number {
  return gearRatio(frontTeeth, rearTeeth) * circumferenceM(wheelMm);
}

/** Speed in km/h at a given cadence (rpm). */
export function speedKmh(
  frontTeeth: number,
  rearTeeth: number,
  wheelMm: number,
  rpm: number,
): number {
  return developmentM(frontTeeth, rearTeeth, wheelMm) * rpm * 0.06;
}

/** Total drivetrain range as a percent of the easiest ratio. */
export function totalRangePct(maxRatio: number, minRatio: number): number {
  assertTeeth(maxRatio, "maxRatio");
  assertTeeth(minRatio, "minRatio");
  return (maxRatio / minRatio) * 100;
}

/** Skid-patch count for fixed-gear drivetrains. */
export function calcSkidPatches(
  frontTeeth: number,
  rearTeeth: number,
): SkidPatches {
  assertTeeth(frontTeeth, "frontTeeth");
  assertTeeth(rearTeeth, "rearTeeth");
  const g = gcd(frontTeeth, rearTeeth);
  const frontReduced = frontTeeth / g;
  const rearReduced = rearTeeth / g;
  const oneLeg = rearReduced;
  // Canonical fixed-gear rule: ambidextrous skidding doubles the patch
  // count only when the reduced chainring tooth count is odd.
  const ambidextrous = frontReduced % 2 === 1 ? 2 * rearReduced : rearReduced;
  return { gcd: g, frontReduced, rearReduced, oneLeg, ambidextrous };
}
