import type { SetupState } from "../types/setup";
import { getCassettePreset } from "./cassettes";

export interface OfferItem {
  id: string;
  label: string;
  query: string;
}

export function buildOfferItems(setups: SetupState[]): OfferItem[] {
  const seen = new Set<string>();
  const items: OfferItem[] = [];
  const push = (id: string, label: string, query: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    items.push({ id, label, query });
  };

  for (const setup of setups) {
    if (setup.mode === "fixie") {
      const front = setup.frontRings[setup.activeFrontIndex] ?? setup.frontRings[0] ?? 48;
      push(`ring-${front}`, `Звезда ${front}T`, `${front}T chainring`);
      push(
        `cog-${setup.rearTeeth}`,
        `Фикс-ког ${setup.rearTeeth}T`,
        `${setup.rearTeeth}T fixed cog`,
      );
      continue;
    }
    const preset = getCassettePreset(setup.cassetteId);
    if (preset) {
      const min = Math.min(...preset.cogs);
      const max = Math.max(...preset.cogs);
      push(
        `cassette-${preset.id}`,
        `Кассета ${preset.speeds}-ск ${min}-${max}T`,
        `${preset.speeds} speed cassette ${min}-${max}T`,
      );
    } else {
      push(`cog-${setup.rearTeeth}`, `Задняя звезда ${setup.rearTeeth}T`, `${setup.rearTeeth}T cog`);
    }
    for (const ring of setup.frontRings) {
      push(`ring-${ring}`, `Звезда ${ring}T`, `${ring}T chainring`);
    }
  }
  return items;
}
