import type { SetupState } from "../types/setup";
import { buildOfferItems } from "../core/offers";
import { buildOfferLink } from "../utils/offerLinks";
import { trackGearEvent } from "../utils/telemetry";
import { hapticTap } from "../utils/telegram";

interface OffersSheetProps {
  open: boolean;
  onClose: () => void;
  setups: SetupState[];
}

export default function OffersSheet({ open, onClose, setups }: OffersSheetProps) {
  if (!open) return null;
  const items = buildOfferItems(setups);

  return (
    <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true">
      <button aria-label="Закрыть" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        className="relative z-10 w-full rounded-t-2xl border-t border-slate-700 bg-[#0B192C] p-4 shadow-2xl"
        style={{ animation: "slideUp 0.2s ease-out" }}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">🛒 Запчасти в продаже</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-300"
          >
            Закрыть
          </button>
        </div>
        <div className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto">
          {items.length === 0 && (
            <p className="text-xs text-slate-400">Нет подходящих позиций.</p>
          )}
          {items.map((item) => (
            <a
              key={item.id}
              href={buildOfferLink(item.query)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                hapticTap("light");
                trackGearEvent("click_offer", { query: item.query });
              }}
              className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100"
            >
              <span>{item.label}</span>
              <span className="text-xs text-[#F97316]">Найти →</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
