import { CASSETTE_PRESETS, getCassettePreset } from "./cassettes";
import { calcSkidPatches } from "./drivetrainMath";
import type { ChainringConfig } from "../types/drivetrain";
import type { SetupState } from "../types/setup";
import { DEFAULT_RIM_ID, DEFAULT_TIRE_MM } from "./wheelPresets";

export const DEFAULT_RPM = 85;
export const MIN_RPM = 60;
export const MAX_RPM = 120;
export const DEFAULT_CASSETTE_ID = "11s-11-28";

export const FRONT_RING_PRESETS: Record<ChainringConfig, number[][]> = {
  "1x": [[38], [40], [42], [44], [46], [48], [50], [52], [32], [34], [36]],
  "2x": [[50, 34], [52, 36], [48, 34], [46, 36], [53, 39]],
  "3x": [[50, 39, 30], [48, 38, 28], [52, 42, 32]],
};

export const FIXIE_RING_PRESETS: number[][] = [
  [44], [46], [48], [49], [50], [52], [32], [34], [36], [42],
];

export const CASSETTE_SPEEDS: number[] = Array.from(
  new Set(CASSETTE_PRESETS.map((preset) => preset.speeds)),
).sort((a, b) => a - b);

const cogsFromCassette = (id: string): number[] =>
  getCassettePreset(id)?.cogs ?? CASSETTE_PRESETS[0].cogs;

export function defaultSetup(kind: "a" | "b" = "a"): SetupState {
  const cogs = cogsFromCassette(DEFAULT_CASSETTE_ID);
  if (kind === "b") {
    return {
      mode: "multi",
      chainringConfig: "1x",
      frontRings: [40],
      activeFrontIndex: 0,
      cassetteId: DEFAULT_CASSETTE_ID,
      cogs,
      rearTeeth: 17,
      rimId: DEFAULT_RIM_ID,
      tireWidthMm: DEFAULT_TIRE_MM,
      rpm: DEFAULT_RPM,
    };
  }
  return {
    mode: "multi",
    chainringConfig: "2x",
    frontRings: [50, 34],
    activeFrontIndex: 0,
    cassetteId: DEFAULT_CASSETTE_ID,
    cogs,
    rearTeeth: 17,
    rimId: DEFAULT_RIM_ID,
    tireWidthMm: DEFAULT_TIRE_MM,
    rpm: DEFAULT_RPM,
  };
}

export function applyChainringConfig(
  setup: SetupState,
  config: ChainringConfig,
): SetupState {
  const frontRings = FRONT_RING_PRESETS[config][0].slice();
  const cassetteId = setup.cassetteId || DEFAULT_CASSETTE_ID;
  const cogs =
    setup.mode === "fixie" || setup.cogs.length <= 1
      ? cogsFromCassette(cassetteId)
      : setup.cogs;
  const rearTeeth = cogs.includes(setup.rearTeeth)
    ? setup.rearTeeth
    : cogs[Math.floor(cogs.length / 2)];
  return {
    ...setup,
    mode: "multi",
    chainringConfig: config,
    frontRings,
    activeFrontIndex: 0,
    cassetteId,
    cogs,
    rearTeeth,
  };
}

/** Extreme cross-chain: big-big or small-small on 2x/3x drivetrains. */
export function isCrossChained(setup: SetupState): boolean {
  if (setup.mode !== "multi" || setup.chainringConfig === "1x") return false;
  if (setup.frontRings.length < 2 || setup.cogs.length < 2) return false;
  const active = setup.frontRings[setup.activeFrontIndex] ?? setup.frontRings[0];
  const maxFront = Math.max(...setup.frontRings);
  const minFront = Math.min(...setup.frontRings);
  const sorted = [...setup.cogs].sort((a, b) => a - b);
  const largest2 = sorted.slice(-2);
  const smallest2 = sorted.slice(0, 2);
  const bigBig = active === maxFront && largest2.includes(setup.rearTeeth);
  const smallSmall = active === minFront && smallest2.includes(setup.rearTeeth);
  return bigBig || smallSmall;
}

/** Pick a non-degenerate fixie cog: prefer 17T for even rings, 16T for odd. */
function pickFixieRear(frontTeeth: number, currentRear: number): number {
  const current =
    Number.isFinite(currentRear) && currentRear > 1 ? Math.round(currentRear) : 0;
  if (current > 0 && calcSkidPatches(frontTeeth, current).oneLeg > 1) return current;
  const preferred = frontTeeth % 2 === 0 ? 17 : 16;
  if (calcSkidPatches(frontTeeth, preferred).oneLeg > 1) return preferred;
  for (let rear = 16; rear <= 24; rear += 1) {
    if (calcSkidPatches(frontTeeth, rear).oneLeg > 1) return rear;
  }
  return preferred;
}

export function applyFixieMode(setup: SetupState): SetupState {
  if (setup.mode === "fixie") return setup;
  const rawFront = setup.frontRings[setup.activeFrontIndex] ?? setup.frontRings[0] ?? 48;
  const frontTeeth = Number.isFinite(rawFront) && rawFront > 0 ? Math.round(rawFront) : 48;
  const rearTeeth = pickFixieRear(frontTeeth, setup.rearTeeth);
  return {
    ...setup,
    mode: "fixie",
    chainringConfig: "1x",
    frontRings: [frontTeeth],
    activeFrontIndex: 0,
    cassetteId: "",
    cogs: [rearTeeth],
    rearTeeth,
  };
}

export function applyCassette(setup: SetupState, cassetteId: string): SetupState {
  const cogs = cogsFromCassette(cassetteId);
  const rearTeeth = cogs.includes(setup.rearTeeth)
    ? setup.rearTeeth
    : cogs[Math.floor(cogs.length / 2)];
  return { ...setup, cassetteId, cogs, rearTeeth };
}

export function withFrontRing(setup: SetupState, index: number, teeth: number): SetupState {
  const safe =
    Number.isFinite(teeth) && teeth > 0
      ? Math.round(teeth)
      : (setup.frontRings[index] ?? 50);
  const frontRings = setup.frontRings.map((value, i) => (i === index ? safe : value));
  return { ...setup, frontRings };
}

export function withRearTeeth(setup: SetupState, teeth: number): SetupState {
  if (!Number.isFinite(teeth) || teeth <= 1) return setup;
  const safe = Math.round(teeth);
  if (setup.mode === "fixie") return { ...setup, rearTeeth: safe, cogs: [safe] };
  if (!setup.cogs.includes(safe)) return setup;
  return { ...setup, rearTeeth: safe };
}
