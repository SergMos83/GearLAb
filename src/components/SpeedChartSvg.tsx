import { useMemo, useState } from "react";
import type { SetupState } from "../types/setup";
import {
  buildSetupTracks,
  clampSpeed,
  findClosestGear,
  SPEED_MAX,
  SPEED_MIN,
  type GearPoint,
  type GearTrack,
} from "../core/gearTracks";
import { hapticTap } from "../utils/telegram";

const W = 340;
const LEFT = 54;
const RIGHT = 12;
const PLOT_W = W - LEFT - RIGHT;
const TRACK_H = 34;
const TOP = 26;
const BOTTOM = 18;
const COLOR_A = "#3B82F6";
const COLOR_B = "#F97316";

function buildTicks(max: number): number[] {
  const step = 10;
  const ticks: number[] = [];
  for (let s = SPEED_MIN; s <= max - step / 2; s += step) ticks.push(s);
  ticks.push(max);
  return ticks;
}

const xFor = (speed: number, max: number) =>
  LEFT + ((clampSpeed(speed, max) - SPEED_MIN) / (max - SPEED_MIN)) * PLOT_W;

const badgeRadius = (rearTeeth: number) => Math.min(9, 5.5 + rearTeeth * 0.08);

interface ChartRow {
  prefix: string;
  track: GearTrack;
  color: string;
}

interface SpeedChartSvgProps {
  setupA: SetupState;
  setupB?: SetupState;
}

function ClosestReadout({
  label,
  point,
  color,
}: {
  label: string;
  point: GearPoint | null;
  color: string;
}) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900/60 px-2 py-1.5 text-xs">
      <span style={{ color }} className="font-semibold">
        {label}
      </span>{" "}
      {point ? (
        <span className="text-slate-200">
          {point.frontTeeth}×{point.rearTeeth} · {point.speedKmh.toFixed(1)} км/ч
        </span>
      ) : (
        <span className="text-slate-500">—</span>
      )}
    </div>
  );
}

export default function SpeedChartSvg({ setupA, setupB }: SpeedChartSvgProps) {
  const [scrub, setScrub] = useState(25);
  const tracksA = useMemo(() => buildSetupTracks(setupA), [setupA]);
  const tracksB = useMemo(() => (setupB ? buildSetupTracks(setupB) : []), [setupB]);

  const rows: ChartRow[] = [];
  for (const track of tracksA) rows.push({ prefix: "А", track, color: COLOR_A });
  for (const track of tracksB) rows.push({ prefix: "Б", track, color: COLOR_B });

  const maxGearSpeed = Math.max(
    SPEED_MIN,
    ...tracksA.flatMap((track) => track.points.map((point) => point.speedKmh)),
    ...tracksB.flatMap((track) => track.points.map((point) => point.speedKmh)),
  );
  const chartMaxSpeed = Math.max(SPEED_MAX, Math.ceil(maxGearSpeed / 5) * 5);
  const ticks = buildTicks(chartMaxSpeed);

  const height = TOP + rows.length * TRACK_H + BOTTOM;
  const closestA = findClosestGear(tracksA, scrub, chartMaxSpeed);
  const closestB = setupB ? findClosestGear(tracksB, scrub, chartMaxSpeed) : null;
  const cursorX = xFor(scrub, chartMaxSpeed);

  const isClosest = (
    prefix: string,
    point: GearPoint,
  ): boolean => {
    const target = prefix === "А" ? closestA : closestB;
    return (
      !!target &&
      target.frontTeeth === point.frontTeeth &&
      target.rearTeeth === point.rearTeeth
    );
  };

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
      <h3 className="mb-2 text-sm font-semibold text-white">📈 Скорости передач</h3>
      <svg
        viewBox={`0 0 ${W} ${height}`}
        className="w-full"
        role="img"
        aria-label="График скоростей передач"
      >
        {ticks.map((speed) => (
          <g key={speed}>
            <line
              x1={xFor(speed, chartMaxSpeed)}
              y1={TOP - 6}
              x2={xFor(speed, chartMaxSpeed)}
              y2={height - BOTTOM}
              stroke="#334155"
              strokeDasharray="2 4"
            />
            <text
              x={xFor(speed, chartMaxSpeed)}
              y={TOP - 10}
              textAnchor="middle"
              fontSize="8"
              fill="#94a3b8"
            >
              {speed}
            </text>
          </g>
        ))}
        {rows.map((row, rowIndex) => {
          const y = TOP + rowIndex * TRACK_H + TRACK_H / 2;
          return (
            <g key={`${row.prefix}-${row.track.frontTeeth}-${rowIndex}`}>
              <line x1={LEFT} y1={y} x2={W - RIGHT} y2={y} stroke="#1e293b" strokeWidth="2" />
              <text x={4} y={y + 3} fontSize="9" fontWeight="600" fill={row.color}>
                {row.prefix} {row.track.frontTeeth}T
              </text>
              {row.track.points.map((point) => {
                if (point.speedKmh < SPEED_MIN || point.speedKmh > chartMaxSpeed) return null;
                const active = isClosest(row.prefix, point);
                const cx = xFor(point.speedKmh, chartMaxSpeed);
                if (!active) {
                  return (
                    <circle
                      key={`${point.frontTeeth}x${point.rearTeeth}`}
                      cx={cx}
                      cy={y}
                      r={4}
                      fill={row.color}
                    />
                  );
                }
                const r = badgeRadius(point.rearTeeth);
                return (
                  <g key={`${point.frontTeeth}x${point.rearTeeth}`}>
                    <circle cx={cx} cy={y} r={r} fill={row.color} stroke="#ffffff" strokeWidth={1.5} />
                    <text
                      x={cx}
                      y={y + r * 0.34}
                      textAnchor="middle"
                      fontSize={r < 7 ? 6.5 : 7.5}
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {point.rearTeeth}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
        <line
          x1={cursorX}
          y1={TOP - 6}
          x2={cursorX}
          y2={height - BOTTOM}
          stroke="#ffffff"
          strokeWidth="1.5"
        />
        <text x={cursorX} y={height - 5} textAnchor="middle" fontSize="9" fill="#ffffff">
          {scrub.toFixed(0)} км/ч
        </text>
      </svg>
      <div className={`mt-2 grid gap-2 ${setupB ? "grid-cols-2" : "grid-cols-1"}`}>
        <ClosestReadout label="Сетап А" point={closestA} color={COLOR_A} />
        {setupB && <ClosestReadout label="Сетап Б" point={closestB} color={COLOR_B} />}
      </div>
      <label className="mt-2 block text-[11px] text-slate-400">
        Курсор скорости:{" "}
        <span className="font-semibold text-white">{scrub.toFixed(1)} км/ч</span>
        <input
          type="range"
          min={SPEED_MIN}
          max={chartMaxSpeed}
          step={0.5}
          value={scrub}
          aria-label="Скорость курсора"
          onChange={(e) => setScrub(Number(e.target.value))}
          onPointerUp={() => hapticTap("light")}
          className="mt-1 w-full accent-[#3B82F6]"
        />
      </label>
    </section>
  );
}
