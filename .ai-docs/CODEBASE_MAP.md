# Codebase Map (Auto-generated)

Use this map to locate symbols before reading files.

- `postcss.config.js` (6 LOC): no top-level symbols
- `tailwind.config.js` (13 LOC): no top-level symbols
- `vite.config.ts` (10 LOC): no top-level symbols
- `src/App.tsx` (37 LOC): no top-level symbols
- `src/main.tsx` (13 LOC): no top-level symbols
- `src/vite-env.d.ts` (9 LOC): ImportMetaEnv (L3), ImportMeta (L7)
- `src/components/CassettePicker.tsx` (69 LOC): CassettePickerProps (L9)
- `src/components/DrivetrainForm.tsx` (134 LOC): ModeKey (L16), DrivetrainFormProps (L25), selectMode (L37), changeRear (L48)
- `src/components/FrontRingPicker.tsx` (74 LOC): FrontRingPickerProps (L7), selectPreset (L18)
- `src/components/HeaderBar.tsx` (55 LOC): TabId (L1), HeaderBarProps (L3)
- `src/components/OffersSheet.tsx` (58 LOC): OffersSheetProps (L7)
- `src/components/SkidPatchPanel.tsx` (132 LOC): LegMode (L10), SkidPatchPanelProps (L12), StatBox (L22), applyCog (L44)
- `src/components/SkidWheel.tsx` (52 LOC): SkidWheelProps (L1), angle (L14)
- `src/components/SpeedChartSvg.tsx` (173 LOC): GearPoint (L9), GearTrack (L10), xFor (L25), ChartRow (L28), SpeedChartSvgProps (L34), ClosestReadout (L39), isClosest (L78)
- `src/components/VerdictCard.tsx` (42 LOC): VerdictCardProps (L3)
- `src/components/formTheme.ts` (9 LOC): FormAccent (L1)
- `src/core/cassettes.ts` (125 LOC): getCassettePreset (L118), cassetteRangeTeeth (L122)
- `src/core/drivetrainMath.ts` (75 LOC): gcd (L4), assertTeeth (L15), circumferenceM (L22), gearRatio (L28), developmentM (L35), speedKmh (L44), totalRangePct (L54), calcSkidPatches (L61)
- `src/core/gearTracks.ts` (69 LOC): GearPoint (L8), GearTrack (L14), wheelMmFor (L19), activeFrontTeeth (L23), buildSetupTracks (L27), clampSpeed (L46), findClosestGear (L50)
- `src/core/offers.ts` (47 LOC): OfferItem (L4), buildOfferItems (L10), push (L13)
- `src/core/setupAdvisor.ts` (98 LOC): SetupInput (L4), CogPreview (L10), NeighborCogs (L19), buildPreview (L27), getNeighborCogs (L45), ComparisonVerdict (L63), buildComparisonVerdict (L73), climbingEasePct (L84)
- `src/core/setupDefaults.ts` (102 LOC): cogsFromCassette (L22), getWheelPreset (L25), defaultSetup (L29), applyChainringConfig (L57), applyFixieMode (L65), applyCassette (L79), withFrontRing (L87), withRearTeeth (L96)
- `src/core/shareFormat.ts` (59 LOC): r2 (L5), r1 (L6), ShareGear (L8), gearLine (L16), formatCalculatorShare (L22), formatCompareShare (L47)
- `src/core/__tests__/drivetrainMath.test.ts` (108 LOC): no top-level symbols
- `src/core/__tests__/setupAdvisor.test.ts` (90 LOC): aSpeed (L51), bSpeed (L52)
- `src/core/__tests__/shareFormat.test.ts` (46 LOC): no top-level symbols
- `src/tabs/CalculatorTab.tsx` (98 LOC): CalculatorTabProps (L14), Stat (L19), handleCopy (L40)
- `src/tabs/CompareTab.tsx` (115 LOC): CompareTabProps (L15), toInput (L22), toShare (L28), handleChangeA (L45), handleChangeB (L54), handleCopy (L70)
- `src/types/drivetrain.ts` (54 LOC): DrivetrainMode (L1), ChainringConfig (L3), WheelSizePreset (L5), WheelPresetInfo (L13), CassetteDiscipline (L37), CassettePreset (L39), SkidPatches (L48)
- `src/types/setup.ts` (18 LOC): SetupState (L3)
- `src/utils/offerLinks.ts` (11 LOC): getApiBaseUrl (L3), buildOfferLink (L9)
- `src/utils/telegram.ts` (34 LOC): TelegramWebApp (L1), getTelegramWebApp (L12), initTelegramWebApp (L18), hapticTap (L28)
- `src/utils/telemetry.ts` (64 LOC): TelegramWebAppLike (L7), getTelegram (L11), getApiBase (L15), shouldSend (L17), resolveUserId (L32), trackGearEvent (L48)
- `src/utils/useCopyBadge.ts` (33 LOC): useCopyBadge (L5)
- `src/utils/__tests__/telemetry.test.ts` (48 LOC): no top-level symbols
