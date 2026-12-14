import type { SetupState } from "../types/setup";
import { WHEEL_CIRCUMFERENCE_MM } from "../types/drivetrain";
import { gearRatio, speedKmh, totalRangePct } from "./drivetrainMath";

export const SPEED_MIN = 5;
export const SPEED_MAX = 55;

export interface GearPoint {
  frontTeeth: number;
  rearTeeth: number;
  speedKmh: number;
}

export interface GearTrack {
  frontTeeth: number;
  points: GearPoint[];
}

export function wheelMmFor(setup: SetupState): number {
  return WHEEL_CIRCUMFERENCE_MM[setup.wheelId];
}

export function activeFrontTeeth(setup: SetupState): number {
  return setup.frontRings[setup.activeFrontIndex] ?? setup.frontRings[0] ?? 50;
}

export function buildSetupTracks(setup: SetupState): GearTrack[] {
  const wheelMm = wheelMmFor(setup);
  const fronts = setup.frontRings.length > 0 ? setup.frontRings : [50];
  const rearList =
    setup.mode === "fixie"
      ? [setup.rearTeeth - 1, setup.rearTeeth, setup.rearTeeth + 1].filter((t) => t > 0)
      : setup.cogs.length > 0
        ? setup.cogs
        : [setup.rearTeeth];
  return fronts.map((frontTeeth) => ({
    frontTeeth,
    points: rearList.map((rearTeeth) => ({
      frontTeeth,
      rearTeeth,
      speedKmh: speedKmh(frontTeeth, rearTeeth, wheelMm, setup.rpm),
    })),
  }));
}

export function clampSpeed(speed: number, maxSpeed: number = SPEED_MAX): number {
  return Math.min(maxSpeed, Math.max(SPEED_MIN, speed));
}

export function findClosestGear(
  tracks: GearTrack[],
  targetSpeed: number,
  maxSpeed: number = SPEED_MAX,
): GearPoint | null {
  const all = tracks.flatMap((track) => track.points);
  const inRange = all.filter(
    (point) => point.speedKmh >= SPEED_MIN && point.speedKmh <= maxSpeed,
  );
  const pool = inRange.length > 0 ? inRange : all;
  let best: GearPoint | null = null;
  let bestDiff = Infinity;
  for (const point of pool) {
    const diff = Math.abs(point.speedKmh - targetSpeed);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = point;
    }
  }
  return best;
}

export interface SetupStats {
  ratioMin: number;
  ratioMax: number;
  speedMin: number;
  speedMax: number;
  rangePct: number;
}

/** Min/max ratio & speed plus total range across a setup's gear combinations. */
export function setupStats(setup: SetupState): SetupStats {
  const wheelMm = wheelMmFor(setup);
  const fronts = setup.frontRings.length > 0 ? setup.frontRings : [50];
  const rears =
    setup.mode === "fixie" || setup.cogs.length === 0 ? [setup.rearTeeth] : setup.cogs;
  let ratioMin = Infinity;
  let ratioMax = 0;
  let speedMin = Infinity;
  let speedMax = 0;
  for (const front of fronts) {
    for (const rear of rears) {
      const ratio = gearRatio(front, rear);
      const speed = speedKmh(front, rear, wheelMm, setup.rpm);
      ratioMin = Math.min(ratioMin, ratio);
      ratioMax = Math.max(ratioMax, ratio);
      speedMin = Math.min(speedMin, speed);
      speedMax = Math.max(speedMax, speed);
    }
  }
  return { ratioMin, ratioMax, speedMin, speedMax, rangePct: totalRangePct(ratioMax, ratioMin) };
}
