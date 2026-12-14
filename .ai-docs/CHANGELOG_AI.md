# AI Episodic Changelog
Compressed history of completed features. Read this to understand past architectural decisions.

### [2026-12-14] - Step 1: Scaffold, Telemetry & Drivetrain Core
- Summary: Bootstrapped React 19 + TS + Vite + Tailwind + Vitest project with fire-and-forget telemetry, drivetrain/skid-patch math, and setup advisor.
- Files: package.json, vite.config.ts, tsconfig.json, tailwind.config.js, postcss.config.js, .env.example, public/favicon.svg, index.html, src/main.tsx, src/App.tsx, src/index.css, src/vite-env.d.ts, src/utils/telemetry.ts, src/types/drivetrain.ts, src/core/cassettes.ts, src/core/drivetrainMath.ts, src/core/setupAdvisor.ts, tests.

### [2026-12-14] - Step 2: Skid-Patch Alignment + Full UI, Interactive SVGs, Viral Share & Offers
- Summary: Aligned ambidextrous skid-patch rule to reduced chainring parity, added link-free Russian share formatters, built 2-tab GearLab UI with reusable drivetrain forms, interactive skid-patch wheel/neighbor cogs, multi-track SVG speed chart with scrubber, verdict card, and bottom-sheet offer links wired to Telegram haptics/telemetry.
- Files: src/core/drivetrainMath.ts, src/core/setupDefaults.ts, src/core/shareFormat.ts, src/core/gearTracks.ts, src/core/offers.ts, src/types/setup.ts, src/utils/telegram.ts, src/utils/offerLinks.ts, src/utils/useCopyBadge.ts, src/components/HeaderBar.tsx, src/components/DrivetrainForm.tsx, src/components/FrontRingPicker.tsx, src/components/CassettePicker.tsx, src/components/formTheme.ts, src/components/SkidWheel.tsx, src/components/SkidPatchPanel.tsx, src/components/SpeedChartSvg.tsx, src/components/VerdictCard.tsx, src/components/OffersSheet.tsx, src/tabs/CalculatorTab.tsx, src/tabs/CompareTab.tsx, src/App.tsx, src/index.css, tests (drivetrainMath, shareFormat).
