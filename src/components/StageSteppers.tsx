import type { SetupState } from "../types/setup";
import { activeFrontTeeth } from "../core/gearTracks";
import { withRearTeeth } from "../core/setupDefaults";
import { trackGearEvent } from "../utils/telemetry";
import { hapticSelect } from "../utils/telegram";

const FIXIE_MIN = 9;
const FIXIE_MAX = 30;

interface StageSteppersProps {
  setup: SetupState;
  onChange: (next: SetupState) => void;
}

const BTN =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-base font-bold leading-none text-slate-100 disabled:opacity-30";

interface StepperRowProps {
  caption: string;
  value: string;
  sub: string;
  minusAria: string;
  plusAria: string;
  minusDisabled: boolean;
  plusDisabled: boolean;
  onMinus: () => void;
  onPlus: () => void;
}

function StepperRow(props: StepperRowProps) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-[10px] uppercase tracking-wide text-slate-400">{props.caption}</div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label={props.minusAria}
          disabled={props.minusDisabled}
          onClick={props.onMinus}
          className={BTN}
        >
          −
        </button>
        <div className="min-w-[2.75rem] text-center">
          <div className="text-base font-bold leading-none text-white">{props.value}</div>
          <div className="mt-0.5 text-[9px] leading-none text-slate-400">{props.sub}</div>
        </div>
        <button
          type="button"
          aria-label={props.plusAria}
          disabled={props.plusDisabled}
          onClick={props.onPlus}
          className={BTN}
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function StageSteppers({ setup, onChange }: StageSteppersProps) {
  const isFixie = setup.mode === "fixie";
  const cogsDesc = [...setup.cogs].sort((a, b) => b - a);
  const cogIdx = cogsDesc.indexOf(setup.rearTeeth);
  const ringList = setup.frontRings
    .map((teeth, index) => ({ teeth, index }))
    .sort((a, b) => a.teeth - b.teeth);
  const activeFront = activeFrontTeeth(setup);
  const ringRank = ringList.findIndex((ring) => ring.teeth === activeFront);
  const frontShiftable =
    !isFixie && setup.chainringConfig !== "1x" && ringList.length > 1 && ringRank >= 0;

  const setRear = (teeth: number) => {
    if (teeth === setup.rearTeeth) return;
    hapticSelect();
    onChange(withRearTeeth(setup, teeth));
    trackGearEvent("shift_gear", { shifter: "rear", rearTeeth: teeth, mode: setup.mode });
  };

  const shiftFront = (delta: -1 | 1) => {
    const target = ringList[ringRank + delta];
    if (!target) return;
    hapticSelect();
    onChange({ ...setup, activeFrontIndex: target.index });
    trackGearEvent("shift_gear", {
      shifter: "front",
      frontTeeth: target.teeth,
      chainringConfig: setup.chainringConfig,
    });
  };

  // Fixie: step raw rear cog teeth (-1T / +1T). Multispeed: 1 = largest/easiest cog.
  const teeth = setup.rearTeeth;
  const gearNo = cogIdx >= 0 ? cogIdx + 1 : 1;
  const rearMinus = () => {
    if (isFixie) setRear(Math.max(FIXIE_MIN, teeth - 1));
    else if (cogIdx > 0) setRear(cogsDesc[cogIdx - 1]);
  };
  const rearPlus = () => {
    if (isFixie) setRear(Math.min(FIXIE_MAX, teeth + 1));
    else if (cogIdx >= 0 && cogIdx < cogsDesc.length - 1) setRear(cogsDesc[cogIdx + 1]);
  };

  return (
    <div className="mt-1 grid grid-cols-2 gap-2">
      <StepperRow
        caption={isFixie ? "Задний ког" : "Задняя звезда"}
        value={isFixie ? `${teeth}T` : `${gearNo}`}
        sub={isFixie ? "шаг 1T" : `${teeth}T`}
        minusAria={isFixie ? "Задний ког −1T" : "Задняя звезда: легче"}
        plusAria={isFixie ? "Задний ког +1T" : "Задняя звезда: тяжелее"}
        minusDisabled={isFixie ? teeth <= FIXIE_MIN : cogIdx <= 0}
        plusDisabled={isFixie ? teeth >= FIXIE_MAX : cogIdx < 0 || cogIdx >= cogsDesc.length - 1}
        onMinus={rearMinus}
        onPlus={rearPlus}
      />
      {frontShiftable ? (
        <StepperRow
          caption="Система"
          value={`${ringRank + 1}`}
          sub={`${ringList[ringRank]?.teeth ?? activeFront}T`}
          minusAria="Система: меньшая звезда"
          plusAria="Система: большая звезда"
          minusDisabled={ringRank <= 0}
          plusDisabled={ringRank >= ringList.length - 1}
          onMinus={() => shiftFront(-1)}
          onPlus={() => shiftFront(1)}
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-1">
          <div className="text-[10px] uppercase tracking-wide text-slate-400">Система</div>
          <div className="text-sm font-semibold text-slate-300">{activeFront}T</div>
        </div>
      )}
    </div>
  );
}
