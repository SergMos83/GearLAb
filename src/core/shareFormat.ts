import type { ChainringConfig, DrivetrainMode } from "../types/drivetrain";
import { calcSkidPatches, developmentM, gearRatio, speedKmh } from "./drivetrainMath";

const FOOTER = "Рассчитано в @BikeApp_bot";
const r2 = (value: number) => value.toFixed(2);
const r1 = (value: number) => value.toFixed(1);

export interface ShareGear {
  frontTeeth: number;
  rearTeeth: number;
  wheelMm: number;
  wheelLabel: string;
  rpm: number;
}

function gearLine(label: string, gear: ShareGear): string {
  const ratio = r2(gearRatio(gear.frontTeeth, gear.rearTeeth));
  const speed = r1(speedKmh(gear.frontTeeth, gear.rearTeeth, gear.wheelMm, gear.rpm));
  return `${label}: ${gear.frontTeeth}×${gear.rearTeeth} · ${gear.wheelLabel} · ${gear.rpm} RPM → ${ratio} · ${speed} км/ч`;
}

export function formatCalculatorShare(
  gear: ShareGear,
  mode: DrivetrainMode,
  chainringConfig?: ChainringConfig,
): string {
  const head =
    mode === "fixie" ? "🚲 Фикс" : `⚙️ Трансмиссия ${chainringConfig ?? "1x"}`;
  const ratio = r2(gearRatio(gear.frontTeeth, gear.rearTeeth));
  const dev = r2(developmentM(gear.frontTeeth, gear.rearTeeth, gear.wheelMm));
  const speed = r1(speedKmh(gear.frontTeeth, gear.rearTeeth, gear.wheelMm, gear.rpm));
  const lines = [
    head,
    `${gear.frontTeeth}×${gear.rearTeeth} · ${gear.wheelLabel} · ${gear.rpm} RPM`,
    `Передаточное: ${ratio} · Шаг (укладка): ${dev} м · Скорость: ${speed} км/ч`,
  ];
  if (mode === "fixie") {
    const patches = calcSkidPatches(gear.frontTeeth, gear.rearTeeth);
    lines.push(
      `Скид-патчи: ${patches.oneLeg} (1 нога) / ${patches.ambidextrous} (обе ноги)`,
    );
  }
  lines.push(FOOTER);
  return lines.join("\n");
}

export function formatCompareShare(a: ShareGear, b: ShareGear): string {
  const aSpeed = speedKmh(a.frontTeeth, a.rearTeeth, a.wheelMm, a.rpm);
  const bSpeed = speedKmh(b.frontTeeth, b.rearTeeth, b.wheelMm, b.rpm);
  const delta = bSpeed - aSpeed;
  const lines = [
    "⚖️ Сравнение Сетап А / Сетап Б",
    gearLine("Сетап А", a),
    gearLine("Сетап Б", b),
    `Разница скорости: ${delta >= 0 ? "+" : ""}${r1(delta)} км/ч`,
    FOOTER,
  ];
  return lines.join("\n");
}
