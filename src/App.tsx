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
    () => loadPersisted() ?? { setupA: defaultSetup("a"), setupB: defaultSetup("b") },
  );
  const { setupA, setupB } = state;

  useEffect(() => {
    initTelegramWebApp();
    trackGearEvent("open_app");
  }, []);

  useEffect(() => {
    savePersisted(state);
  }, [state]);

  // Wheel size and cadence are shared across both setups and tabs.
  const updateA = (next: SetupState) =>
    setState((prev) => ({
      setupA: next,
      setupB: { ...prev.setupB, rpm: next.rpm, wheelId: next.wheelId },
    }));

  const updateB = (next: SetupState) =>
    setState((prev) => ({
      setupB: next,
      setupA: { ...prev.setupA, rpm: next.rpm, wheelId: next.wheelId },
    }));

  const loadToCalculator = (setup: SetupState) => {
    setState((prev) => ({
      setupA: setup,
      setupB: { ...prev.setupB, rpm: setup.rpm, wheelId: setup.wheelId },
    }));
    setTab("calc");
  };

  return (
    <div className="min-h-screen bg-[#0B192C] text-slate-100">
      <HeaderBar activeTab={tab} onTabChange={setTab} />
      <main className="mx-auto flex max-w-md flex-col gap-4 p-3 pb-24">
        {tab === "calc" ? (
          <CalculatorTab setup={setupA} onChange={updateA} />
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
