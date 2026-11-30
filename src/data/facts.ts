/**
 * Every figure a page of the site may state (a number with a unit, a count such as "200 rules", or a size such as
 * "760 × 540"), each with where the app (or this site) shows it
 * (R1, D1 of SPEC-WEB-2026-11-28-001). The claim check on the built site (`scripts/check-claims.ts`) refuses any other;
 * a new figure in the copy needs its line here first. Paths are relative to the workspace root.
 */
export interface TruthFact {
  /** The figure as the checker reads it: a number, a space and the unit in lower case. */
  readonly token: string;
  /** Where the app or the site sets or records it. */
  readonly source: string;
}

export const TRUTH_FACTS: readonly TruthFact[] = [
  // Zones, dividers and the notch.
  { token: "48 pt", source: "app/NookBarKit/Sources/NookBarCore/NotchCheck.swift (clearance; Keep items right of the notch, off by default)" },
  { token: "1 pt", source: "app/CHANGELOG.md [Unreleased], ADR-FURL-2026-11-25-001 (shown controls trimmed to 1 pt)" },
  { token: "3 pt", source: "app/CHANGELOG.md [Unreleased] (3 pt across Hidden's three shown controls)" },
  { token: "57 pt", source: "app/CHANGELOG.md [Unreleased] (instead of 57 pt)" },
  { token: "9 pt", source: "app/docs/specs/nookbar-v1.md HIDE-35, README (a shown divider's 9 pt line)" },
  { token: "4 pt", source: "app/NookBarKit/Sources/NookBarCore/PressShield.swift (reach), SecondaryBar.swift (spacing)" },
  { token: "180 °", source: "app/docs/specs/nookbar-v1.md HIDE-28 (the chevron's half turn)" },
  // Settings › Menu Bar and the secondary bar.
  { token: "46 pt", source: "app/NookBarKit/Sources/NookBarUI/ZoneWellsView.swift (WellStripStyle.height)" },
  { token: "12 pt", source: "app/NookBarKit/Sources/NookBarUI/ZoneWellsView.swift (WellStripStyle.cornerRadius)" },
  { token: "26 pt", source: "app/NookBarKit/Sources/NookBarCore/SecondaryBar.swift (rowHeight), WellChipLayout" },
  { token: "24 pt", source: "app/NookBarKit/Sources/NookBarCore/OwnItems.swift (SpacerWidth.presets 8, 16, 24, 32, 48, 64); app/docs/specs/nookbar-v1.md BAR-04, ADR-FURL-2026-11-26-001 (crops above 24 pt)" },
  { token: "220 pt", source: "app/NookBarKit/Sources/NookBarCore/SecondaryBar.swift (widest)" },
  { token: "16 pt", source: "app/NookBarKit/Sources/NookBarUI/SecondaryBarPanel.swift (16 pt corners, 16 pt slide); app/CHANGELOG.md (16 pt margin)" },
  { token: "8 pt", source: "app/NookBarKit/Sources/NookBarCore/SecondaryBar.swift (padding); SecondaryBarPanel.swift (8 pt glide)" },
  { token: "8-80 pt", source: "app/NookBarKit/Sources/NookBarCore/OwnItems.swift (spacer widths 8...80)" },
  { token: "80 pt", source: "app/NookBarKit/Sources/NookBarCore/OwnItems.swift (widest spacer)" },
  { token: "48 %", source: "app/decisions/ADR-FURL-2026-11-26-001 (locked items dimmed to 48 %)" },
  { token: "350 ms", source: "app/NookBarKit/Sources/NookBarUI/SecondaryBarController.swift (hoverDismissDelay)" },
  // Quick Search, Settings and the permission helper.
  { token: "680 pt", source: "app/decisions/ADR-FURL-2026-11-26-004 (Quick Search width)" },
  { token: "380 pt", source: "app/decisions/ADR-FURL-2026-11-26-004 (list width); app/NookBarKit/Sources/NookBarUI/PermissionHelperPanel.swift (width)" },
  { token: "299 pt", source: "app/decisions/ADR-FURL-2026-11-26-004 (inspector width)" },
  { token: "196 pt", source: "app/decisions/ADR-FURL-2026-11-26-004 (least body height)" },
  { token: "64 pt", source: "app/NookBarKit/Sources/NookBarUI/PermissionHelperPanel.swift (iconSide)" },
  { token: "40 ms", source: "app/docs/specs/nookbar-v1.md SEARCH-08, PERF-03 (p95 budget, make smoke)" },
  // Pointer reveal, auto-collapse and rules.
  { token: "300 ms", source: "app/NookBarKit/Sources/NookBarCore/PointerReveal.swift (defaultDelay); StyleController (read again)" },
  { token: "100-2000 ms", source: "app/NookBarKit/Sources/NookBarCore/PointerReveal.swift (delays)" },
  { token: "5 s", source: "app/NookBarKit/Sources/NookBarCore/AutoCollapse.swift (defaultDelay)" },
  { token: "1-60 s", source: "app/NookBarKit/Sources/NookBarCore/AutoCollapse.swift (delays)" },
  { token: "10 s", source: "app/NookBarKit/Sources/NookBarCore/ShellLaunch.swift (timeLimit)" },
  // NookBarScanner (SCAN-02) and the layout's settle time.
  { token: "100 ms", source: "app/docs/specs/nookbar-v1.md SCAN-02 (messaging timeout per element)" },
  { token: "500 ms", source: "app/docs/specs/nookbar-v1.md SCAN-02 (scan deadline); app/scripts/measure-budgets.txt (launch_ms)" },
  { token: "1 s", source: "app/docs/specs/nookbar-v1.md SCAN-02 (the app waits at most 1 s)" },
  { token: "3/10 min", source: "app/NookBarKit/Sources/NookBarUI/LayoutController.swift (at most 3 tucks per 10 minutes)" },
  { token: "10 min", source: "app/NookBarKit/Sources/NookBarUI/LayoutController.swift (autoRepairWindow: 3 repairs, and 3 tucks, per 10 minutes)" },
  { token: "2-16 pt", source: "app/NookBarKit/Sources/NookBarCore/SystemSpacing.swift (spacingRange)" },
  { token: "2-12 pt", source: "app/NookBarKit/Sources/NookBarCore/SystemSpacing.swift (paddingRange)" },
  { token: "25 s", source: "app/decisions/ADR-FURL-2026-11-28-001 (the set of items unchanged for 25 s)" },
  // Style and motion (ADR-FURL-2026-11-26-007).
  { token: "0.24 s", source: "app/NookBarKit/Sources/NookBarUI/SecondaryBarPanel.swift (fadeDuration)" },
  { token: "0.25 s", source: "app/NookBarKit/Sources/NookBarUI/StyleOverlay.swift (fadeDuration)" },
  { token: "0.20 s", source: "app/NookBarKit/Sources/NookBarUI/StyleOverlay.swift (morphDuration)" },
  { token: "0.18 s", source: "app/NookBarKit/Sources/NookBarUI/StyleOverlay.swift (itemsFadeDuration); SecondaryBarPanel (resize)" },
  { token: "0.16 s", source: "app/NookBarKit/Sources/NookBarUI/QuickSearchPanel.swift (openMotion fade)" },
  { token: "0.15 s", source: "app/NookBarKit/Sources/NookBarUI/SecondaryBarPanel.swift (dismissMotion)" },
  { token: "0.12 s", source: "app/NookBarKit/Sources/NookBarUI/QuickSearchPanel.swift (dismissMotion)" },
  { token: "120 hz", source: "app/decisions/ADR-FURL-2026-11-26-007 (up to the display's refresh rate)" },
  { token: "60 hz", source: "app/decisions/ADR-FURL-2026-11-26-007 (the display's refresh rate)" },
  { token: "256 px", source: "app/NookBarKit/Sources/NookBarPlatform/WallpaperSampler.swift (thumbnailSize)" },
  // make measure's budgets (app/scripts/measure-budgets.txt).
  { token: "0.3 %", source: "app/scripts/measure-budgets.txt (cpu_percent)" },
  { token: "24 mb", source: "app/scripts/measure-budgets.txt (footprint_mb)" },
  { token: "15 mb", source: "app/scripts/measure-budgets.txt (style_footprint_delta_mb)" },
  // Privacy.
  { token: "100 %", source: ".agents/rules/safety.md, app/AGENTS.md (no network connection; everything stays on the Mac)" },
  // The displays the previews picture, as the app's findings measured them (app/docs/specs/nookbar-v1.md, S0 and G11).
  { token: "1512 pt", source: "app/docs/specs/nookbar-v1.md HIDE-31 and finding 40 (the built-in display's 1512 pt menu bar)" },
  { token: "2560 pt", source: "app/docs/specs/nookbar-v1.md findings (the 2560 pt external display)" },
  // Profiles.
  { token: "1 mb", source: "app/NookBarKit/Sources/NookBarCore/ProfileTransfer.swift (largestFile)" },
  // This site's own previews.
  { token: "30 fps", source: "web/src/remotion/Root.tsx (the previews' frame rate)" },
  { token: "16 feature", source: "web/src/data/schema.ts (FEATURE_SLUGS, the site's 16 feature pages)" },
  // Diagnostics.
  { token: "1 h", source: "app/NookBarKit/Sources/NookBarPlatform/AboutAdapters.swift (the log export reads the last 3600 s)" },
  // Counts the app sets (fx-21): each "<number> <noun>" the copy states.
  { token: "200 rule", source: "app/NookBarKit/Sources/NookBarCore/Rules.swift (RuleLimits: rules = 200)" },
  { token: "16 trigger", source: "app/NookBarKit/Sources/NookBarCore/Rules.swift (RuleTrigger, 16 cases)" },
  { token: "3 trigger", source: "app/NookBarKit/Sources/NookBarCore/Rules.swift (RuleTrigger appLaunched, appQuit, appActivated)" },
  { token: "2 trigger", source: "app/NookBarKit/Sources/NookBarCore/Rules.swift (RuleTrigger bluetoothConnected, bluetoothDisconnected)" },
  { token: "50 profile", source: "app/NookBarKit/Sources/NookBarCore/ProfileRules.swift (mostProfiles = 50)" },
  { token: "20 symbol", source: "app/NookBarKit/Sources/NookBarCore/ProfileRules.swift (standard plus 19 allowed symbols)" },
  { token: "16 display", source: "app/NookBarKit/Sources/NookBarCore/DisplayRecords.swift (most = 16); StyleSettings.swift (mostDisplays = 16)" },
  { token: "16 command", source: "app/NookBarKit/Sources/NookBarCore/CommandResults.swift (room = 16 commands wait for launch)" },
  { token: "8 command", source: "app/NookBarKit/Sources/NookBarCore/Commands.swift (the nookbar:// commands: toggle, show, hide, bar, search, settings, focus, profile)" },
  { token: "5 action", source: "app/NookBar/CommandIntents.swift (5 App Intents)" },
  { token: "12 char", source: "app/NookBarKit/Sources/NookBarCore/OwnItems.swift (Widget.maximumBadgeLength = 12)" },
  { token: "11 pane", source: "app/NookBarKit/Sources/NookBarCore/SettingsSection.swift (SettingsSection, 11 cases)" },
  { token: "4 workspace", source: "app/NookBarKit/Sources/NookBarCore/SettingsSection.swift (SettingsWorkspace, 4 cases)" },
  { token: "12 style", source: "app/NookBarKit/Sources/NookBarCore/Icon.swift (IconStyle, 12 cases)" },
  { token: "6 preset", source: "app/NookBarKit/Sources/NookBarCore/Style.swift (StylePreset, 6 cases)" },
  { token: "5 permission", source: "app/NookBarKit/Sources/NookBarCore/Permissions.swift (Permission, 4 cases) and Automation (ADR-FURL-2026-11-10-004)" },
  { token: "0 permission", source: "app/decisions/ADR-FURL-2026-11-16-001 (no permission asked at launch; each only on Allow…)" },
  { token: "0 char", source: "app/NookBarKit/Sources/NookBarUI/QuickSearchController.swift (the query lives in memory and is cleared on close; nothing stores it)" },
  { token: "760×540", source: "app/NookBarKit/Sources/NookBarUI/SettingsWindowController.swift (defaultSize 760 × 540)" },
];

/** The figures a page may state. */
export function allowedNumbers(): ReadonlySet<string> {
  return new Set(TRUTH_FACTS.map((fact) => fact.token));
}

/** The chips NookBar's release builds come for, in the order the download table lists them. */
export const RELEASE_CHIPS = ["arm64", "x86_64", "universal"] as const;
export type ReleaseChip = (typeof RELEASE_CHIPS)[number];

/** Each value below, and each claim the download section makes beside them, by the key its source is kept under. */
export type ReleaseClaim = "repository" | "diskImages" | "quarantineCommand" | "signing" | "minimumMacOS" | "testedOn";

/**
 * Where NookBar's builds are published, and what a visitor needs to pick and open one (R1 of
 * SPEC-NOOKBAR-2026-11-30-001). The home page's download section and the claim check read it; `assertReleaseFacts` in
 * `validate.ts` checks it at build time. Paths are relative to the workspace root.
 */
export interface ReleaseFacts {
  /** The app's GitHub repository, as `owner/name`. */
  readonly repository: string;
  /** The repository's latest release, which carries the newest version's files. */
  readonly url: string;
  /** Each chip's disk image; the version stays `<version>` because the link opens whichever release is the latest. */
  readonly diskImages: Readonly<Record<ReleaseChip, string>>;
  /** The Terminal command that clears a downloaded copy's quarantine flag before its first open. */
  readonly quarantineCommand: string;
  readonly sources: Readonly<Record<ReleaseClaim, string>>;
}

export const NOOKBAR_RELEASE: ReleaseFacts = {
  repository: "lucasvu1302/nookbar",
  url: "https://github.com/lucasvu1302/nookbar/releases/latest",
  diskImages: {
    arm64: "NookBar_<version>_arm64.dmg",
    x86_64: "NookBar_<version>_x86_64.dmg",
    universal: "NookBar_<version>_universal.dmg",
  },
  quarantineCommand: "xattr -dr com.apple.quarantine /Applications/NookBar.app",
  sources: {
    repository:
      "app's git remote and app/README.md Install (the latest release); the repository moved from Lucasvu-Labs/nookbar on 2026-11-30, and the old name only redirects",
    diskImages:
      "app/scripts/package-release.sh (NookBar_<version>_<arch>.dmg for arm64, x86_64 and universal); app/README.md Install › 1. Download",
    quarantineCommand: "app/README.md Install › 3. Open it the first time",
    signing: "app/decisions/ADR-FURL-2026-11-30-001 (release builds signed ad hoc with the Hardened Runtime, not notarized)",
    minimumMacOS: "app/README.md Install (NookBar needs macOS 26 or later); app/AGENTS.md (deployment target macOS 26.0)",
    testedOn: "app/README.md (tried only on Apple silicon Macs with macOS 27 so far)",
  },
};
