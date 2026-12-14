import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultSetup } from "../../core/setupDefaults";
import { loadPersisted, savePersisted, type PersistedState } from "../storage";

class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string) {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.store.set(key, value);
  }
  removeItem(key: string) {
    this.store.delete(key);
  }
  clear() {
    this.store.clear();
  }
}

const makeState = (): PersistedState => {
  const calc = defaultSetup("a");
  const a = defaultSetup("a");
  const b = defaultSetup("b");
  return {
    calcSetup: { ...calc, rimId: "28", tireWidthMm: 25 },
    setupA: { ...a, rimId: "28", tireWidthMm: 40, rpm: calc.rpm },
    setupB: { ...b, rimId: "20", tireWidthMm: 44.45, rpm: calc.rpm },
  };
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("storage per-setup wheel persistence", () => {
  it("persists independent rim and tire width per setup", () => {
    vi.stubGlobal("localStorage", new MemoryStorage());
    const input = makeState();
    savePersisted(input);
    const loaded = loadPersisted();
    expect(loaded).not.toBeNull();
    expect(loaded?.calcSetup.rimId).toBe("28");
    expect(loaded?.calcSetup.tireWidthMm).toBe(25);
    expect(loaded?.setupA.rimId).toBe("28");
    expect(loaded?.setupA.tireWidthMm).toBe(40);
    expect(loaded?.setupB.rimId).toBe("20");
    expect(loaded?.setupB.tireWidthMm).toBeCloseTo(44.45, 5);
  });
});
