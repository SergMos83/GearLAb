import { useState } from "react";
import type { SetupState } from "../types/setup";
import DrivetrainStageSvg from "../components/DrivetrainStageSvg";
import CadenceSlider from "../components/CadenceSlider";
import DrivetrainForm from "../components/DrivetrainForm";
import SkidPatchPanel from "../components/SkidPatchPanel";
import SpeedChartSvg from "../components/SpeedChartSvg";
import OffersSheet from "../components/OffersSheet";
import { CartIcon, CopyIcon } from "../components/ActionIcons";
import { activeFrontTeeth, wheelMmFor } from "../core/gearTracks";
import { wheelLabelFor } from "../core/wheelPresets";
import { formatCalculatorShare } from "../core/shareFormat";
import { useCopyBadge } from "../utils/useCopyBadge";
import { hapticTap } from "../utils/telegram";

interface CalculatorTabProps {
  setup: SetupState;
  onChange: (next: SetupState) => void;
}

export default function CalculatorTab({ setup, onChange }: CalculatorTabProps) {
  const [offersOpen, setOffersOpen] = useState(false);
  const { copied, copy } = useCopyBadge();
  const frontTeeth = activeFrontTeeth(setup);
  const rearTeeth = setup.rearTeeth;
  const wheelMm = wheelMmFor(setup);
  const isFixie = setup.mode === "fixie";

  const handleCopy = () => {
    const text = formatCalculatorShare({
      mode: setup.mode,
      chainringConfig: isFixie ? "1x" : setup.chainringConfig,
      frontTeeth,
      frontRings: isFixie ? [frontTeeth] : setup.frontRings,
      rearTeeth,
      cogs: isFixie ? [rearTeeth] : setup.cogs,
      wheelMm,
      wheelLabel: wheelLabelFor(setup),
      rpm: setup.rpm,
    });
    void copy(text, { scope: "calculator", mode: setup.mode });
  };

  return (
    <div className="flex flex-col gap-4">
      <DrivetrainStageSvg setup={setup} onChange={onChange} />
      <CadenceSlider
        value={setup.rpm}
        label="Каденс (RPM)"
        onChange={(rpm) => onChange({ ...setup, rpm })}
      />
      <DrivetrainForm
        value={setup}
        onChange={onChange}
        title="Трансмиссия"
        accent="blue"
        showCadence={false}
        showFixieRear={false}
      />

      {isFixie ? (
        <SkidPatchPanel
          setup={setup}
          frontTeeth={frontTeeth}
          rearTeeth={rearTeeth}
          onChange={onChange}
        />
      ) : (
        <SpeedChartSvg setupA={setup} />
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white"
        >
          <CopyIcon />
          Скопировать итог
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
