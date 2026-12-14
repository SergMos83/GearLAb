export type DrivetrainMode = "multi" | "fixie";

export type ChainringConfig = "1x" | "2x" | "3x";

export type RimId = "16" | "20" | "24" | "26" | "27.5" | "28" | "32";

export interface TirePreset {
  mm: number;
  label: string;
}

export interface RimPreset {
  id: RimId;
  label: string;
  bsdMm: number;
  note: string;
  tirePresets: TirePreset[];
}

export type CassetteDiscipline = "road" | "gravel" | "mtb";

export interface CassettePreset {
  id: string;
  label: string;
  speeds: number;
  discipline: CassetteDiscipline;
  /** Ascending cog tooth counts, from smallest (hardest) to largest (easiest). */
  cogs: number[];
}

export type SkidLegMode = "oneLeg" | "ambidextrous";

export interface SkidPatches {
  gcd: number;
  frontReduced: number;
  rearReduced: number;
  oneLeg: number;
  ambidextrous: number;
}
