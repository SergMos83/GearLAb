import type { DrivetrainMode } from "../types/drivetrain";

export interface Pt { x: number; y: number }

export const STAGE_WIDTH = 360;
export const STAGE_HEIGHT = 206;
export const UPPER_PULLEY_TEETH = 11;
export const LOWER_PULLEY_TEETH = 13;
export const CAGE_MIN_DEG = 18;
export const CAGE_MAX_DEG = 54;

const CAGE_LENGTH = 28;
const REAR_CENTER: Pt = { x: 102, y: 102 };
const FRONT_CENTER: Pt = { x: 262, y: 96 };
const TWO_PI = Math.PI * 2;

type Side = -1 | 1;
type Sweep = 0 | 1;

interface Circle extends Pt { r: number }

/** Proportional radii (px) for sprockets and pulleys. */
export const cogRadius = (teeth: number): number => 9 + teeth * 0.72;
export const ringRadius = (teeth: number): number => 14 + teeth * 0.52;
export const pulleyRadius = (teeth: number): number => 4 + teeth * 0.22;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Chain take-up load: front ring plus both cog wraps. */
export const derailleurLoad = (frontTeeth: number, rearTeeth: number): number =>
  frontTeeth + rearTeeth * 2;

/** Cage pull angle: big-big pulls forward, small-small relaxes. */
export function cageAngleDeg(frontTeeth: number, rearTeeth: number): number {
  const t = clamp01((derailleurLoad(frontTeeth, rearTeeth) - 55) / 55);
  return CAGE_MIN_DEG + t * (CAGE_MAX_DEG - CAGE_MIN_DEG);
}

function tangentPair(a: Circle, b: Circle, side: Side): { from: Pt; to: Pt } {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const base = Math.atan2(b.y - a.y, b.x - a.x);
  const phi = Math.acos(Math.max(-1, Math.min(1, (a.r - b.r) / d)));
  const n = base + side * phi;
  const nx = Math.cos(n), ny = Math.sin(n);
  return {
    from: { x: a.x + a.r * nx, y: a.y + a.r * ny }, to: { x: b.x + b.r * nx, y: b.y + b.r * ny },
  };
}

const f = (v: number): string => v.toFixed(1);

function buildLoopPath(circles: Circle[], sides: Side[], sweeps: Sweep[]): string {
  const n = circles.length;
  const ins: Pt[] = [];
  const outs: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const prev = (i - 1 + n) % n;
    ins.push(tangentPair(circles[prev], circles[i], sides[prev]).to);
    outs.push(tangentPair(circles[i], circles[(i + 1) % n], sides[i]).from);
  }
  const parts = [`M ${f(ins[0].x)} ${f(ins[0].y)}`];
  for (let i = 0; i < n; i++) {
    const c = circles[i];
    const aIn = Math.atan2(ins[i].y - c.y, ins[i].x - c.x);
    const aOut = Math.atan2(outs[i].y - c.y, outs[i].x - c.x);
    const raw = sweeps[i] === 1 ? aOut - aIn : aIn - aOut;
    const delta = ((raw % TWO_PI) + TWO_PI) % TWO_PI;
    const largeArc = delta > Math.PI ? 1 : 0;
    parts.push(`A ${f(c.r)} ${f(c.r)} 0 ${largeArc} ${sweeps[i]} ${f(outs[i].x)} ${f(outs[i].y)}`);
    const nextIn = ins[(i + 1) % n];
    parts.push(`L ${f(nextIn.x)} ${f(nextIn.y)}`);
  }
  parts.push("Z");
  return parts.join(" ");
}

export interface ChainGeometry {
  rearCenter: Pt; frontCenter: Pt; rearRadius: number; frontRadius: number;
  upperPulley: Pt; lowerPulley: Pt; upperPulleyRadius: number; lowerPulleyRadius: number;
  cageAngleDeg: number; chainPath: string;
}

export function buildChainGeometry(params: {
  frontTeeth: number; rearTeeth: number; mode: DrivetrainMode;
}): ChainGeometry {
  const { frontTeeth, rearTeeth, mode } = params;
  const rearR = cogRadius(rearTeeth);
  const frontR = ringRadius(frontTeeth);
  const angle = cageAngleDeg(frontTeeth, rearTeeth);
  const upper: Pt = { x: REAR_CENTER.x + 6, y: REAR_CENTER.y + rearR + 7 };
  const rad = (angle * Math.PI) / 180;
  const lower: Pt = { x: upper.x + CAGE_LENGTH * Math.sin(rad), y: upper.y + CAGE_LENGTH * Math.cos(rad) };
  const upperR = pulleyRadius(UPPER_PULLEY_TEETH);
  const lowerR = pulleyRadius(LOWER_PULLEY_TEETH);
  const rear: Circle = { ...REAR_CENTER, r: rearR };
  const front: Circle = { ...FRONT_CENTER, r: frontR };
  const chainPath =
    mode === "fixie"
      ? buildLoopPath([rear, front], [-1, -1], [1, 1])
      : buildLoopPath(
          [rear, front, { ...lower, r: lowerR }, { ...upper, r: upperR }],
          [-1, -1, 1, -1],
          [1, 1, 1, 0],
        );
  return {
    rearCenter: REAR_CENTER, frontCenter: FRONT_CENTER, rearRadius: rearR, frontRadius: frontR,
    upperPulley: upper, lowerPulley: lower, upperPulleyRadius: upperR, lowerPulleyRadius: lowerR,
    cageAngleDeg: angle, chainPath,
  };
}
