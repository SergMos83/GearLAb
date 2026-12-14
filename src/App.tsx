import { useEffect, useState } from "react";
import HeaderBar, { type TabId } from "./components/HeaderBar";
import CalculatorTab from "./tabs/CalculatorTab";
import CompareTab from "./tabs/CompareTab";
import { defaultSetup } from "./core/setupDefaults";
import type { SetupState } from "./types/setup";
import { trackGearEvent } from "./utils/telemetry";
import { initTelegramWebApp } from "./utils/telegram";

export default function App() {
  const [tab, setTab] = useState<TabId>("calc");
  const [setupA, setSetupA] = useState<SetupState>(() => defaultSetup("a"));
  const [setupB, setSetupB] = useState<SetupState>(() => defaultSetup("b"));

  useEffect(() => {
    initTelegramWebApp();
    trackGearEvent("open_app");
  }, []);

  return (
    <div className="min-h-screen bg-[#0B192C] text-slate-100">
      <HeaderBar activeTab={tab} onTabChange={setTab} />
      <main className="mx-auto flex max-w-md flex-col gap-4 p-3 pb-24">
        {tab === "calc" ? (
          <CalculatorTab setup={setupA} onChange={setSetupA} />
        ) : (
          <CompareTab
            setupA={setupA}
            setupB={setupB}
            onChangeA={setSetupA}
            onChangeB={setSetupB}
          />
        )}
      </main>
    </div>
  );
}
