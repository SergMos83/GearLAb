import { useState } from "react";
import type { SetupState } from "../types/setup";
import DrivetrainForm from "../components/DrivetrainForm";
import SpeedChartSvg from "../components/SpeedChartSvg";
import VerdictCard from "../components/VerdictCard";
import OffersSheet from "../components/OffersSheet";
import { activeFrontTeeth, wheelMmFor } from "../core/gearTracks";
import { buildComparisonVerdict, type SetupInput } from "../core/setupAdvisor";
import { getWheelPreset } from "../core/setupDefaults";
import { formatCompareShare } from "../core/shareFormat";
import { useCopyBadge } from "../utils/useCopyBadge";
import { trackGearEvent } from "../utils/telemetry";
import { hapticTap } from "../utils/telegram";

interface CompareTabProps {
  setupA: SetupState;
  setupB: SetupState;
  onChangeA: (next: SetupState) => void;
  onChangeB: (next: SetupState) => void;
}

const toInput = (setup: SetupState): SetupInput => ({
  frontTeeth: activeFrontTeeth(setup),
  rearTeeth: setup.rearTeeth,
  chainringConfig: setup.mode === "fixie" ? "1x" : setup.chainringConfig,
});

const toShare = (setup: SetupState) => ({
  frontTeeth: activeFrontTeeth(setup),
  rearTeeth: setup.rearTeeth,
  wheelMm: wheelMmFor(setup),
  wheelLabel: getWheelPreset(setup.wheelId).label,
  rpm: setup.rpm,
});

export default function CompareTab({
  setupA,
  setupB,
  onChangeA,
  onChangeB,
}: CompareTabProps) {
  const [offersOpen, setOffersOpen] = useState(false);
  const { copied, copy } = useCopyBadge();

  const handleChangeA = (next: SetupState) => {
    onChangeA(next);
    trackGearEvent("compare_setups", {
      side: "A",
      frontTeeth: activeFrontTeeth(next),
      rearTeeth: next.rearTeeth,
    });
  };

  const handleChangeB = (next: SetupState) => {
    onChangeB(next);
    trackGearEvent("compare_setups", {
      side: "B",
      frontTeeth: activeFrontTeeth(next),
      rearTeeth: next.rearTeeth,
    });
  };

  const verdict = buildComparisonVerdict(
    toInput(setupA),
    toInput(setupB),
    wheelMmFor(setupA),
    setupA.rpm,
  );

  const handleCopy = () => {
    void copy(formatCompareShare(toShare(setupA), toShare(setupB)), {
      scope: "compare",
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <DrivetrainForm value={setupA} onChange={handleChangeA} title="Setup A" accent="blue" />
      <DrivetrainForm value={setupB} onChange={handleChangeB} title="Setup Б" accent="orange" />
      <VerdictCard verdict={verdict} />
      <SpeedChartSvg setupA={setupA} setupB={setupB} />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 rounded-xl bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white"
        >
          📋 Скопировать сравнение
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
        setups={[setupA, setupB]}
      />
      {copied && (
        <div className="pointer-events-none fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-white shadow-lg">
          Скопировано ✓
        </div>
      )}
    </div>
  );
}
