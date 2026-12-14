import { calcSkidPatches } from "../core/drivetrainMath";
import type { SkidLegMode } from "../types/drivetrain";

interface SkidWheelProps {
  frontTeeth: number;
  rearTeeth: number;
  legMode: SkidLegMode;
}

const CX = 80;
const CY = 80;
const RING_R = 62;
const MAX_VISIBLE = 12;

export default function SkidWheel({ frontTeeth, rearTeeth, legMode }: SkidWheelProps) {
  // Recomputed from props on every render so the wheel never lags behind steps.
  const patchCount = calcSkidPatches(frontTeeth, rearTeeth)[legMode];
  const shown = Math.max(1, Math.min(patchCount, MAX_VISIBLE));
  const overflow = Math.max(0, patchCount - shown);
  const marks = Array.from({ length: shown }, (_, i) => {
    const angle = (i / shown) * Math.PI * 2 - Math.PI / 2;
    return { x: CX + Math.cos(angle) * RING_R, y: CY + Math.sin(angle) * RING_R };
  });

  return (
    <svg
      viewBox="0 0 160 160"
      className="h-36 w-36 shrink-0"
      role="img"
      aria-label={`Скид-патчи: ${patchCount}`}
    >
      <circle cx={CX} cy={CY} r={RING_R} fill="none" stroke="#1e293b" strokeWidth="16" />
      <circle cx={CX} cy={CY} r={RING_R} fill="none" stroke="#0f172a" strokeWidth="2" />
      <circle
        cx={CX}
        cy={CY}
        r={34}
        fill="none"
        stroke="#334155"
        strokeWidth="2"
        strokeDasharray="3 3"
      />
      {marks.map((mark, i) => (
        <circle key={i} cx={mark.x} cy={mark.y} r={shown >= 10 ? 3 : 4.5} fill="#F97316" />
      ))}
      <text x={CX} y={CY - 2} textAnchor="middle" fontSize="20" fontWeight="700" fill="#ffffff">
        {patchCount}
      </text>
      <text x={CX} y={CY + 12} textAnchor="middle" fontSize="8" fill="#94a3b8">
        патчей
      </text>
      {overflow > 0 && (
        <text x={CX} y={CY + 24} textAnchor="middle" fontSize="8" fill="#64748b">
          +{overflow} скрыто
        </text>
      )}
    </svg>
  );
}
