export type TabId = "calc" | "compare";

interface HeaderBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string }[] = [
  { id: "calc", label: "⚙️ Калькулятор" },
  { id: "compare", label: "⚖️ Сравнение А / Б" },
];

export default function HeaderBar({ activeTab, onTabChange }: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0B192C]/95 backdrop-blur">
      <div className="mx-auto flex max-w-md flex-col gap-2 p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-base font-bold text-white">
              ⚙
            </span>
            <div>
              <div className="text-base font-extrabold leading-none tracking-tight">
                <span className="text-[#2563EB]">Velo</span>
                <span className="text-[#F97316]">Garage</span>
              </div>
              <div className="text-[10px] uppercase tracking-widest text-slate-400">
                GearLab
              </div>
            </div>
          </div>
          <span className="rounded-full bg-[#FF6B00]/15 px-2 py-0.5 text-[10px] font-semibold text-[#F97316]">
            BikeApp
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-900 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
