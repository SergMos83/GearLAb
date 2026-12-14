import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SkidPatchPanel from "../SkidPatchPanel";
import { defaultSetup } from "../../core/setupDefaults";
import type { SetupState } from "../../types/setup";

const fixieSetup = (rearTeeth: number): SetupState => ({
  ...defaultSetup("a"),
  mode: "fixie",
  chainringConfig: "1x",
  frontRings: [48],
  activeFrontIndex: 0,
  cassetteId: "",
  cogs: [rearTeeth],
  rearTeeth,
});

const noop = () => undefined;

const render = (rearTeeth: number) =>
  renderToStaticMarkup(
    <SkidPatchPanel
      setup={fixieSetup(rearTeeth)}
      frontTeeth={48}
      rearTeeth={rearTeeth}
      onChange={noop}
    />,
  ).replace(/<!-- -->/g, "");

describe("SkidPatchPanel reactivity", () => {
  it("recomputes skid patches immediately when rearTeeth changes", () => {
    const rich = render(17);
    const degenerate = render(16);
    expect(rich).toContain("48×17 · 17 патчей");
    expect(rich).toContain('aria-label="Скид-патчи: 17"');
    expect(degenerate).toContain("48×16 · 1 патч");
    expect(degenerate).toContain('aria-label="Скид-патчи: 1"');
  });
});