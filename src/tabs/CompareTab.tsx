import { useEffect, useRef, useState } from "react";
import type { SetupState } from "../types/setup";
import DrivetrainForm from "../components/DrivetrainForm";
import CadenceSlider from "../components/CadenceSlider";
import SpeedChartSvg from "../components/SpeedChartSvg";
import VerdictCard from "../components/VerdictCard";
import OffersSheet from "../components/OffersSheet";
import { CartIcon, CopyIcon } from "../components/ActionIcons";
import { activeFrontTeeth, setupStats, wheelMmFor } from "../core/gearTracks";
import { buildComparisonVerdict, type SetupInput } from "../core/setupAdvisor";
import { wheelLabelFor } from "../core/wheelPresets";
import { formatCompareShare } from "../core/shareFormat";
import WheelTirePicker from "../components/WheelTirePicker";
import { useCopyBadge } from "../utils/useCopyBadge";
import { trackGearEvent } from "../utils/telemetry";
import { hapticTap } from "../utils/telegram";

interface CompareTabProps {
  setupA: SetupState;
  setupB: SetupState;
  onChangeA: (next: SetupState) => void;
  onChangeB: (next: SetupState) => void;
  onLoadToCalculator: (setup: SetupState) => void;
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
  wheelLabel: wheelLabelFor(setup),
  rpm: setup.rpm,
});

export default function CompareTab({
  setupA,
  setupB,
  onChangeA,
  onChangeB,
  onLoadToCalculator,
}: CompareTabProps) {
  const [offersOpen, setOffersOpen] = useState(false);
  const [flash, setFlash] = useState<"A" | "B" | null>(null);
  const { copied, copy } = useCopyBadge();
  const aRef = useRef<HTMLDivElement>(null);
  const bRef = useRef<HTMLDivElement>(null);
  const flashTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    },
    [],
  );

  const focusSetup = (side: "A" | "B") => {
    const el = side === "A" ? aRef.current : bRef.current;
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    setFlash(side);
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 1400);
  };

  const sendToCalculator = (setup: SetupState) => {
    hapticTap("light");
    onLoadToCalculator(setup);
  };

  const cardClass = (side: "A" | "B") =>
    `scroll-mt-36 rounded-xl transition-shadow duration-300 ${
      flash === side
        ? side === "A"
          ? "ring-2 ring-[#3B82F6]"
          : "ring-2 ring-[#F97316]"
        : ""
    }`;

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

  const setSharedWheel = (next: SetupState) => {
    const patch = { rimId: next.rimId, tireWidthMm: next.tireWidthMm };
    if (setupA.rimId !== next.rimId || setupA.tireWidthMm !== next.tireWidthMm) {
      handleChangeA({ ...setupA, ...patch });
    }
    if (setupB.rimId !== next.rimId || setupB.tireWidthMm !== next.tireWidthMm) {
      handleChangeB({ ...setupB, ...patch });
    }
  };

  const handleCopy = () => {
    void copy(formatCompareShare(toShare(setupA), toShare(setupB)), {
      scope: "compare",
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div ref={aRef} className={cardClass("A")}>
        <DrivetrainForm
          value={setupA}
          onChange={handleChangeA}
          title="Сетап А"
          accent="blue"
          showCadence={false}
          showWheel={false}
          onSendToCalculator={() => sendToCalculator(setupA)}
        />
      </div>
      <div ref={bRef} className={cardClass("B")}>
        <DrivetrainForm
          value={setupB}
          onChange={handleChangeB}
          title="Сетап Б"
          accent="orange"
          showCadence={false}
          showWheel={false}
          onSendToCalculator={() => sendToCalculator(setupB)}
        />
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-slate-700 bg-slate-900/70 p-3">
        <WheelTirePicker value={setupA} onChange={setSharedWheel} />
        <CadenceSlider
          value={setupA.rpm}
          onChange={setSharedRpm}
          label="Общий каденс"
          framed={false}
        />
      </div>
      <VerdictCard verdict={verdict} statsA={statsA} statsB={statsB} />
      <SpeedChartSvg setupA={setupA} setupB={setupB} onSelectSetup={focusSetup} />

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
