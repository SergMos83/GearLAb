import type { ChainringConfig, DrivetrainMode } from "../types/drivetrain";
import {
  calcEffectiveGears,
  getClimbingDifficultyLabel,
  validGearRatios,
} from "./effectiveGears";
import { calcSkidPatches, gearRatio, speedKmh, totalRangePct } from "./drivetrainMath";

const FOOTER = "Рассчитано в @BikeApp_bot";
const r2 = (v: number) => v.toFixed(2);
const r1 = (v: number) => v.toFixed(1);
const r0 = (v: number) => String(Math.round(v));
const ringsLabel = (rings: number[]) => `${rings.join("/")}T`;

export interface ShareSetup {
  mode: DrivetrainMode;
  chainringConfig: ChainringConfig;
  frontTeeth: number;
  frontRings: number[];
  rearTeeth: number;
  cogs: number[];
  wheelMm: number;
  wheelLabel: string;
  rpm: number;
}

const ringsOrFront = (s: ShareSetup) =>
  s.frontRings.length > 0 ? s.frontRings : [s.frontTeeth];
const cogsOrRear = (s: ShareSetup) => (s.cogs.length > 0 ? s.cogs : [s.rearTeeth]);

function summarize(s: ShareSetup) {
  const fixie = s.mode === "fixie";
  const rings = fixie ? [s.frontTeeth] : ringsOrFront(s);
  const cogs = fixie ? [s.rearTeeth] : cogsOrRear(s);
  const ratios = fixie
    ? [gearRatio(s.frontTeeth, s.rearTeeth)]
    : validGearRatios(s.chainringConfig, rings, cogs);
  const minRatio = Math.min(...ratios);
  const maxRatio = Math.max(...ratios);
  const speedOf = (ratio: number) => ratio * (s.wheelMm / 1000) * s.rpm * 0.06;
  const eff = calcEffectiveGears(fixie ? "fixie" : s.chainringConfig, rings, cogs);
  return {
    minRatio,
    maxRatio,
    minSpeed: speedOf(minRatio),
    maxSpeed: speedOf(maxRatio),
    rangePct: totalRangePct(maxRatio, minRatio),
    total: eff.total,
    effective: eff.effective,
  };
}

function formatFixieShare(s: ShareSetup): string[] {
  const patches = calcSkidPatches(s.frontTeeth, s.rearTeeth);
  const ratio = r2(gearRatio(s.frontTeeth, s.rearTeeth));
  const speed = r1(speedKmh(s.frontTeeth, s.rearTeeth, s.wheelMm, s.rpm));
  return [
    "🚲 Фикс",
    `${s.frontTeeth}×${s.rearTeeth} · ${s.wheelLabel} · ${s.rpm} RPM`,
    `Передаточное: ${ratio} · Скорость: ${speed} км/ч`,
    `Скид-патчи: ${patches.oneLeg} (1 нога) / ${patches.ambidextrous} (обе ноги)`,
  ];
}

function formatMultiShare(s: ShareSetup): string[] {
  const sum = summarize(s);
  const rings = ringsOrFront(s);
  const cogs = cogsOrRear(s);
  const range = `диапазон ${r0(sum.rangePct)}%`;
  const gears =
    s.chainringConfig === "1x"
      ? `• Передач: ${sum.total} · ${range}`
      : `• Передач: ${sum.total} (рабочих без дублей и перекосов: ${sum.effective}) · ${range}`;
  return [
    `⚙️ Расчёт трансмиссии (${s.wheelLabel}):`,
    `• Спереди: ${s.chainringConfig} (${ringsLabel(rings)})`,
    `• Сзади: ${cogs.length} ск. (${Math.min(...cogs)}–${Math.max(...cogs)}T)`,
    `• Мин. передаточное: ${r2(sum.minRatio)} (${getClimbingDifficultyLabel(sum.minRatio)})`,
    `• Макс. скорость: ${r1(sum.maxSpeed)} км/ч (на ${s.rpm} об/мин)`,
    gears,
  ];
}

export function formatCalculatorShare(s: ShareSetup): string {
  const lines = s.mode === "fixie" ? formatFixieShare(s) : formatMultiShare(s);
  return [...lines, FOOTER].join("\n");
}

function setupComposition(s: ShareSetup): string {
  if (s.mode === "fixie") {
    return `Фикс ${s.frontTeeth}×${s.rearTeeth}T (${s.wheelLabel})`;
  }
  const cogs = cogsOrRear(s);
  const cassette = `${cogs.length} ск. ${Math.min(...cogs)}–${Math.max(...cogs)}T`;
  return `${s.chainringConfig} ${ringsLabel(ringsOrFront(s))} × ${cassette} (${s.wheelLabel})`;
}

function climbingDeltaLabel(minA: number, minB: number): string {
  const deltaPct = ((minA - minB) / minA) * 100;
  if (Math.abs(deltaPct) < 0.5) return "одинаково в горку";
  const abs = `${r0(Math.abs(deltaPct))}%`;
  return deltaPct > 0 ? `Б легче в горку на ${abs}` : `Б тяжелее в горку на ${abs}`;
}

export function formatCompareShare(a: ShareSetup, b: ShareSetup): string {
  const sA = summarize(a);
  const sB = summarize(b);
  const rangeDelta = sB.rangePct - sA.rangePct;
  const signedDelta = `${rangeDelta >= 0 ? "+" : ""}${r0(rangeDelta)}%`;
  return [
    "⚖️ Сравнение трансмиссий (А → Б):",
    `• Сетап А: ${setupComposition(a)}`,
    `• Сетап Б: ${setupComposition(b)}`,
    "📊 Итоги (А / Б):",
    `• Мин. передаточное: ${r2(sA.minRatio)} / ${r2(sB.minRatio)} (${climbingDeltaLabel(sA.minRatio, sB.minRatio)})`,
    `• Скорость (на ${a.rpm} об/мин): ${r1(sA.minSpeed)}–${r1(sA.maxSpeed)} / ${r1(sB.minSpeed)}–${r1(sB.maxSpeed)} км/ч`,
    `• Покрытие диапазона: ${r0(sA.rangePct)}% / ${r0(sB.rangePct)}% (${signedDelta})`,
    `• Рабочих передач (без дублей и перекосов): ${sA.effective} / ${sB.effective}`,
    FOOTER,
  ].join("\n");
}
