import type { GearPoint, GearTrack } from "../core/gearTracks";
import { SPEED_MIN } from "../core/gearTracks";
import { LEFT, RIGHT, W, sprocketPath, sprocketRadius, xFor } from "./chartGeometry";

export interface ChartRow {
  side: "A" | "B";
  prefix: string;
  track: GearTrack;
  color: string;
  clickable: boolean;
  isolated: boolean;
  dimmed: boolean;
}

interface ChartTrackProps {
  row: ChartRow;
  y: number;
  maxSpeed: number;
  activePoint: GearPoint | null;
  onLabelClick?: () => void;
}

export default function ChartTrack({
  row,
  y,
  maxSpeed,
  activePoint,
  onLabelClick,
}: ChartTrackProps) {
  const isActive = (point: GearPoint): boolean =>
    !!activePoint &&
    activePoint.frontTeeth === point.frontTeeth &&
    activePoint.rearTeeth === point.rearTeeth;

  return (
    <g opacity={row.dimmed ? 0.2 : 1} style={{ transition: "opacity 200ms" }}>
      <line x1={LEFT} y1={y} x2={W - RIGHT} y2={y} stroke="#1e293b" strokeWidth="2" />
      <g
        onClick={row.clickable ? onLabelClick : undefined}
        role={row.clickable ? "button" : undefined}
        aria-label={row.clickable ? `Изолировать звезду ${row.track.frontTeeth}T` : undefined}
        className={row.clickable ? "cursor-pointer" : undefined}
      >
        <rect x={0} y={y - 11} width={LEFT - 4} height={22} fill="transparent" />
        <text
          x={4}
          y={y + 3}
          fontSize="9"
          fontWeight={row.isolated ? 800 : 600}
          fill={row.isolated ? "#ffffff" : row.color}
        >
          {row.prefix ? `${row.prefix} ` : ""}
          {row.track.frontTeeth}T
        </text>
      </g>
      {row.track.points.map((point) => {
        if (point.speedKmh < SPEED_MIN || point.speedKmh > maxSpeed) return null;
        const cx = xFor(point.speedKmh, maxSpeed);
        const key = `${point.frontTeeth}x${point.rearTeeth}`;
        if (!isActive(point)) {
          return <circle key={key} cx={cx} cy={y} r={3.5} fill={row.color} />;
        }
        const r = sprocketRadius(point.rearTeeth);
        const teeth = Math.max(9, Math.min(14, Math.round(6 + point.rearTeeth / 4)));
        return (
          <g key={key}>
            <path
              d={sprocketPath(cx, y, r, teeth)}
              fill={row.color}
              stroke="#ffffff"
              strokeWidth={1.2}
              strokeLinejoin="round"
            />
            <text
              x={cx}
              y={y + r * 0.32}
              textAnchor="middle"
              fontSize={r < 8.5 ? 6.5 : 7.5}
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
}
