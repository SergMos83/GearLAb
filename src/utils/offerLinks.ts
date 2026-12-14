const DEFAULT_API_BASE = "https://bikesizecalculation.onrender.com";

export function getApiBaseUrl(): string {
  const envBase = import.meta.env?.VITE_API_BASE_URL?.trim();
  const base = envBase && envBase.length > 0 ? envBase : DEFAULT_API_BASE;
  return base.replace(/\/+$/, "");
}

export function buildOfferLink(query: string): string {
  return `${getApiBaseUrl()}/api/v1/go?q=${encodeURIComponent(query)}&app=gears`;
}
