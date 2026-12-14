import type { SetupState } from "../types/setup";
import type { RimId } from "../types/drivetrain";
import { clampTireWidthMm, RIM_PRESETS } from "../core/wheelPresets";

const STORAGE_KEY = "gearlab:state:v1";

export interface PersistedState {
  calcSetup: SetupState;
  setupA: SetupState;
  setupB: SetupState;
}

const RIM_IDS = new Set<string>(RIM_PRESETS.map((rim) => rim.id));

// Backward-compatible mapping of legacy wheel presets to rim + tire width (mm).
const LEGACY_WHEELS: Record<string, { rimId: RimId; tireWidthMm: number }> = {
  "700x25c": { rimId: "28", tireWidthMm: 25 },
  "700x28c": { rimId: "28", tireWidthMm: 28 },
  "700x40c": { rimId: "28", tireWidthMm: 40 },
  '29x2.25"': { rimId: "28", tireWidthMm: 57.15 },
  '27.5x2.2"': { rimId: "27.5", tireWidthMm: 55.88 },
  '20x1.75"': { rimId: "20", tireWidthMm: 44.45 },
};

type LegacySetup = Partial<SetupState> & { wheelId?: string };

function normalizeWheel(
  s: LegacySetup,
): { rimId: RimId; tireWidthMm: number } | null {
  if (
    typeof s.rimId === "string" &&
    RIM_IDS.has(s.rimId) &&
    typeof s.tireWidthMm === "number" &&
    Number.isFinite(s.tireWidthMm)
  ) {
    return { rimId: s.rimId as RimId, tireWidthMm: s.tireWidthMm };
  }
  if (typeof s.wheelId === "string" && s.wheelId in LEGACY_WHEELS) {
    return LEGACY_WHEELS[s.wheelId];
  }
  return null;
}

function normalizeSetup(value: unknown): SetupState | null {
  if (!value || typeof value !== "object") return null;
  const s = value as LegacySetup;
  const baseValid =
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
    typeof s.cassetteId === "string";
  if (!baseValid) return null;
  const wheel = normalizeWheel(s);
  if (!wheel) return null;
  const base = s as SetupState;
  return {
    mode: base.mode,
    chainringConfig: base.chainringConfig,
    frontRings: base.frontRings,
    activeFrontIndex: base.activeFrontIndex,
    cassetteId: base.cassetteId,
    cogs: base.cogs,
    rearTeeth: base.rearTeeth,
    rimId: wheel.rimId,
    tireWidthMm: clampTireWidthMm(wheel.tireWidthMm),
    rpm: base.rpm,
  };
}

const cloneSetup = (setup: SetupState): SetupState => ({
  ...setup,
  frontRings: [...setup.frontRings],
  cogs: [...setup.cogs],
});

export function loadPersisted(): PersistedState | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const setupA = normalizeSetup(parsed.setupA);
    const setupB = normalizeSetup(parsed.setupB);
    if (!setupA || !setupB) return null;
    // Legacy states had one shared calculator setup identical to setupA.
    const calcSetup = normalizeSetup(parsed.calcSetup) ?? cloneSetup(setupA);
    const rpm = calcSetup.rpm;
    // Cadence stays shared; wheel & tire settings remain per setup.
    return {
      calcSetup,
      setupA: { ...setupA, rpm },
      setupB: { ...setupB, rpm },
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
