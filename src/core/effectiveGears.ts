import type { ChainringConfig, DrivetrainMode } from "../types/drivetrain";

export type EffectiveMode = DrivetrainMode | ChainringConfig;

export interface EffectiveGears {
  total: number;
  effective: number;
}

/** Minimum ratio step (3.5%) for two gears to count as distinct. */
const MIN_STEP = 1.035;

const pos = (list: number[]) => list.filter((v) => Number.isFinite(v) && v > 0);
const asc = (list: number[]) => [...list].sort((a, b) => a - b);

function ringConfig(mode: EffectiveMode, ringCount: number): ChainringConfig {
  if (mode === "fixie" || ringCount <= 1) return "1x";
  if (ringCount >= 3 || mode === "3x") return "3x";
  if (ringCount === 2 || mode === "2x") return "2x";
  return "1x";
}

function isExtremeCross(
  config: ChainringConfig,
  ringIndex: number,
  cogIndex: number,
  ringCount: number,
  cogCount: number,
): boolean {
  if (config === "1x") return false;
  if (ringIndex === ringCount - 1 && cogIndex >= cogCount - 2) return true;
  if (ringIndex === 0 && cogIndex < 2) return true;
  if (config === "3x" && ringIndex === 1) {
    return cogIndex === 0 || cogIndex === cogCount - 1;
  }
  return false;
}

/** Sorted ascending gear ratios after dropping extreme cross-chain combos. */
export function validGearRatios(
  mode: EffectiveMode,
  chainrings: number[],
  cogs: number[],
): number[] {
  const rings = asc(pos(chainrings));
  const rear = asc(pos(cogs));
  const config = ringConfig(mode, rings.length);
  const ratios: number[] = [];
  rings.forEach((ring, ri) => {
    rear.forEach((cog, ci) => {
      if (isExtremeCross(config, ri, ci, rings.length, rear.length)) return;
      ratios.push(ring / cog);
    });
  });
  return ratios.sort((a, b) => a - b);
}

/** Total sprocket combos and distinct usable gears (3.5% step threshold). */
export function calcEffectiveGears(
  mode: EffectiveMode,
  chainrings: number[],
  cogs: number[],
): EffectiveGears {
  if (mode === "fixie") return { total: 1, effective: 1 };
  const rings = pos(chainrings);
  const rear = pos(cogs);
  if (ringConfig(mode, rings.length) === "1x") {
    return { total: rear.length, effective: rear.length };
  }
  const ratios = validGearRatios(mode, rings, rear);
  let effective = 0;
  let prev = 0;
  for (const ratio of ratios) {
    if (prev === 0 || ratio / prev >= MIN_STEP) {
      effective += 1;
      prev = ratio;
    }
  }
  return { total: rings.length * rear.length, effective };
}

/** Climbing difficulty hint derived from the easiest gear ratio. */
export function getClimbingDifficultyLabel(minRatio: number): string {
  if (minRatio < 0.85) return "легко в любую горку";
  if (minRatio < 1.15) return "нормально для холмов";
  return "тяжеловато в крутые горки";
}
