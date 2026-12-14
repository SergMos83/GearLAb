import type { SetupState } from "../types/setup";
import { activeFrontTeeth } from "../core/gearTracks";
import { isCrossChained, withRearTeeth } from "../core/setupDefaults";
import { trackGearEvent } from "../utils/telemetry";
import { hapticSelect } from "../utils/telegram";

const FIXIE_MIN = 9;
const FIXIE_MAX = 30;

interface ShifterControlsProps {
  setup: SetupState;
  onChange: (next: SetupState) => void;
}

function ShiftButton({ label, disabled, onClick }: { label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className="rounded-full border border-slate-700 bg-slate-900 px-2 py-2 text-xs font-semibold text-slate-100 disabled:opacity-35">
      {label}
    </button>
  );
}

function ShifterBlock(props: {
  title: string; indicator: string; canEasier: boolean; canHarder: boolean; onEasier: () => void; onHarder: () => void;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
        <span className="text-slate-400">{props.title}</span>
        <span className="font-semibold text-white">{props.indicator}</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <ShiftButton label="− Легче" disabled={!props.canEasier} onClick={props.onEasier} />
        <ShiftButton label="+ Тяжелее" disabled={!props.canHarder} onClick={props.onHarder} />
      </div>
    </div>
  );
}

export default function ShifterControls({ setup, onChange }: ShifterControlsProps) {
  const isFixie = setup.mode === "fixie";
  const ringsAsc = [...setup.frontRings].sort((a, b) => a - b);
  const activeFront = activeFrontTeeth(setup);
  const ringPos = ringsAsc.indexOf(activeFront);
  const canShiftFront =
    !isFixie && setup.chainringConfig !== "1x" && setup.frontRings.length > 1 && ringPos >= 0;

  const shiftFront = (delta: -1 | 1) => {
    if (!canShiftFront) return;
    const nextTeeth = ringsAsc[ringPos + delta];
    if (nextTeeth === undefined) return;
    const originalIndex = setup.frontRings.indexOf(nextTeeth);
    if (originalIndex < 0) return;
    hapticSelect();
    onChange({ ...setup, activeFrontIndex: originalIndex });
    trackGearEvent("shift_gear", {
      shifter: "front",
      frontTeeth: nextTeeth,
      chainringConfig: setup.chainringConfig,
    });
  };

  const cogsAsc = isFixie ? [setup.rearTeeth] : [...setup.cogs].sort((a, b) => a - b);
  const cogPos = cogsAsc.indexOf(setup.rearTeeth);
  const easierRear = isFixie
    ? setup.rearTeeth < FIXIE_MAX ? setup.rearTeeth + 1 : null
    : cogPos >= 0 && cogPos < cogsAsc.length - 1 ? cogsAsc[cogPos + 1] : null;
  const heavierRear = isFixie
    ? setup.rearTeeth > FIXIE_MIN ? setup.rearTeeth - 1 : null
    : cogPos > 0 ? cogsAsc[cogPos - 1] : null;

  const applyRear = (teeth: number | null) => {
    if (teeth === null) return;
    hapticSelect();
    onChange(withRearTeeth(setup, teeth));
    trackGearEvent("shift_gear", { shifter: "rear", rearTeeth: teeth, mode: setup.mode });
  };

  const frontIndicator = `${activeFront}T (${Math.max(0, ringPos) + 1}/${ringsAsc.length})`;
  const rearIndicator = isFixie
    ? `${setup.rearTeeth}T`
    : `${setup.rearTeeth}T (${Math.max(0, cogPos) + 1}/${cogsAsc.length})`;

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <ShifterBlock
          title="Левая манетка (система)"
          indicator={frontIndicator}
          canEasier={canShiftFront && ringPos > 0}
          canHarder={canShiftFront && ringPos < ringsAsc.length - 1}
          onEasier={() => shiftFront(-1)}
          onHarder={() => shiftFront(1)}
        />
        <ShifterBlock
          title={isFixie ? "Правая манетка (задний ког)" : "Правая манетка (задняя звезда)"}
          indicator={rearIndicator}
          canEasier={easierRear !== null}
          canHarder={heavierRear !== null}
          onEasier={() => applyRear(easierRear)}
          onHarder={() => applyRear(heavierRear)}
        />
      </div>
      {isCrossChained(setup) && (
        <div className="mt-2 flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-300">
          <span aria-hidden="true">⚠️</span> Перекос цепи
        </div>
      )}
    </section>
  );
}
