import type { CassettePreset } from "../types/drivetrain";

export const CASSETTE_PRESETS: CassettePreset[] = [
  {
    id: "7s-11-28",
    label: "7-speed 11-28T (entry / tour)",
    speeds: 7,
    discipline: "road",
    cogs: [11, 13, 15, 18, 21, 24, 28],
  },
  {
    id: "8s-11-32",
    label: "8-speed 11-32T (hybrid / MTB)",
    speeds: 8,
    discipline: "mtb",
    cogs: [11, 13, 15, 18, 21, 24, 28, 32],
  },
  {
    id: "8s-11-34",
    label: "8-speed 11-34T (gravel)",
    speeds: 8,
    discipline: "gravel",
    cogs: [11, 13, 15, 18, 21, 24, 28, 34],
  },
  {
    id: "9s-11-28",
    label: "9-speed 11-28T (road)",
    speeds: 9,
    discipline: "road",
    cogs: [11, 12, 13, 14, 16, 18, 21, 24, 28],
  },
  {
    id: "9s-11-36",
    label: "9-speed 11-36T (MTB)",
    speeds: 9,
    discipline: "mtb",
    cogs: [11, 13, 15, 17, 20, 23, 26, 30, 36],
  },
  {
    id: "10s-11-28",
    label: "10-speed 11-28T (road)",
    speeds: 10,
    discipline: "road",
    cogs: [11, 12, 13, 14, 15, 17, 19, 21, 24, 28],
  },
  {
    id: "10s-11-34",
    label: "10-speed 11-34T (gravel)",
    speeds: 10,
    discipline: "gravel",
    cogs: [11, 13, 15, 17, 19, 21, 23, 26, 30, 34],
  },
  {
    id: "10s-11-36",
    label: "10-speed 11-36T (MTB)",
    speeds: 10,
    discipline: "mtb",
    cogs: [11, 13, 15, 17, 19, 21, 24, 28, 32, 36],
  },
  {
    id: "11s-11-28",
    label: "11-speed 11-28T (road)",
    speeds: 11,
    discipline: "road",
    cogs: [11, 12, 13, 14, 15, 16, 17, 19, 21, 24, 28],
  },
  {
    id: "11s-11-32",
    label: "11-speed 11-32T (road / all-round)",
    speeds: 11,
    discipline: "road",
    cogs: [11, 12, 13, 14, 16, 18, 20, 22, 25, 28, 32],
  },
  {
    id: "11s-11-42",
    label: "11-speed 11-42T (gravel)",
    speeds: 11,
    discipline: "gravel",
    cogs: [11, 13, 15, 17, 19, 21, 24, 28, 32, 37, 42],
  },
  {
    id: "11s-11-46",
    label: "11-speed 11-46T (MTB)",
    speeds: 11,
    discipline: "mtb",
    cogs: [11, 13, 15, 17, 19, 21, 24, 28, 32, 37, 46],
  },
  {
    id: "12s-11-30",
    label: "12-speed 11-30T (road)",
    speeds: 12,
    discipline: "road",
    cogs: [11, 12, 13, 14, 15, 16, 17, 19, 21, 24, 27, 30],
  },
  {
    id: "12s-11-34",
    label: "12-speed 11-34T (road wide)",
    speeds: 12,
    discipline: "road",
    cogs: [11, 12, 13, 14, 15, 16, 17, 19, 21, 24, 28, 34],
  },
  {
    id: "12s-10-44",
    label: "12-speed 10-44T (gravel)",
    speeds: 12,
    discipline: "gravel",
    cogs: [10, 11, 12, 13, 15, 17, 19, 21, 24, 28, 34, 44],
  },
  {
    id: "12s-10-51",
    label: "12-speed 10-51T (MTB)",
    speeds: 12,
    discipline: "mtb",
    cogs: [10, 12, 14, 16, 18, 21, 24, 28, 33, 39, 45, 51],
  },
];

export function getCassettePreset(id: string): CassettePreset | undefined {
  return CASSETTE_PRESETS.find((preset) => preset.id === id);
}

export function cassetteRangeTeeth(cogs: number[]): number {
  if (cogs.length === 0) return 0;
  return Math.max(...cogs) - Math.min(...cogs);
}
