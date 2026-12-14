import type { CassettePreset } from "../types/drivetrain";

export const CASSETTE_PRESETS: CassettePreset[] = [
  {
    id: "7s-11-28",
    label: "7 ск. • 11–28T (Шоссе)",
    speeds: 7,
    discipline: "road",
    cogs: [11, 13, 15, 18, 21, 24, 28],
  },
  {
    id: "8s-11-32",
    label: "8 ск. • 11–32T (МТБ)",
    speeds: 8,
    discipline: "mtb",
    cogs: [11, 13, 15, 18, 21, 24, 28, 32],
  },
  {
    id: "8s-11-34",
    label: "8 ск. • 11–34T (Грейвел)",
    speeds: 8,
    discipline: "gravel",
    cogs: [11, 13, 15, 18, 21, 24, 28, 34],
  },
  {
    id: "9s-11-28",
    label: "9 ск. • 11–28T (Шоссе)",
    speeds: 9,
    discipline: "road",
    cogs: [11, 12, 13, 14, 16, 18, 21, 24, 28],
  },
  {
    id: "9s-11-36",
    label: "9 ск. • 11–36T (МТБ)",
    speeds: 9,
    discipline: "mtb",
    cogs: [11, 13, 15, 17, 20, 23, 26, 30, 36],
  },
  {
    id: "10s-11-28",
    label: "10 ск. • 11–28T (Шоссе)",
    speeds: 10,
    discipline: "road",
    cogs: [11, 12, 13, 14, 15, 17, 19, 21, 24, 28],
  },
  {
    id: "10s-11-34",
    label: "10 ск. • 11–34T (Грейвел)",
    speeds: 10,
    discipline: "gravel",
    cogs: [11, 13, 15, 17, 19, 21, 23, 26, 30, 34],
  },
  {
    id: "10s-11-36",
    label: "10 ск. • 11–36T (МТБ)",
    speeds: 10,
    discipline: "mtb",
    cogs: [11, 13, 15, 17, 19, 21, 24, 28, 32, 36],
  },
  {
    id: "11s-11-28",
    label: "11 ск. • 11–28T (Шоссе)",
    speeds: 11,
    discipline: "road",
    cogs: [11, 12, 13, 14, 15, 16, 17, 19, 21, 24, 28],
  },
  {
    id: "11s-11-32",
    label: "11 ск. • 11–32T (Шоссе)",
    speeds: 11,
    discipline: "road",
    cogs: [11, 12, 13, 14, 16, 18, 20, 22, 25, 28, 32],
  },
  {
    id: "11s-11-42",
    label: "11 ск. • 11–42T (Грейвел)",
    speeds: 11,
    discipline: "gravel",
    cogs: [11, 13, 15, 17, 19, 21, 24, 28, 32, 37, 42],
  },
  {
    id: "11s-11-46",
    label: "11 ск. • 11–46T (МТБ)",
    speeds: 11,
    discipline: "mtb",
    cogs: [11, 13, 15, 17, 19, 21, 24, 28, 32, 37, 46],
  },
  {
    id: "12s-11-30",
    label: "12 ск. • 11–30T (Шоссе)",
    speeds: 12,
    discipline: "road",
    cogs: [11, 12, 13, 14, 15, 16, 17, 19, 21, 24, 27, 30],
  },
  {
    id: "12s-11-34",
    label: "12 ск. • 11–34T (Шоссе)",
    speeds: 12,
    discipline: "road",
    cogs: [11, 12, 13, 14, 15, 16, 17, 19, 21, 24, 28, 34],
  },
  {
    id: "12s-10-44",
    label: "12 ск. • 10–44T (Грейвел)",
    speeds: 12,
    discipline: "gravel",
    cogs: [10, 11, 12, 13, 15, 17, 19, 21, 24, 28, 34, 44],
  },
  {
    id: "12s-10-51",
    label: "12 ск. • 10–51T (МТБ)",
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
