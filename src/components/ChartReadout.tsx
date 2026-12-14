import type { GearPoint } from "../core/gearTracks";
import { gearRatio } from "../core/drivetrainMath";

interface ChartReadoutProps {
  label?: string;
  point: GearPoint | null;
  color: string;
  onClick?: () => void;
}

const BOX =
  "flex w-full items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/60 px-2.5 py-2 text-left text-xs";

export default function ChartReadout({ label, point, color, onClick }: ChartReadoutProps) {
  const text = point
    ? `${point.frontTeeth}×${point.rearTeeth}T • ${point.speedKmh.toFixed(1)} км/ч • передаточное ${gearRatio(point.frontTeeth, point.rearTeeth).toFixed(2)}`
    : "—";
  const body = (
    <>
      {label && (
        <span style={{ color }} className="shrink-0 font-semibold">
          {label}:
        </span>
      )}
      <span className="text-slate-200">{text}</span>
    </>
  );
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${BOX} transition-colors hover:border-slate-500`}
      >
        {body}
      </button>
    );
  }
  return <div className={BOX}>{body}</div>;
}
