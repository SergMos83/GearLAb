import { useEffect, useState } from "react";
import type { SetupState } from "../types/setup";
import DrivetrainForm from "../components/DrivetrainForm";
import SpeedChartSvg from "../components/SpeedChartSvg";
import VerdictCard from "../components/VerdictCard";
import OffersSheet from "../components/OffersSheet";
import { CartIcon, CopyIcon } from "../components/ActionIcons";
import { activeFrontTeeth, setupStats, wheelMmFor } from "../core/gearTracks";
import { buildComparisonVerdict, type SetupInput } from "../core/setupAdvisor";
import {
  applyChainringConfig,
  getWheelPreset,
  MAX_RPM,
  MIN_RPM,
} from "../core/setupDefaults";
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

  // Fixie stays on Tab 1; normalize shared state and keep a single cadence.
  useEffect(() => {
    if (setupA.mode === "fixie") onChangeA(applyChainringConfig(setupA, "1x"));
    if (setupB.mode === "fixie") onChangeB(applyChainringConfig(setupB, "1x"));
    if (setupB.mode !== "fixie" && setupB.rpm !== setupA.rpm) {
      onChangeB({ ...setupB, rpm: setupA.rpm });
    }
  }, [setupA, setupB, onChangeA, onChangeB]);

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
    wheelMmFor(setupB),
  );
  const statsA = setupStats(setupA);
  const statsB = setupStats(setupB);

  const setSharedRpm = (rpm: number) => {
    if (setupA.rpm !== rpm) handleChangeA({ ...setupA, rpm });
    if (setupB.rpm !== rpm) handleChangeB({ ...setupB, rpm });
  };

  const handleCopy = () => {
    void copy(formatCompareShare(toShare(setupA), toShare(setupB)), {
      scope: "compare",
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <DrivetrainForm
        value={setupA}
        onChange={handleChangeA}
        title="Сетап А"
        accent="blue"
        allowFixie={false}
        showCadence={false}
      />
      <DrivetrainForm
        value={setupB}
        onChange={handleChangeB}
        title="Сетап Б"
        accent="orange"
        allowFixie={false}
        showCadence={false}
      />
      <label className="block rounded-xl border border-slate-700 bg-slate-900/70 p-3 text-[11px] text-slate-400">
        Общий каденс: <span className="font-semibold text-slate-100">{setupA.rpm} RPM</span>
        <input
          type="range"
          min={MIN_RPM}
          max={MAX_RPM}
          step={1}
          value={setupA.rpm}
          aria-label="Общий каденс"
          onChange={(e) => setSharedRpm(Number(e.target.value))}
          className="mt-1 w-full accent-[#F97316]"
        />
      </label>
      <VerdictCard verdict={verdict} statsA={statsA} statsB={statsB} />
      <SpeedChartSvg setupA={setupA} setupB={setupB} />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white"
        >
          <CopyIcon />
          Скопировать сравнение
        </button>
        <button
          type="button"
          onClick={() => {
            hapticTap("light");
            setOffersOpen(true);
          }}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#F97316]/60 bg-[#F97316]/10 px-3 py-2 text-xs font-semibold text-[#F97316]"
        >
          <CartIcon />
          Найти запчасти в продаже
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
