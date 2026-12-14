import { useState } from "react";
import type { SetupState } from "../types/setup";
import DrivetrainForm from "../components/DrivetrainForm";
import SkidPatchPanel from "../components/SkidPatchPanel";
import SpeedChartSvg from "../components/SpeedChartSvg";
import OffersSheet from "../components/OffersSheet";
import { activeFrontTeeth, wheelMmFor } from "../core/gearTracks";
import { getWheelPreset } from "../core/setupDefaults";
import { developmentM, gearRatio, speedKmh } from "../core/drivetrainMath";
import { formatCalculatorShare } from "../core/shareFormat";
import { useCopyBadge } from "../utils/useCopyBadge";
import { hapticTap } from "../utils/telegram";

interface CalculatorTabProps {
  setup: SetupState;
  onChange: (next: SetupState) => void;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-2 text-center">
      <div className="text-[10px] uppercase tracking-wide text-slate-400">{label}</div>
      <div className="text-base font-bold text-white">{value}</div>
    </div>
  );
}

export default function CalculatorTab({ setup, onChange }: CalculatorTabProps) {
  const [offersOpen, setOffersOpen] = useState(false);
  const { copied, copy } = useCopyBadge();
  const frontTeeth = activeFrontTeeth(setup);
  const rearTeeth = setup.rearTeeth;
  const wheelMm = wheelMmFor(setup);
  const wheel = getWheelPreset(setup.wheelId);
  const ratio = gearRatio(frontTeeth, rearTeeth);
  const dev = developmentM(frontTeeth, rearTeeth, wheelMm);
  const speed = speedKmh(frontTeeth, rearTeeth, wheelMm, setup.rpm);
  const isFixie = setup.mode === "fixie";

  const handleCopy = () => {
    const text = formatCalculatorShare(
      { frontTeeth, rearTeeth, wheelMm, wheelLabel: wheel.label, rpm: setup.rpm },
      setup.mode,
      setup.chainringConfig,
    );
    void copy(text, { scope: "calculator", mode: setup.mode });
  };

  return (
    <div className="flex flex-col gap-4">
      <DrivetrainForm value={setup} onChange={onChange} title="Трансмиссия" accent="blue" />

      {isFixie ? (
        <SkidPatchPanel setup={setup} onChange={onChange} />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Ratio" value={ratio.toFixed(2)} />
            <Stat label="Развитие, м" value={dev.toFixed(2)} />
            <Stat label="Скорость, км/ч" value={speed.toFixed(1)} />
          </div>
          <SpeedChartSvg setupA={setup} />
        </>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 rounded-xl bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white"
        >
          📋 Скопировать итог
        </button>
        <button
          type="button"
          onClick={() => {
            hapticTap("light");
            setOffersOpen(true);
          }}
          className="flex-1 rounded-xl border border-[#F97316]/60 bg-[#F97316]/10 px-3 py-2 text-xs font-semibold text-[#F97316]"
        >
          🛒 Найти запчасти в продаже
        </button>
      </div>

      <OffersSheet
        open={offersOpen}
        onClose={() => setOffersOpen(false)}
        setups={[setup]}
      />
      {copied && (
        <div className="pointer-events-none fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-white shadow-lg">
          Скопировано ✓
        </div>
      )}
    </div>
  );
}
