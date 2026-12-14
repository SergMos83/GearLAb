import { SPEED_MIN } from "../core/gearTracks";

export const W = 340;
export const LEFT = 54;
export const RIGHT = 12;
export const PLOT_W = W - LEFT - RIGHT;
export const TRACK_H = 34;
export const TOP = 26;
export const BOTTOM = 18;
export const COLOR_A = "#3B82F6";
export const COLOR_B = "#F97316";

export function buildTicks(max: number): number[] {
  const step = 10;
  const ticks: number[] = [];
  for (let s = SPEED_MIN; s <= max - step / 2; s += step) ticks.push(s);
  ticks.push(max);
  return ticks;
}

export const xFor = (speed: number, max: number): number => {
  const clamped = Math.min(max, Math.max(SPEED_MIN, speed));
  return LEFT + ((clamped - SPEED_MIN) / (max - SPEED_MIN)) * PLOT_W;
};

/** Active gear badge radius, scaled subtly by cog tooth count. */
export const sprocketRadius = (rearTeeth: number): number =>
  Math.min(11, 7.5 + rearTeeth * 0.09);

/** Toothed sprocket outline path centered at (cx, cy). */
export function sprocketPath(cx: number, cy: number, r: number, teeth: number): string {
  const inner = r * 0.78;
  const count = teeth * 2;
  const step = (Math.PI * 2) / count;
  const parts: string[] = [];
  for (let i = 0; i < count; i++) {
    const radius = i % 2 === 0 ? r : inner;
    const angle = i * step - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    parts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return `${parts.join(" ")} Z`;
}
