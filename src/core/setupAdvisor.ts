import type { ChainringConfig } from "../types/drivetrain";
import { developmentM, gearRatio, speedKmh } from "./drivetrainMath";

export interface SetupInput {
  frontTeeth: number;
  rearTeeth: number;
  chainringConfig?: ChainringConfig;
}

export interface CogPreview {
  rearTeeth: number;
  ratio: number;
  developmentM: number;
  speedKmh: number;
  /** Speed change vs the reference gear in km/h. */
  speedDeltaKmh: number;
}

export interface NeighborCogs {
  base: CogPreview;
  /** rearTeeth - 1T (harder gear). */
  harder: CogPreview;
  /** rearTeeth + 1T (easier gear). */
  easier: CogPreview;
}

function buildPreview(
  frontTeeth: number,
  rearTeeth: number,
  wheelMm: number,
  rpm: number,
  baseSpeedKmh: number,
): CogPreview {
  const speed = speedKmh(frontTeeth, rearTeeth, wheelMm, rpm);
  return {
    rearTeeth,
    ratio: gearRatio(frontTeeth, rearTeeth),
    developmentM: developmentM(frontTeeth, rearTeeth, wheelMm),
    speedKmh: speed,
    speedDeltaKmh: speed - baseSpeedKmh,
  };
}

/** Preview shifting one cog up (harder) and one cog down (easier). */
export function getNeighborCogs(
  frontTeeth: number,
  rearTeeth: number,
  wheelMm: number,
  rpm: number,
): NeighborCogs {
  if (!Number.isFinite(rearTeeth) || rearTeeth <= 1) {
    throw new RangeError(`rearTeeth must be > 1, got ${rearTeeth}`);
  }
  const baseSpeed = speedKmh(frontTeeth, rearTeeth, wheelMm, rpm);
  const base = buildPreview(frontTeeth, rearTeeth, wheelMm, rpm, baseSpeed);
  return {
    base,
    harder: buildPreview(frontTeeth, rearTeeth - 1, wheelMm, rpm, baseSpeed),
    easier: buildPreview(frontTeeth, rearTeeth + 1, wheelMm, rpm, baseSpeed),
  };
}

export interface ComparisonVerdict {
  /** Top speed change from setup A to setup B in km/h. */
  topSpeedDeltaKmh: number;
  /** Positive when setup B climbs easier than setup A (percent). */
  climbingEasePct: number;
  /** Advisory text when converting a 2x/3x drivetrain to 1x. */
  ringAdvice: string | null;
}

/** Compare two reference gears (typical: each setup's easiest gear). */
export function buildComparisonVerdict(
  setupA: SetupInput,
  setupB: SetupInput,
  wheelMm: number,
  rpm: number,
  wheelMmB: number = wheelMm,
): ComparisonVerdict {
  const aSpeed = speedKmh(setupA.frontTeeth, setupA.rearTeeth, wheelMm, rpm);
  const bSpeed = speedKmh(setupB.frontTeeth, setupB.rearTeeth, wheelMmB, rpm);
  const aDev = developmentM(setupA.frontTeeth, setupA.rearTeeth, wheelMm);
  const bDev = developmentM(setupB.frontTeeth, setupB.rearTeeth, wheelMm);

  const climbingEasePct = ((aDev - bDev) / aDev) * 100;
  const convertingToSingle =
    setupB.chainringConfig === "1x" &&
    (setupA.chainringConfig === "2x" ||
      setupA.chainringConfig === "3x" ||
      setupA.chainringConfig === undefined);

  return {
    topSpeedDeltaKmh: bSpeed - aSpeed,
    climbingEasePct,
    ringAdvice: convertingToSingle
      ? "Переход на 1x: подберите звезду 32–34T, чтобы сохранить прежнюю лёгкость в горку."
      : null,
  };
}
