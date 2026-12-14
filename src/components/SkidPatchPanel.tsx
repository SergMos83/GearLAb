import { useState } from "react";
import type { SetupState } from "../types/setup";
import type { SkidLegMode } from "../types/drivetrain";
import { calcSkidPatches, developmentM, gearRatio, speedKmh } from "../core/drivetrainMath";
import { getNeighborCogs, type CogPreview } from "../core/setupAdvisor";
import { wheelMmFor } from "../core/gearTracks";
import { trackGearEvent } from "../utils/telemetry";
import { hapticTap } from "../utils/telegram";
import SkidWheel from "./SkidWheel";

interface SkidPatchPanelProps {
  setup: SetupState;
  frontTeeth: number;
  rearTeeth: number;
  onChange: (next: SetupState) => void;
}

const LEG_MODES: { key: SkidLegMode; label: string }[] = [
  { key: "oneLeg", label: "1 нога" },
  { key: "ambidextrous", label: "Обе ноги" },
];

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-800 px-1 py-1.5 text-center">
      <div className="text-[9px] uppercase tracking-wide text-slate-400">{label}</div>
      <div className="text-xs font-semibold text-white">{value}</div>
    </div>
  );
}

export default function SkidPatchPanel({
  setup,
  frontTeeth,
  rearTeeth,
  onChange,
}: SkidPatchPanelProps) {
  const [legMode, setLegMode] = useState<SkidLegMode>("oneLeg");
  const wheelMm = wheelMmFor(setup);
  // Derived directly from props every render: no stale state, no delayed effects.
  const patches = calcSkidPatches(frontTeeth, rearTeeth);
  const patchCount = patches[legMode];
  const ratio = gearRatio(frontTeeth, rearTeeth);
  const dev = developmentM(frontTeeth, rearTeeth, wheelMm);
  const speed = speedKmh(frontTeeth, rearTeeth, wheelMm, setup.rpm);
  const neighbors =
    rearTeeth > 1 ? getNeighborCogs(frontTeeth, rearTeeth, wheelMm, setup.rpm) : null;

  const applyCog = (nextRear: number) => {
    hapticTap("light");
    trackGearEvent("shift_gear", { rearTeeth: nextRear, mode: "fixie" });
    onChange({
      ...setup,
      rearTeeth: nextRear,
      cogs: setup.mode === "fixie" ? [nextRear] : setup.cogs,
    });
  };

  const neighborList: { key: string; title: string; preview: CogPreview }[] = neighbors
    ? [
        { key: "harder", title: "Задний ког −1T", preview: neighbors.harder },
        { key: "easier", title: "Задний ког +1T", preview: neighbors.easier },
      ]
    : [];

  return (
    <section className="rounded-xl border border-[#F97316]/40 bg-slate-900/70 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#F97316]">🎯 Скид-патчи</h2>
        <div className="flex gap-1 rounded-lg bg-slate-800 p-1">
          {LEG_MODES.map((mode) => (
            <button
              key={mode.key}
              type="button"
              onClick={() => {
                hapticTap("light");
                setLegMode(mode.key);
                trackGearEvent("switch_fixie", { legMode: mode.key });
              }}
              className={`rounded-md px-2 py-1 text-xs ${
                legMode === mode.key ? "bg-[#F97316] text-white" : "text-slate-300"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <SkidWheel frontTeeth={frontTeeth} rearTeeth={rearTeeth} legMode={legMode} />
        <div className="flex-1">
          <div className="mb-1.5 text-center text-xs text-slate-300">
            {frontTeeth}×{rearTeeth} · {patchCount}{" "}
            {patchCount === 1 ? "патч" : "патчей"}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <StatBox label="Передаточное" value={ratio.toFixed(2)} />
            <StatBox label="Шаг (укладка), м" value={dev.toFixed(2)} />
            <StatBox label="Скорость" value={`${speed.toFixed(1)}`} />
          </div>
          <div className="mt-1 text-center text-[10px] text-slate-500">скорость в км/ч</div>
        </div>
      </div>

      {neighborList.length > 0 && (
        <div className="mt-3">
          <div className="mb-1 text-[11px] uppercase tracking-wide text-slate-400">
            Соседние коги — тап для выбора
          </div>
          <div className="grid grid-cols-2 gap-2">
            {neighborList.map(({ key, title, preview }) => (
              <button
                key={key}
                type="button"
                onClick={() => applyCog(preview.rearTeeth)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-2 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">{title}</span>
                  <span className="text-xs text-[#F97316]">{preview.rearTeeth}T</span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {frontTeeth}×{preview.rearTeeth} · {preview.speedKmh.toFixed(1)} км/ч
                </div>
                <div className="text-[10px] text-slate-500">
                  {preview.speedDeltaKmh >= 0 ? "+" : ""}
                  {preview.speedDeltaKmh.toFixed(1)} км/ч
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
