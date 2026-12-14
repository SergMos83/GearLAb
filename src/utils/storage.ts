import type { SetupState } from "../types/setup";
import { WHEEL_PRESETS } from "../types/drivetrain";

const STORAGE_KEY = "gearlab:state:v1";

export interface PersistedState {
  setupA: SetupState;
  setupB: SetupState;
}

function isSetup(value: unknown): value is SetupState {
  if (!value || typeof value !== "object") return false;
  const s = value as Partial<SetupState>;
  return (
    (s.mode === "multi" || s.mode === "fixie") &&
    (s.chainringConfig === "1x" || s.chainringConfig === "2x" || s.chainringConfig === "3x") &&
    Array.isArray(s.frontRings) &&
    s.frontRings.length > 0 &&
    s.frontRings.every((n) => typeof n === "number") &&
    typeof s.activeFrontIndex === "number" &&
    Array.isArray(s.cogs) &&
    s.cogs.every((n) => typeof n === "number") &&
    (s.mode === "fixie" || s.cogs.length > 0) &&
    typeof s.rearTeeth === "number" &&
    typeof s.rpm === "number" &&
    typeof s.cassetteId === "string" &&
    WHEEL_PRESETS.some((wheel) => wheel.id === s.wheelId)
  );
}

export function loadPersisted(): PersistedState | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!isSetup(parsed.setupA) || !isSetup(parsed.setupB)) return null;
    // Wheel size and cadence are shared across both setups.
    return {
      setupA: parsed.setupA,
      setupB: {
        ...parsed.setupB,
        rpm: parsed.setupA.rpm,
        wheelId: parsed.setupA.wheelId,
      },
    };
  } catch {
    return null;
  }
}

export function savePersisted(state: PersistedState): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy-mode errors.
  }
}
