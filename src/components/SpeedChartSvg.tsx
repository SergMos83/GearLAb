import { useMemo, useState } from "react";
import type { SetupState } from "../types/setup";
import {
  buildSetupTracks,
  findClosestGear,
  SPEED_MAX,
  SPEED_MIN,
  type GearTrack,
} from "../core/gearTracks";
import { hapticTap } from "../utils/telegram";
import ChartReadout from "./ChartReadout";
import ChartTrack, { type ChartRow } from "./ChartTrack";
import { BOTTOM, buildTicks, COLOR_A, COLOR_B, TOP, TRACK_H, W, xFor } from "./chartGeometry";

interface SpeedChartSvgProps {
  setupA: SetupState;
  setupB?: SetupState;
  onSelectSetup?: (side: "A" | "B") => void;
}

interface Isolation {
  side: "A" | "B";
  frontTeeth: number;
}

function makeRow(
  side: "A" | "B",
  prefix: string,
  track: GearTrack,
  color: string,
  trackCount: number,
  isolation: Isolation | null,
): ChartRow {
  const matchFront = isolation && isolation.side === side ? isolation.frontTeeth : null;
  return {
    side,
    prefix,
    track,
    color,
    clickable: trackCount > 1,
    isolated: matchFront !== null && matchFront === track.frontTeeth,
    dimmed: matchFront !== null && matchFront !== track.frontTeeth,
  };
}

export default function SpeedChartSvg({ setupA, setupB, onSelectSetup }: SpeedChartSvgProps) {
  const [scrub, setScrub] = useState(25);
  const [isolation, setIsolation] = useState<Isolation | null>(null);
  const tracksA = useMemo(() => buildSetupTracks(setupA), [setupA]);
  const tracksB = useMemo(() => (setupB ? buildSetupTracks(setupB) : []), [setupB]);

  const showPrefix = !!setupB;
  const rows: ChartRow[] = [
    ...tracksA.map((track) =>
      makeRow("A", showPrefix ? "А" : "", track, COLOR_A, tracksA.length, isolation),
    ),
    ...tracksB.map((track) => makeRow("B", "Б", track, COLOR_B, tracksB.length, isolation)),
  ];

  const allPoints = [...tracksA, ...tracksB].flatMap((track) => track.points);
  const maxGearSpeed = Math.max(SPEED_MIN, ...allPoints.map((point) => point.speedKmh));
  const chartMaxSpeed = Math.max(SPEED_MAX, Math.ceil(maxGearSpeed / 5) * 5);
  const ticks = buildTicks(chartMaxSpeed);
  const scrubValue = Math.min(scrub, chartMaxSpeed);

  const scope = (tracks: GearTrack[], side: "A" | "B"): GearTrack[] => {
    if (!isolation || isolation.side !== side) return tracks;
    const matched = tracks.filter((track) => track.frontTeeth === isolation.frontTeeth);
    return matched.length > 0 ? matched : tracks;
  };

  const closestA = findClosestGear(scope(tracksA, "A"), scrubValue, chartMaxSpeed);
  const closestB = setupB
    ? findClosestGear(scope(tracksB, "B"), scrubValue, chartMaxSpeed)
    : null;
  const height = TOP + rows.length * TRACK_H + BOTTOM;
  const cursorX = xFor(scrubValue, chartMaxSpeed);

  const toggleIsolation = (side: "A" | "B", frontTeeth: number) => {
    hapticTap("light");
    setIsolation((prev) =>
      prev && prev.side === side && prev.frontTeeth === frontTeeth
        ? null
        : { side, frontTeeth },
    );
  };

  const selectSide = (side: "A" | "B") => {
    if (!onSelectSetup) return;
    hapticTap("light");
    onSelectSetup(side);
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
        <line
          x1={cursorX}
          y1={TOP - 6}
          x2={cursorX}
          y2={height - BOTTOM}
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeOpacity={0.65}
        />
        {rows.map((row, rowIndex) => (
          <ChartTrack
            key={`${row.side}-${row.track.frontTeeth}-${rowIndex}`}
            row={row}
            y={TOP + rowIndex * TRACK_H + TRACK_H / 2}
            maxSpeed={chartMaxSpeed}
            activePoint={row.side === "A" ? closestA : closestB}
            onLabelClick={() => toggleIsolation(row.side, row.track.frontTeeth)}
          />
        ))}
        <text x={cursorX} y={height - 5} textAnchor="middle" fontSize="9" fill="#ffffff">
          {scrubValue.toFixed(0)} км/ч
        </text>
      </svg>
      <div className="mt-2 flex flex-col gap-2">
        {setupB ? (
          <>
            <ChartReadout
              label="Сетап А"
              point={closestA}
              color={COLOR_A}
              onClick={onSelectSetup ? () => selectSide("A") : undefined}
            />
            <ChartReadout
              label="Сетап Б"
              point={closestB}
              color={COLOR_B}
              onClick={onSelectSetup ? () => selectSide("B") : undefined}
            />
          </>
        ) : (
          <ChartReadout point={closestA} color={COLOR_A} />
        )}
      </div>
      <label className="mt-2 block text-[11px] text-slate-400">
        Проверить передачу:{" "}
        <span className="font-semibold text-white">{scrubValue.toFixed(1)} км/ч</span>
        <input
          type="range"
          min={SPEED_MIN}
          max={chartMaxSpeed}
          step={0.5}
          value={scrubValue}
          aria-label="Проверить передачу"
          onChange={(e) => setScrub(Number(e.target.value))}
          onPointerUp={() => hapticTap("light")}
          className="mt-1 w-full accent-[#3B82F6]"
        />
      </label>
    </section>
  );
}
