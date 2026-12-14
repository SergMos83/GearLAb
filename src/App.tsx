import { useEffect, useState } from "react";
import HeaderBar, { type TabId } from "./components/HeaderBar";
import CalculatorTab from "./tabs/CalculatorTab";
import CompareTab from "./tabs/CompareTab";
import { defaultSetup } from "./core/setupDefaults";
import type { SetupState } from "./types/setup";
import { loadPersisted, savePersisted, type PersistedState } from "./utils/storage";
import { trackGearEvent } from "./utils/telemetry";
import { initTelegramWebApp } from "./utils/telegram";

export default function App() {
  const [tab, setTab] = useState<TabId>("calc");
  const [state, setState] = useState<PersistedState>(
    () =>
      loadPersisted() ?? {
        calcSetup: defaultSetup("a"),
        setupA: defaultSetup("a"),
        setupB: defaultSetup("b"),
      },
  );
  const { calcSetup, setupA, setupB } = state;

  useEffect(() => {
    initTelegramWebApp();
    trackGearEvent("open_app");
  }, []);

  useEffect(() => {
    savePersisted(state);
  }, [state]);

  // Cadence stays shared across tabs/setups; wheel & tire are independent.
  const updateCalc = (next: SetupState) =>
    setState((prev) => ({
      calcSetup: next,
      setupA: { ...prev.setupA, rpm: next.rpm },
      setupB: { ...prev.setupB, rpm: next.rpm },
    }));

  const updateA = (next: SetupState) =>
    setState((prev) => ({
      calcSetup: { ...prev.calcSetup, rpm: next.rpm },
      setupA: next,
      setupB: { ...prev.setupB, rpm: next.rpm },
    }));

  const updateB = (next: SetupState) =>
    setState((prev) => ({
      calcSetup: { ...prev.calcSetup, rpm: next.rpm },
      setupA: { ...prev.setupA, rpm: next.rpm },
      setupB: next,
    }));

  const loadToCalculator = (setup: SetupState) => {
    setState((prev) => ({
      calcSetup: setup,
      setupA: { ...prev.setupA, rpm: setup.rpm },
      setupB: { ...prev.setupB, rpm: setup.rpm },
    }));
    setTab("calc");
  };

  return (
    <div className="min-h-screen bg-[#0B192C] text-slate-100">
      <HeaderBar activeTab={tab} onTabChange={setTab} />
      <main className="mx-auto flex max-w-md flex-col gap-4 p-3 pb-24">
        {tab === "calc" ? (
          <CalculatorTab setup={calcSetup} onChange={updateCalc} />
        ) : (
          <CompareTab
            setupA={setupA}
            setupB={setupB}
            onChangeA={updateA}
            onChangeB={updateB}
            onLoadToCalculator={loadToCalculator}
          />
        )}
      </main>
    </div>
  );
}
