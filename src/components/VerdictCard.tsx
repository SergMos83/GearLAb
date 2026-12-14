import type { ComparisonVerdict } from "../core/setupAdvisor";
import type { SetupStats } from "../core/gearTracks";

interface VerdictCardProps {
  verdict: ComparisonVerdict;
  statsA: SetupStats;
  statsB: SetupStats;
}

function StatRow({ label, a, b }: { label: string; a: string; b: string }) {
  return (
    <div className="grid grid-cols-[1.4fr_1fr_1fr] items-center gap-1">
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold text-[#93C5FD]">{a}</span>
      <span className="font-semibold text-[#FDBA74]">{b}</span>
    </div>
  );
}

const span = (min: number, max: number, digits: number) =>
  `${min.toFixed(digits)}–${max.toFixed(digits)}`;

export default function VerdictCard({ verdict, statsA, statsB }: VerdictCardProps) {
  const ease = verdict.climbingEasePct;
  const easeText =
    ease >= 0
      ? `+${ease.toFixed(0)}% легче в горку`
      : `${Math.abs(ease).toFixed(0)}% тяжелее в горку`;
  const speedDelta = verdict.topSpeedDeltaKmh;
  const speedText = `${speedDelta >= 0 ? "+" : ""}${speedDelta.toFixed(1)} км/ч`;
  const rangeDelta = Math.round(statsB.rangePct - statsA.rangePct);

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
          <div className="text-slate-400">Горка (Сетап А → Сетап Б)</div>
          <div className="font-semibold">{easeText}</div>
        </div>
        <div className="rounded-lg bg-slate-800 p-2">
          <div className="text-slate-400">Макс. скорость</div>
          <div className="font-semibold text-white">{speedText}</div>
        </div>
      </div>

      <div className="mt-2 rounded-lg bg-slate-800/70 p-2 text-[11px]">
        <div className="mb-1.5 text-xs font-semibold text-slate-200">Сетап А vs Сетап Б</div>
        <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-1 pb-1 text-[10px] uppercase tracking-wide text-slate-500">
          <span />
          <span>А</span>
          <span>Б</span>
        </div>
        <div className="flex flex-col gap-1">
          <StatRow
            label="Передаточные числа"
            a={span(statsA.ratioMin, statsA.ratioMax, 2)}
            b={span(statsB.ratioMin, statsB.ratioMax, 2)}
          />
          <StatRow
            label="Скорость (км/ч)"
            a={span(statsA.speedMin, statsA.speedMax, 1)}
            b={span(statsB.speedMin, statsB.speedMax, 1)}
          />
          <StatRow
            label="Покрытие передачами"
            a={`${Math.round(statsA.rangePct)}%`}
            b={`${Math.round(statsB.rangePct)}%`}
          />
        </div>
        <div
          className={`mt-1 text-right text-[10px] font-semibold ${
            rangeDelta >= 0 ? "text-emerald-300" : "text-amber-300"
          }`}
        >
          Δ покрытия: {rangeDelta >= 0 ? "+" : ""}
          {rangeDelta}%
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
