import type { ChainringConfig, DrivetrainMode, RimId } from "./drivetrain";

export interface SetupState {
  mode: DrivetrainMode;
  chainringConfig: ChainringConfig;
  /** Front chainring tooth counts (1–3 entries). */
  frontRings: number[];
  /** Index of the active front chainring. */
  activeFrontIndex: number;
  /** Selected cassette preset id (multi mode). */
  cassetteId: string;
  /** Available rear cog tooth counts. */
  cogs: number[];
  /** Currently selected rear cog teeth. */
  rearTeeth: number;
  rimId: RimId;
  tireWidthMm: number;
  rpm: number;
}
