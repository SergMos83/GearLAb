import { CASSETTE_PRESETS, getCassettePreset } from "./cassettes";
import { WHEEL_PRESETS, type ChainringConfig, type WheelPresetInfo, type WheelSizePreset } from "../types/drivetrain";
import type { SetupState } from "../types/setup";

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

export function getWheelPreset(id: WheelSizePreset): WheelPresetInfo {
  return WHEEL_PRESETS.find((wheel) => wheel.id === id) ?? WHEEL_PRESETS[1];
}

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
      wheelId: "700x28c",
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
    wheelId: "700x28c",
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

export function applyFixieMode(setup: SetupState): SetupState {
  if (setup.mode === "fixie") return setup;
  return {
    ...setup,
    mode: "fixie",
    chainringConfig: "1x",
    frontRings: [48],
    activeFrontIndex: 0,
    cassetteId: "",
    cogs: [16],
    rearTeeth: 16,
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
