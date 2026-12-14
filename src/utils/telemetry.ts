const APP_NAME = "gears";
const DEFAULT_API_BASE = "https://bikesizecalculation.onrender.com";
const EVENTS_PATH = "/api/v1/events";
const OPEN_APP_KEY = "gearlab:open_app_sent";
const ANON_UID_KEY = "gearlab:anon_uid";
let openAppSentFallback = false;
type TelegramWebAppLike = {
  initData?: string;
  initDataUnsafe?: { user?: { id?: number } };
};
const getTelegram = (): TelegramWebAppLike | undefined =>
  typeof window === "undefined"
    ? undefined
    : (window as unknown as { Telegram?: { WebApp?: TelegramWebAppLike } }).Telegram?.WebApp;
const getApiBase = (): string =>
  (import.meta.env?.VITE_API_BASE_URL || DEFAULT_API_BASE).replace(/\/+$/, "");
function shouldSend(eventName: string): boolean {
  if (eventName !== "open_app") return true;
  try {
    if (typeof sessionStorage !== "undefined") {
      if (sessionStorage.getItem(OPEN_APP_KEY)) return false;
      sessionStorage.setItem(OPEN_APP_KEY, "1");
      return true;
    }
  } catch {
    // storage unavailable: fall back to in-memory guard
  }
  if (openAppSentFallback) return false;
  openAppSentFallback = true;
  return true;
}
function resolveUserId(tg?: TelegramWebAppLike): string | number {
  const tgId = tg?.initDataUnsafe?.user?.id;
  if (typeof tgId === "number") return tgId;
  try {
    if (typeof localStorage !== "undefined") {
      const existing = localStorage.getItem(ANON_UID_KEY);
      if (existing) return existing;
      const created = `anon-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(ANON_UID_KEY, created);
      return created;
    }
  } catch {
    // storage unavailable: fall back to guest id
  }
  return "guest";
}
export function trackGearEvent(eventName: string, meta: Record<string, unknown> = {}): void {
  if (typeof fetch !== "function" || !shouldSend(eventName)) return;
  const tg = getTelegram();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (tg?.initData) headers["x-telegram-init-data"] = tg.initData;
  const payload = { app_name: APP_NAME, event_name: eventName, user_id: resolveUserId(tg), meta };
  try {
    void fetch(`${getApiBase()}${EVENTS_PATH}`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // fire-and-forget: never throw into UI flow
  }
}
