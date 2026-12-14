export type DrivetrainMode = "multi" | "fixie";

export type ChainringConfig = "1x" | "2x" | "3x";

export type WheelSizePreset =
  | "700x25c"
  | "700x28c"
  | "700x40c"
  | '29x2.25"'
  | '27.5x2.2"'
  | '20x1.75"';

export interface WheelPresetInfo {
  id: WheelSizePreset;
  label: string;
  circumferenceMm: number;
}

export const WHEEL_PRESETS: WheelPresetInfo[] = [
  { id: "700x25c", label: "700x25c", circumferenceMm: 2105 },
  { id: "700x28c", label: "700x28c", circumferenceMm: 2136 },
  { id: "700x40c", label: "700x40c (грейвел)", circumferenceMm: 2224 },
  { id: '29x2.25"', label: '29x2.25" (МТБ)', circumferenceMm: 2288 },
  { id: '27.5x2.2"', label: '27.5x2.2" (МТБ)', circumferenceMm: 2180 },
  { id: '20x1.75"', label: '20x1.75" (складной)', circumferenceMm: 1515 },
];

export const WHEEL_CIRCUMFERENCE_MM: Record<WheelSizePreset, number> = {
  "700x25c": 2105,
  "700x28c": 2136,
  "700x40c": 2224,
  '29x2.25"': 2288,
  '27.5x2.2"': 2180,
  '20x1.75"': 1515,
};

export type CassetteDiscipline = "road" | "gravel" | "mtb";

export interface CassettePreset {
  id: string;
  label: string;
  speeds: number;
  discipline: CassetteDiscipline;
  /** Ascending cog tooth counts, from smallest (hardest) to largest (easiest). */
  cogs: number[];
}

export interface SkidPatches {
  gcd: number;
  frontReduced: number;
  rearReduced: number;
  oneLeg: number;
  ambidextrous: number;
}
