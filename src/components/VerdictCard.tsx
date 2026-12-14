import type { ComparisonVerdict } from "../core/setupAdvisor";

interface VerdictCardProps {
  verdict: ComparisonVerdict;
}

export default function VerdictCard({ verdict }: VerdictCardProps) {
  const ease = verdict.climbingEasePct;
  const easeText =
    ease >= 0
      ? `+${ease.toFixed(0)}% легче в горку`
      : `${Math.abs(ease).toFixed(0)}% тяжелее в горку`;
  const speedDelta = verdict.topSpeedDeltaKmh;
  const speedText = `${speedDelta >= 0 ? "+" : ""}${speedDelta.toFixed(1)} км/ч`;

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
      <h3 className="mb-2 text-sm font-semibold text-white">🛠 Вердикт инженера</h3>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div
          className={`rounded-lg p-2 ${
            ease >= 0
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-amber-500/15 text-amber-300"
          }`}
        >
          <div className="text-slate-400">Горка (Б vs А)</div>
          <div className="font-semibold">{easeText}</div>
        </div>
        <div className="rounded-lg bg-slate-800 p-2">
          <div className="text-slate-400">Макс. скорость</div>
          <div className="font-semibold text-white">{speedText}</div>
        </div>
      </div>
      {verdict.ringAdvice && (
        <p className="mt-2 rounded-lg border border-[#F97316]/40 bg-[#F97316]/10 p-2 text-xs text-orange-200">
          💡 {verdict.ringAdvice}
        </p>
      )}
    </section>
  );
}
