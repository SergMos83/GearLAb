# AI Episodic Changelog
Compressed history of completed features. Read this to understand past architectural decisions.

### [2026-12-14] - Step 1: Scaffold, Telemetry & Drivetrain Core
- Summary: Bootstrapped React 19 + TS + Vite + Tailwind + Vitest project with fire-and-forget telemetry, drivetrain/skid-patch math, and setup advisor.
- Files: package.json, vite.config.ts, tsconfig.json, tailwind.config.js, postcss.config.js, .env.example, public/favicon.svg, index.html, src/main.tsx, src/App.tsx, src/index.css, src/vite-env.d.ts, src/utils/telemetry.ts, src/types/drivetrain.ts, src/core/cassettes.ts, src/core/drivetrainMath.ts, src/core/setupAdvisor.ts, tests.

### [2026-12-14] - Step 2: Skid-Patch Alignment + Full UI, Interactive SVGs, Viral Share & Offers
- Summary: Aligned ambidextrous skid-patch rule to reduced chainring parity, added link-free Russian share formatters, built 2-tab GearLab UI with reusable drivetrain forms, interactive skid-patch wheel/neighbor cogs, multi-track SVG speed chart with scrubber, verdict card, and bottom-sheet offer links wired to Telegram haptics/telemetry.
- Files: src/core/drivetrainMath.ts, src/core/setupDefaults.ts, src/core/shareFormat.ts, src/core/gearTracks.ts, src/core/offers.ts, src/types/setup.ts, src/utils/telegram.ts, src/utils/offerLinks.ts, src/utils/useCopyBadge.ts, src/components/HeaderBar.tsx, src/components/DrivetrainForm.tsx, src/components/FrontRingPicker.tsx, src/components/CassettePicker.tsx, src/components/formTheme.ts, src/components/SkidWheel.tsx, src/components/SkidPatchPanel.tsx, src/components/SpeedChartSvg.tsx, src/components/VerdictCard.tsx, src/components/OffersSheet.tsx, src/tabs/CalculatorTab.tsx, src/tabs/CompareTab.tsx, src/App.tsx, src/index.css, tests (drivetrainMath, shareFormat).

### [2026-12-14] - Step 4: Bugfix & UX Polish (Cross-Chain, Steppers, Dynamic Chart, Localization)
- Summary: Added cross-chain warning badge, mobile tooth steppers with hidden native spinners, fixie→multi cassette restore and Tab 2 fixie removal, dynamic speed chart bound with proportional cog badges, shared cadence + "Сетап А → Сетап Б" verdict grid, and full Russian localization with context-aware rear gear terminology.
- Files: src/core/setupDefaults.ts, src/core/gearTracks.ts, src/core/setupAdvisor.ts, src/core/cassettes.ts, src/core/shareFormat.ts, src/core/offers.ts, src/types/drivetrain.ts, src/index.css, src/components/ToothStepper.tsx, src/components/ActionIcons.tsx, src/components/FrontRingPicker.tsx, src/components/DrivetrainForm.tsx, src/components/ShifterControls.tsx, src/components/SpeedChartSvg.tsx, src/components/VerdictCard.tsx, src/components/DrivetrainStageSvg.tsx, src/components/SkidPatchPanel.tsx, src/components/HeaderBar.tsx, src/tabs/CalculatorTab.tsx, src/tabs/CompareTab.tsx, tests (setupDefaults, gearTracks, shareFormat).

### [2026-12-14] - Step 5: Final UX Overhaul & Polish
- Summary: Removed the shifter card in favor of inline under-gear steppers and wheel selector inside the schematic plus a dedicated cadence slider, cleaned the drivetrain form (sorted preset pills, 1/2/3 labels, no nested borders/duplicate fields), split the speed chart into geometry/track/readout modules with toothed active sprockets, clickable chainring isolation, full-width readout boxes and scroll-to-edit, restored fixie in compare setups with "В калькулятор ↗", and added shared localStorage persistence for setups, wheel size and cadence.
- Files: src/App.tsx, src/utils/storage.ts, src/components/CadenceSlider.tsx, src/components/WheelSelect.tsx, src/components/StageSteppers.tsx, src/components/DrivetrainStageSvg.tsx, src/components/DrivetrainForm.tsx, src/components/FrontRingPicker.tsx, src/components/chartGeometry.ts, src/components/ChartTrack.tsx, src/components/ChartReadout.tsx, src/components/SpeedChartSvg.tsx, src/tabs/CalculatorTab.tsx, src/tabs/CompareTab.tsx, src/core/gearTracks.ts, src/core/__tests__/gearTracks.test.ts (deleted src/components/ShifterControls.tsx).

### [2026-12-14] - Step 6: Unified Rim Diameter & Tire Width Picker
- Summary: Replaced fixed wheel presets with ETRTO rim diameters (16"–32"), dynamic circumference math, a shared mm/inches tire width picker with steppers and context presets across both tabs, and backward-compatible persistence.
- Files: src/core/wheelPresets.ts, src/components/WheelTirePicker.tsx, src/types/drivetrain.ts, src/types/setup.ts, src/core/gearTracks.ts, src/core/setupDefaults.ts, src/utils/storage.ts, src/App.tsx, src/components/DrivetrainForm.tsx, src/components/DrivetrainStageSvg.tsx, src/components/CadenceSlider.tsx, src/tabs/CalculatorTab.tsx, src/tabs/CompareTab.tsx, src/core/__tests__/wheelPresets.test.ts, src/core/__tests__/drivetrainMath.test.ts (deleted src/components/WheelSelect.tsx).

### [2026-12-14] - Step 6b: Fixie Skid-Patch Initial Render & Reactivity Fix
- Summary: Made `applyFixieMode` pick a non-degenerate default cog (17T even / 16T odd) on mode switch while preserving manual fixie steps, and refactored `SkidPatchPanel`/`SkidWheel` to recompute skid patches directly from `frontTeeth`/`rearTeeth` props on every render with new unit tests.
- Files: src/core/setupDefaults.ts, src/types/drivetrain.ts, src/components/SkidPatchPanel.tsx, src/components/SkidWheel.tsx, src/tabs/CalculatorTab.tsx, src/core/__tests__/setupDefaults.test.ts, src/components/__tests__/SkidPatchPanel.test.tsx.

### [2026-12-14] - Step 7: Per-Setup Wheel/Tire in Compare, Clean Unit Toggle & Instant Skid-Patches
- Summary: Gave Tab 2 independent wheel/tire pickers inside both Setup A/B cards plus a dedicated persisted `calcSetup` for Tab 1 (cadence still shared), moved the `мм | дюймы` toggle into the tire-width label header, and verified the non-degenerate fixie defaults and synchronous skid-patch rendering with new tests.
- Files: src/App.tsx, src/utils/storage.ts, src/tabs/CompareTab.tsx, src/components/WheelTirePicker.tsx, src/core/__tests__/setupAdvisor.test.ts, src/core/__tests__/setupDefaults.test.ts, src/utils/__tests__/storage.test.ts.

### [2026-12-14] - Step 8: Visual Alignment Polish (WheelTirePicker & SpeedChartSvg)
- Summary: Aligned the rim select and tire stepper boxes to identical header height (`h-7`) and control height (`h-11`), added compact `rimOptionLabel` (`16" (305 мм)`) for the rim dropdown, auto-switched the tire unit pill to inches/mm when a matching quick preset is tapped, and moved the chart scrubber cursor line beneath tracks/dots/sprocket badges with `strokeOpacity={0.65}`.
- Files: src/core/wheelPresets.ts, src/components/WheelTirePicker.tsx, src/components/SpeedChartSvg.tsx, src/core/__tests__/wheelPresets.test.ts.

### [2026-12-15] - Step 9: Effective Gears & Viral Share Summary Upgrade
- Summary: Added cross-chain-aware effective gear counting with 3.5% ratio dedup and climbing difficulty labels, then rebuilt both link-free Telegram share templates with full drivetrain composition, gear/speed/range summaries, and setup-context wiring from both tabs.
- Files: src/core/effectiveGears.ts, src/core/shareFormat.ts, src/tabs/CalculatorTab.tsx, src/tabs/CompareTab.tsx, src/core/__tests__/shareFormat.test.ts.
