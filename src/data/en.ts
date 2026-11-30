import { ECOSYSTEM_PROJECTS } from "./ecosystem";
import { POLICY_PAGES } from "./policies";
import { BRAND_ACCENT_HEX, type ProductConfig } from "./schema";

export const EN_CONFIG: ProductConfig = {
  locale: "en",
  languageName: "English",
  seoTitle: "NookBar — Native Swift Menu Bar Manager for macOS 26 & 27",
  seoDescription:
    "Organize and style menu bar icons on macOS 26 and later: crash-safe hidden zones, optional 48 pt notch clearance, a 1:1 secondary bar and Quick Search.",
  labels: {
    navFeatures: "Features",
    navPlayground: "Try Live",
    navComparison: "Compare",
    navSafety: "Safety",
    navAutomation: "Automation",
    navFaq: "FAQ",
    navEcosystem: "Ecosystem",
    navDownload: "Download",
    primaryNavAriaLabel: "Primary navigation",
    mobileNavAriaLabel: "Mobile quick navigation",
    categoryGroupAriaLabel: "Feature category filters",
    heroEyebrow: "Native Swift 6.2 · For macOS 26 and later · On GitHub Releases",
    heroHeadline: "Tame menu bar clutter in one click, right around the notch.",
    heroSubheadline:
      "Tuck status icons into Hidden and Always Hidden zones that come back in full when NookBar quits or crashes, open a 1:1 Retina secondary bar below the menu bar, and reach the items NookBar can name from the two-pane ⌘⇧Space palette. With Split Bar styles, capsules glide as a zone opens, up to 120 Hz.",
    primaryCta: "Explore all 16 features",
    secondaryCta: "Try live menu bar ↓",
    macRequirement:
      "For macOS 26 and later, tried on Apple silicon with macOS 27 · Signed ad hoc, not notarized · No network connections · No Input Monitoring",
    heroMetrics: [
      { label: "Surface motion", value: "Up to 120 Hz" },
      { label: "Shortcut p95 budget", value: "≤ 40 ms" },
      { label: "Notch clearance", value: "48 pt, optional" },
      { label: "Network connections", value: "None opened by NookBar" },
    ],
    featuresPageTitle: "All 16 features you need to master the macOS menu bar",
    featuresPageSubtitle:
      "Test-drive all 16 NookBar capabilities through interactive 30 FPS motion previews and the live menu bar studio: dividers sized to each display, optional 48 pt notch clearance, Split Bar capsules, the Nook Shelf and approved script rules.",
    featuresSeoTitle: "16 NookBar Features — A Clean, Crash-Safe Menu Bar for macOS 26+",
    featuresSeoDescription:
      "Explore all 16 NookBar features for macOS 26 and later: per-display hidden zones, optional 48 pt notch clearance, Split Bar and a 1:1 Nook Shelf.",
    featuresDirectoryTitle: "Complete 16-Feature Index",
    overviewReelBadge: "macOS 26 and later · 4-Chapter Interactive Reel",
    searchPlaceholder: "Search 16 features (e.g. notch, quick search, liquid glass, shortcuts)...",
    resetFiltersLabel: "Reset filters",
    emptySearchTitle: "No matching features found",
    emptySearchDetail:
      "Try another keyword or switch back to All categories to browse all 16 NookBar capabilities.",
    resultsCountTemplate: "Showing {count} of {total} features",
    categoryLabels: {
      all: "All",
      "zones-notch": "Zones & Notch",
      "bar-search": "Secondary Bar & Hotkeys",
      "style-layout": "Style & Layout",
      "automation-safety": "Rules & Safety",
    },
    openDetailLabel: "Feature details",
    quickPreviewLabel: "Quick motion preview",
    closeModalLabel: "Close preview modal",
    comparisonBadge: "Under the Hood",
    comparisonTitle: "How NookBar is built",
    comparisonSubtitle:
      "NookBar hides with public AppKit status items it owns, reads other apps in an isolated XPC service and registers Carbon hotkeys. One private AppKit selector trims its own items' margins, behind an adapter with a public fallback.",
    comparisonNookBarColumn: "What NookBar does",
    comparisonLegacyColumn: "What it means for you",
    safetyBadgeTitle: "Engineered for macOS safety",
    safetySectionTitle: "Every icon back after a quit or crash, permissions only on request, no network connections",
    safetySectionSubtitle:
      "Each boundary below is an owner decision in NookBar's decision log, checked by its tests. NookBar is tested on macOS 27; macOS 26 is a supported target not yet tested on hardware.",
    safetyPillars: [
      {
        title: "Every icon shown again when NookBar quits or crashes",
        detail:
          "NookBar never hides another app's item itself: it lengthens its own AppKit status items, sized to each display. Quitting removes them, and after a crash or kill -9 the next launch starts with every zone shown.",
      },
      {
        title: "Accessibility reads isolated in NookBarScanner",
        detail:
          "Other apps are read through Accessibility only inside the embedded NookBarScanner XPC service, with a 100 ms timeout per element and a 500 ms deadline per scan, so a hung app cannot freeze NookBar. The service also presses an item that has no room in the bar.",
      },
      {
        title: "No network connections, no Input Monitoring, approved scripts only",
        detail:
          "Global shortcuts are Carbon hotkeys, so NookBar never asks for Input Monitoring; shell and AppleScript rules run only after you approve their exact text, signed with an HMAC-SHA256 key in your login keychain, and run in zsh -f for at most 10 s.",
      },
    ],
    automationSectionTitle: "Scriptable via AppleScript, Shortcuts, and nookbar:// links",
    automationSectionSubtitle:
      "Commands from Raycast, Alfred or Shortcuts go through one closed command set, held until NookBar is ready, with redacted logs.",
    faqBadge: "Frequently Asked Questions",
    faqTitle: "Clear answers before you install",
    faqSubtitle:
      "What Mac users ask most about macOS 26 and 27, permissions, crash recovery and battery impact.",
    ecosystemSectionTitle: "The LucasVu Labs macOS Ecosystem",
    ecosystemSectionSubtitle:
      "NookBar is built alongside LucasVu Labs' other native Swift apps for the Mac.",
    ecosystemExploreLabel: "Explore project",
    ctaTitle: "Bring calm, tactile order back to your Mac menu bar today",
    ctaSubtitle:
      "Native Swift 6.2, everything kept on your Mac, and one layout for notched MacBooks and wide external displays alike.",
    ctaPrimaryButton: "Download NookBar",
    ctaSecondaryButton: "Browse all 16 features",
    breadcrumbHome: "Home",
    breadcrumbFeatures: "Features",
    relatedFeaturesTitle: "Related capabilities",
    backToFeaturesLabel: "Back to 16-feature catalog",
    footerTagline:
      "Native Swift 6.2 menu bar manager for macOS 26 and later. Built by LucasVu Labs.",
    footerCopyright:
      "© 2026 LucasVu Labs. All rights reserved. Everything stays on your Mac.",
    footerLegalTitle: "Policies",
    policyEffectiveLabel: "Effective",
    policyCrossNavTitle: "Legal & security documents",
    policyContactTitle: "Contact & disclosure",
    download: {
      buttonLabel: "Download from GitHub Releases",
      tableCaption: "Pick the disk image for your Mac",
      chipColumn: "Your Mac",
      fileColumn: "File",
      chips: {
        arm64: "Apple silicon (M1 or later)",
        x86_64: "Intel",
        universal: "Not sure, or several Macs (universal)",
      },
      requirement: "Requires macOS 26 or later.",
      firstOpenTitle: "Opening it the first time",
      firstOpenBody:
        "NookBar's builds are signed ad hoc and not notarized by Apple, so macOS refuses the first open of a new download. Choose Done, open System Settings › Privacy & Security, and click Open Anyway beside the line about NookBar.",
      quarantineLead: "Or, before the first open, clear the quarantine flag in Terminal:",
      testedNote: "NookBar has been tried only on Apple silicon Macs with macOS 27 so far.",
    },
    ecosystemInDevelopmentLabel: "In development",
    opensInNewTabLabel: "(opens in a new tab)",
    skipToContentLabel: "Skip to content",
    clearSearchLabel: "Clear search",
    breadcrumbAriaLabel: "Breadcrumb",
    sitemapLabel: "Sitemap",
    githubOrgLabel: "LucasVu Labs on GitHub",
    platformBadge: "macOS 26+",
    footerStackLine: "Swift 6.2 · AppKit & SwiftUI · macOS 26 and later · no network",
    footerFeatureLinks: [
      { slug: "notch-displays", label: "Notch clearance" },
      { slug: "secondary-bar", label: "Secondary bar" },
      { slug: "quick-search", label: "Two-pane Quick Search" },
      { slug: "menu-bar-style", label: "Six bar styles" },
    ],
    pauseMotionLabel: "Pause animation",
    playMotionLabel: "Play animation",
  },
  policies: POLICY_PAGES.en,
  comparisonRows: [
    {
      id: "crash-recovery",
      criterion: "Your icons on quit, crash or kill -9",
      nookbarValue: "Never hides another app's item itself: quitting removes NookBar's own dividers, and after a crash the next launch starts with every zone shown",
      legacyValue: "Nothing NookBar does can leave an item out of view, however it ends",
    },
    {
      id: "surface-motion",
      criterion: "How hiding and showing feel",
      nookbarValue: "Dividers change in one step, so icons never slide across the bar; with Split Bar or Pills, capsules glide over 0.20 s at the display's refresh rate, up to 120 Hz",
      legacyValue: "Motion stays on NookBar's own surfaces and stops entirely with Reduce Motion",
    },
    {
      id: "permissions-privacy",
      criterion: "Permissions & network",
      nookbarValue: "Hiding and Settings work with no permission; Carbon hotkeys need no Input Monitoring; no network connections",
      legacyValue: "Each permission is asked only when you press Allow… for a feature that needs it",
    },
    {
      id: "macos-compatibility",
      criterion: "macOS 26 and macOS 27",
      nookbarValue: "Tested on macOS 27; macOS 26 is a supported target with rules of its own for Control Center's windows and items, not yet tested on hardware",
      legacyValue: "On macOS 27 none of macOS 26's rules run, so your saved layouts keep matching",
    },
    {
      id: "scanner-isolation",
      criterion: "When another menu bar app hangs",
      nookbarValue: "Accessibility reads run in the NookBarScanner XPC service, 4 apps at once, with a 100 ms timeout per element and a 500 ms deadline per scan",
      legacyValue: "A hung app costs NookBar a slower reading, never a frozen menu bar",
    },
    {
      id: "notch-multidisplay",
      criterion: "Notched MacBook & wide displays",
      nookbarValue: "Optional 48 pt clearance right of the notch (Keep items right of the notch, off by default), and Hidden held shown on a wide display while everything fits",
      legacyValue: "Each of up to 16 displays keeps its own zone state",
    },
  ],
  faqItems: [
    {
      id: "macos-versions",
      question: "Which macOS versions does NookBar support?",
      answer:
        "NookBar requires macOS 26 or later. It is tested on macOS 27 on Apple silicon; macOS 26 is a supported target that has not been tested on hardware yet, and its differences, Control Center's windows and items and the press shields' level, are handled by rules that run only on macOS 26.",
    },
    {
      id: "crash-safety",
      question: "Can a crash or force-quit ever leave my menu bar icons hidden?",
      answer:
        "No. NookBar never flips another app's NSStatusItem.isVisible flag and uses no private hiding API. It hides with the lengths of its own AppKit status items: when NookBar quits or is killed, macOS removes them and every icon shows again, and the next launch after a crash starts with every zone shown.",
    },
    {
      id: "permissions-needed",
      question: "Do I have to grant Accessibility or Screen Recording to use NookBar?",
      answer:
        "No. Hiding and showing Hidden and Always Hidden works on first launch with no permission. Accessibility is asked only when you want NookBar to arrange items, use Quick Search or click items for you; Screen Recording is optional, for 1:1 pictures of items in Settings and the Nook Shelf.",
    },
    {
      id: "notch-and-external",
      question: "How does NookBar behave when I plug my notched MacBook Pro into an external display?",
      answer:
        "NookBar remembers zone states for up to 16 displays by their UUID. With Keep items right of the notch on (off by default), it keeps 48 pt right of the notch clear by moving Visible items into Hidden. On a wide external display, Show Hidden items on a display with room keeps Hidden shown while everything fits, and it folds back on a narrower display.",
    },
    {
      id: "motion-and-battery",
      question: "Do the animations affect battery life or idle CPU?",
      answer:
        "The display link runs only during a 0.18 to 0.20 s transition and stops once it settles. At idle, make measure holds NookBar to a budget of 0.3% CPU and one wakeup per second, and with Reduce Motion on every change happens at once.",
    },
    {
      id: "privacy-and-cost",
      question: "Does NookBar phone home or log my search queries and app names?",
      answer:
        "No. Neither NookBar nor NookBarScanner opens a network connection. Settings are saved in NookBar's own folder with mode 0600, Quick Search keeps no query once it closes, and Copy Diagnostics leaves out app titles, user names and Wi-Fi names.",
    },
  ],
  features: [
    {
      slug: "zones-spanning",
      category: "zones-notch",
      tileLayout: "wide-link",
      sceneKind: "zones-spanning",
      iconName: "Columns3",
      accentHex: BRAND_ACCENT_HEX,
      shortcut: "Click / ⌥Click",
      commandLink: "nookbar://toggle",
      badge: "Core · 1pt Trim & Icon Spring",
      title: "Three Smart Zones & Center-Pivoted Icon Springs",
      shortDescription:
        "Split your bar into Visible, Hidden, and Always Hidden with 1 pt unmarked shown controls (9 pt lined or ‹ Arrow), dividers sized to each display, and a spring on NookBar's icon whenever Hidden opens or closes.",
      seoTitle: "Smart Menu Bar Zones & Spanning Dividers — NookBar",
      seoDescription:
        "Organize macOS 26+ menu bar icons into Visible, Hidden, and Always Hidden zones with 1 pt trimmed margins, display-sized dividers, and a spring icon.",
      heroLead:
        "Keep everyday essentials beside the clock and tuck everything else into Hidden or Always Hidden with one click on NookBar's icon across 12 customizable styles.",
      highlights: [
        {
          title: "Dividers that change in one step, sized to each display",
          detail:
            "Switches divider lengths in one step so status icons never slide across empty space. With two displays of different widths, a filler keeps macOS's « off the wider display's menu bar while you use it.",
        },
        {
          title: "1 pt shown control trim & center-pivoted icon springs",
          detail:
            "Shrinks Hidden's three shown controls to 3 pt total instead of 57 pt, rotating chevron ‹ by 180° and bouncing the NookBar logo and SF Symbols on a centered spring (skipped with Reduce Motion).",
        },
        {
          title: "5-second in-bar auto-collapse (configurable 1–60 s)",
          detail:
            "Opened in-bar zones fold back cleanly after 5 seconds (adjustable 1–60 s) unless your pointer rests in the menu bar or a status item's pop-up menu remains open.",
        },
      ],
      safetyNote:
        "NookBar never flips status item isVisible off; every launch starts shown and every clean quit or crash leaves all icons visible.",
      metrics: [
        { label: "Shown control width", value: "1 pt (lined: 9 pt)" },
        { label: "Divider pair", value: "Sized to each display" },
        { label: "In-bar auto-hide", value: "5 s (1–60 s)" },
      ],
      coveredRequirements: [
        "HIDE-01",
        "HIDE-02",
        "HIDE-04",
        "HIDE-10",
        "HIDE-16",
        "HIDE-17",
        "HIDE-21",
        "HIDE-26",
        "HIDE-27",
        "HIDE-28",
        "HIDE-31",
        "HIDE-32",
        "HIDE-34",
      ],
    },
    {
      slug: "retina-zone-wells",
      category: "zones-notch",
      tileLayout: "standard-link",
      sceneKind: "retina-zone-wells",
      iconName: "LayoutPanelTop",
      accentHex: BRAND_ACCENT_HEX,
      shortcut: "⌘,",
      commandLink: "nookbar://settings?section=menu-bar",
      badge: "4-Workspace Studio · 46pt Bento",
      title: "4-Workspace Studio Window & Dual Bento Retina Zone Wells",
      shortDescription:
        "Arrange zones visually inside a 760 × 540 4-workspace Studio window: a Visible card with the profile in use and Add, above side-by-side Hidden and Always Hidden cards on 46 pt strips.",
      seoTitle: "4-Workspace Studio & Dual Bento Retina Zone Wells — NookBar",
      seoDescription:
        "Arrange macOS 26 & 27 menu bar items in NookBar's 4-workspace Studio window with a Live Bar stage, dual 46pt Retina Bento pockets, and drift restore.",
      heroLead:
        "Skip cramped vertical sidebars and blind ⌘-drags: NookBar's 760 × 540 Studio window groups all 11 panes into 4 top workspaces above a Live Bar stage and dual Bento pockets.",
      highlights: [
        {
          title: "Top Live Bar stage & side-by-side Nook Pocket / Vault cards",
          detail:
            "Pairs a trailing-aligned Live Bar header (integrated Profile badge + + Add popover for Spacers, Groups, and Widgets) over 46 pt Studio Slate Nook Pocket and Vault strips with a 48%-dimmed locked tail.",
        },
        {
          title: "Stable item identity on macOS 26 and 27",
          detail:
            "Keeps named extras like Wi-Fi, Battery and Sound arrangeable; on macOS 26, Control Center's items with no unique identifier are locked system items, so they never block saving a layout.",
        },
        {
          title: "Live layout drift banner: Restore or Keep This Layout",
          detail:
            "Whenever external drags or temporary modes leave items away from your active profile, NookBar offers one-click Restore or Keep This Layout.",
        },
      ],
      safetyNote:
        "Every string across all 4 workspaces and 11 panes ships in English with a reviewed Vietnamese translation.",
      metrics: [
        { label: "Zone strip height", value: "46 pt Retina" },
        { label: "Studio navigation", value: "4 workspaces" },
        { label: "Verified locales", value: "EN & VI 100%" },
      ],
      coveredRequirements: [
        "HIDE-07",
        "HIDE-12",
        "HIDE-18",
        "HIDE-19",
        "HIDE-22",
        "HIDE-33",
        "PERF-06",
        "SETT-01",
        "SETT-02",
        "SETT-05",
      ],
    },
    {
      slug: "notch-displays",
      category: "zones-notch",
      tileLayout: "wide-link",
      sceneKind: "notch-displays",
      iconName: "MonitorSmartphone",
      accentHex: BRAND_ACCENT_HEX,
      badge: "48pt Notch · Display UUID",
      title: "48 pt Notch Clearance & Per-Display Zone Memory",
      shortDescription:
        "With Keep items right of the notch on (off by default), moves crowded Visible icons into Hidden to keep 48 pt clear right of the MacBook notch, and remembers each display's zones by its UUID.",
      seoTitle: "48pt MacBook Notch Protection & Multi-Display Memory — NookBar",
      seoDescription:
        "Optionally keep 48 pt clear right of the MacBook notch, and hold Hidden items open on wide external displays with per-display records.",
      heroLead:
        "On a notched MacBook, status items that run out of room right of the camera housing move to its left (measured on macOS 27; macOS 26 is untested) and crowd notch utilities. NookBar keeps each display balanced.",
      highlights: [
        {
          title: "48 pt breathing room beside the MacBook notch",
          detail:
            "With Keep items right of the notch on, NookBar measures the items' widths on a notched MacBook and moves overflow into Hidden before it crowds the notch.",
        },
        {
          title: "Hidden held open on displays with room",
          detail:
            "With Show Hidden items on a display with room on, Hidden stays shown on a wide external display while every item fits, then collapses on your MacBook's built-in screen.",
        },
        {
          title: "Independent UUID memory for up to 16 displays",
          detail:
            "Remembers per-display zone visibility and auto-collapse preferences without ever writing raw display UUIDs or names into public logs.",
        },
      ],
      safetyNote:
        "Notch moves wait for settled readings and pause automatically during Mission Control or Space transitions.",
      metrics: [
        { label: "Right-of-notch buffer", value: "48 pt" },
        { label: "Remembered displays", value: "16 UUIDs" },
        { label: "Session retry cap", value: "3 / item" },
      ],
      coveredRequirements: ["HIDE-05", "HIDE-08", "HIDE-09"],
    },
    {
      slug: "secondary-bar",
      category: "bar-search",
      tileLayout: "wide-link",
      sceneKind: "secondary-bar",
      iconName: "PanelTopOpen",
      accentHex: BRAND_ACCENT_HEX,
      commandLink: "nookbar://bar",
      badge: "Nook Shelf · 0.18 s Resize",
      title: "1:1 Retina Nook Shelf & Smooth Motion",
      shortDescription:
        "Opens a neutral glass Nook Shelf with 16 pt corners right below your bar, with 1:1 Retina icons, group filter pills, an inline Always Hidden toggle (0.18 s resize) and a 0.15 s fade as it closes.",
      seoTitle: "1:1 Retina Nook Shelf Secondary Bar — NookBar",
      seoDescription:
        "Open hidden macOS menu bar items in a non-activating neutral glass Nook Shelf with 1:1 Retina icons, group filters, and a 0.18 s resize.",
      heroLead:
        "Never lose hidden status icons behind long application menus again. Nook Shelf slides 16 pt down right under the clicked display's bar without stealing app focus.",
      highlights: [
        {
          title: "1:1 Retina captures, Group Filters & 0.18 s live resize",
          detail:
            "Captures wallpaper-free Menubar slices at hardware pixel scale, animating frame width over 0.18 s when filtering groups or expanding Always Hidden items inline.",
        },
        {
          title: "Delegated clicks & off-bar AXPress fallback",
          detail:
            "Clicking an item leases its zone open, posts one tagged click so its native menu opens in place, or triggers a single XPC AXPress when no bar room exists.",
        },
        {
          title: "8 pt / 0.15 s fade as it closes",
          detail:
            "Glides 8 pt up as its window fades out over 0.15 s, 350 ms after your pointer leaves a shelf that hover opened; it ignores clicks while it fades, and opening it again mid-fade brings it back.",
        },
      ],
      safetyNote:
        "Live item pictures stay strictly in volatile process memory and are never written to disk or diagnostic logs.",
      metrics: [
        { label: "Capture fidelity", value: "1:1 Retina" },
        { label: "Resize / Dismiss", value: "0.18s / 0.15s" },
        { label: "Hover auto-dismiss", value: "350 ms" },
      ],
      coveredRequirements: [
        "HIDE-06",
        "BAR-01",
        "BAR-02",
        "BAR-03",
        "BAR-04",
        "BAR-10",
        "BAR-12",
        "BAR-13",
        "BAR-14",
        "BAR-15",
        "BAR-17",
      ],
    },
    {
      slug: "quick-search",
      category: "bar-search",
      tileLayout: "standard-link",
      sceneKind: "quick-search",
      iconName: "Search",
      accentHex: BRAND_ACCENT_HEX,
      shortcut: "⌘⇧Space",
      commandLink: "nookbar://search",
      badge: "680 pt Two-Pane · 0.16 s Fade",
      title: "680 pt Two-Pane ⌘⇧Space Quick Search & Live Inspector",
      shortDescription:
        "Summon a non-activating 680 pt two-pane palette (a 380 pt list and 299 pt of details) that fades in over 0.16 s, with accent-insensitive matching and Open Menu / Right-Click actions.",
      seoTitle: "680 pt Two-Pane ⌘⇧Space Menu Bar Quick Search — NookBar",
      seoDescription:
        "Find and click the menu bar items NookBar can name via its 680 pt two-pane ⌘⇧Space palette with accent-insensitive matching, live Inspector, and 0 history.",
      heroLead:
        "Reach the status items NookBar can name without touching the trackpad, including utilities tucked deep inside Always Hidden; clicking one needs Accessibility.",
      highlights: [
        {
          title: "Instant accent-insensitive matching",
          detail:
            "Type a few letters of an app or item title, step with wrapping ↑ and ↓, press Return to left-click, or press ⌥Return to open its secondary menu.",
        },
        {
          title: "Left-to-right Navigate the Menu Bar shortcut",
          detail:
            "Move across status items in their true physical order on the bar using ← and → with wrap-around when the query field is empty.",
        },
        {
          title: "A 0.16 s fade in, the query cleared on close",
          detail:
            "Pairs a 380 pt list with a 299 pt details pane; pressing Escape clears your query at once while the panel fades out over 0.12 s.",
        },
      ],
      safetyNote:
        "Quick Search queries and item shortcut keys are never persisted to disk or written to NookBarLog.",
      metrics: [
        { label: "Default shortcut", value: "⌘⇧Space" },
        { label: "Open / Dismiss", value: "0.16s / 0.12s" },
        { label: "Stored query history", value: "0 chars" },
      ],
      coveredRequirements: [
        "SEARCH-01",
        "SEARCH-02",
        "SEARCH-03",
        "SEARCH-04",
        "SEARCH-07",
        "SEARCH-11",
      ],
    },
    {
      slug: "global-shortcuts",
      category: "bar-search",
      tileLayout: "quick-modal",
      sceneKind: "global-shortcuts",
      iconName: "Keyboard",
      accentHex: BRAND_ACCENT_HEX,
      shortcut: "≤ 40 ms p95",
      commandLink: "nookbar://settings?section=shortcuts",
      badge: "Carbon Hotkeys · 0 Input Monitoring",
      title: "Carbon Global Shortcuts & Per-Item Hotkeys",
      shortDescription:
        "Bind global shortcuts to individual menu bar icons, saved Profiles, hiding NookBar's own icon, or Focus Mode, within a 40 ms p95 budget that make smoke checks, and with no Input Monitoring.",
      seoTitle: "Carbon Global Menu Bar Shortcuts — NookBar",
      seoDescription:
        "Register Carbon global shortcuts per menu bar icon, profile and hidden zone on macOS 26 and later, with no Input Monitoring permission at all.",
      heroLead:
        "Turn every stably identified status item or layout profile into a fast keyboard chord inside Settings › Shortcuts.",
      highlights: [
        {
          title: "Per-item & per-profile hotkeys keyed by stable ID",
          detail:
            "Trigger a hidden menu bar utility directly or switch into any saved profile from anywhere on macOS with a single key chord.",
        },
        {
          title: "Carbon RegisterEventHotKey with zero event taps",
          detail:
            "Creates no CGEventTap and no IOHIDManager, so NookBar never asks for macOS's Input Monitoring keystroke permission.",
        },
        {
          title: "A 40 ms p95 budget & conflict notes",
          detail:
            "make smoke presses the Quick Search shortcut 30 times and fails above a 40 ms p95; Settings explains inline when another app already holds a chord.",
        },
      ],
      safetyNote:
        "Per-item shortcut combinations stay strictly in local settings and are never logged to public diagnostics.",
      metrics: [
        { label: "p95 budget", value: "≤ 40 ms" },
        { label: "Keystroke monitoring", value: "0 Input Mon." },
        { label: "Hide own icon", value: "Supported" },
      ],
      coveredRequirements: [
        "HIDE-11",
        "SEARCH-05",
        "SEARCH-06",
        "SEARCH-08",
        "SEARCH-09",
        "SEARCH-10",
        "PERM-06",
        "PERF-03",
      ],
    },
    {
      slug: "menu-bar-style",
      category: "style-layout",
      tileLayout: "wide-link",
      sceneKind: "menu-bar-style",
      iconName: "Sparkles",
      accentHex: BRAND_ACCENT_HEX,
      badge: "Liquid Glass · Split Bar",
      title: "Liquid Glass, Split Bar Morphing & Item Pills",
      shortDescription:
        "Style your menu bar with 6 one-click presets, Liquid Glass, a two-capsule Split Bar whose capsules glide over 0.20 s as a zone opens, per-item Pills, or Notch Blackout.",
      seoTitle: "macOS Menu Bar Styling: Liquid Glass & Split Bar — NookBar",
      seoDescription:
        "Customize the menu bar on macOS 26 and later with 6 presets, Liquid Glass, gliding Split Bar capsules, per-item Pills, and 3:1 contrast checks.",
      heroLead:
        "NookBar paints mouse-transparent overlays behind the menu bar without changing any macOS setting.",
      highlights: [
        {
          title: "0.20 s capsule morph as a zone opens",
          detail:
            "When Hidden opens or closes, Split Bar and Pills capsules glide in place on the display's own display link, up to 120 Hz; Pills that change count cross-fade over 0.18 s, and a reading that misses NookBar's items is read again.",
        },
        {
          title: "6 native StylePresets & per-display or per-profile looks",
          detail:
            "Switch in one click across macOS Look, Studio Cobalt, Obsidian Split, Frosted Pills, Notch Stealth, and Warm Sunset, or pair Notch Blackout on MacBook with floating glass on an external display.",
        },
        {
          title: "Automatic WCAG 3:1 wallpaper contrast warning",
          detail:
            "Samples a local 256 px thumbnail of the desktop picture and warns whenever a chosen fill drops icon legibility below 3:1 contrast.",
        },
      ],
      safetyNote:
        "Overlays hide automatically in full-screen Spaces, stop their display link immediately after settling, and create zero windows on macOS Look.",
      metrics: [
        { label: "Capsule morph", value: "0.20 s" },
        { label: "Curated presets", value: "6 presets" },
        { label: "Contrast threshold", value: "< 3:1 warn" },
      ],
      coveredRequirements: [
        "STYLE-01",
        "STYLE-02",
        "STYLE-03",
        "STYLE-04",
        "STYLE-05",
        "STYLE-06",
        "STYLE-07",
        "STYLE-08",
        "STYLE-09",
        "STYLE-10",
        "STYLE-11",
        "STYLE-12",
        "STYLE-13",
        "STYLE-14",
        "STYLE-15",
        "STYLE-16",
      ],
    },
    {
      slug: "spacers-groups-widgets",
      category: "style-layout",
      tileLayout: "quick-modal",
      sceneKind: "spacers-groups-widgets",
      iconName: "GripHorizontal",
      accentHex: BRAND_ACCENT_HEX,
      badge: "Spacers · Groups · Widgets",
      title: "Draggable Spacers, Collapsible Groups & Action Widgets",
      shortDescription:
        "Drop 8–80 pt Blank, Line, or Dot spacers into any zone, bundle related icons behind a custom hover-to-open Group button with live counts, and pin quick-action Widgets.",
      seoTitle: "Custom Menu Bar Spacers, Icon Groups & Widgets — NookBar",
      seoDescription:
        "Structure your macOS menu bar per profile with draggable 8–80pt spacers, collapsible Retina icon groups with hover reveal, and one-click action widgets.",
      heroLead:
        "Bring visual rhythm to dense status bars by grouping related utilities behind clean custom buttons and crisp dividers tailored per profile.",
      highlights: [
        {
          title: "8 to 80 pt Spacers in Blank, Line, and Dot styles",
          detail:
            "Drag spacers straight into Visible, Hidden, or Always Hidden strips in Settings › Menu Bar with per-profile placement.",
        },
        {
          title: "Custom Group buttons with symbol, 1 pt separator & count",
          detail:
            "Keep member icons tucked in Hidden while exposing a single menu bar button that opens just that group's 1:1 Retina strip on click or hover.",
        },
        {
          title: "Zero-CGEvent internal execution for own widgets",
          detail:
            "Pin quick-action widgets (up to 12-char badges) that NookBar triggers directly in-process without posting synthetic mouse clicks.",
        },
      ],
      safetyNote:
        "Deleting a non-empty group always prompts for confirmation so member items are never orphaned unexpectedly.",
      metrics: [
        { label: "Spacer width range", value: "8 – 80 pt" },
        { label: "Visual divider styles", value: "Blank, line, dot" },
        { label: "Max widget badge", value: "12 chars" },
      ],
      coveredRequirements: [
        "BAR-05",
        "BAR-06",
        "BAR-07",
        "BAR-11",
        "BAR-16",
      ],
    },
    {
      slug: "profiles-focus",
      category: "style-layout",
      tileLayout: "standard-link",
      sceneKind: "profiles-focus",
      iconName: "Layers",
      accentHex: BRAND_ACCENT_HEX,
      commandLink: "nookbar://profile?name=Coding",
      badge: "50 Profiles · Focus Filter",
      title: "Profiles, macOS Focus Filter, Focus Mode & Clean Setup",
      shortDescription:
        "Save up to 50 layouts with custom SF Symbols, locks, and bundled appearances; switch automatically with macOS Focus or hide everything in one click for screen recordings.",
      seoTitle: "Menu Bar Profiles, macOS Focus Filter & Clean Setup — NookBar",
      seoDescription:
        "Switch up to 50 saved macOS menu bar layouts with fewest drags, link profiles to System Settings Focus filters, or trigger Focus Mode and Clean Setup.",
      heroLead:
        "Coding, presenting on a call, recording a demo, and working unplugged each call for a different set of visible status items.",
      highlights: [
        {
          title: "Weighted LCS planner minimizes synthetic drags",
          detail:
            "Computes the longest common subsequence across all three zones so switching profiles moves only the exact items that changed place.",
        },
        {
          title: "Locked profiles & native macOS Focus Filter",
          detail:
            "Locked profiles snap stray ⌘-dragged icons back into place on the next scan, while System Settings › Focus switches profiles automatically.",
        },
        {
          title: "Persistent return profile for Focus Mode & Clean Setup",
          detail:
            "Temporarily keep an allowlist or tuck every movable item into Always Hidden, persisting your return profile across restarts.",
        },
      ],
      safetyNote:
        "Profile import rejects files over 1 MB upfront and parses validated zone arrangements with fresh IDs, never rules or shell commands.",
      metrics: [
        { label: "Saved layouts cap", value: "50 profiles" },
        { label: "Profile symbols", value: "20 symbols" },
        { label: "Import size guard", value: "1 MB max" },
      ],
      coveredRequirements: [
        "HIDE-14",
        "HIDE-15",
        "PROF-01",
        "PROF-02",
        "PROF-03",
        "PROF-04",
        "PROF-05",
        "PROF-06",
        "PROF-07",
        "PROF-09",
        "PROF-11",
      ],
    },
    {
      slug: "smart-rules",
      category: "automation-safety",
      tileLayout: "wide-link",
      sceneKind: "smart-rules",
      iconName: "Workflow",
      accentHex: BRAND_ACCENT_HEX,
      badge: "16 Triggers · HMAC Keychain",
      title: "Stateful Context Rules & HMAC-Approved Scripts",
      shortDescription:
        "Reveal hidden zones, surface specific items, or switch profiles across all 16 context trigger kinds: apps, battery or adapter, Wi-Fi, Bluetooth, display, appearance, schedule, icon diff, or scripts.",
      seoTitle: "Automated macOS Menu Bar Rules & HMAC Script Safety — NookBar",
      seoDescription:
        "Automate your macOS menu bar with up to 200 stateful rules across 16 triggers including Wi-Fi, battery, icon pixel changes, and Keychain HMAC scripts.",
      heroLead:
        "Surface battery, VPN, audio, or build indicators right when their context becomes active, then fold them away automatically once the condition ends.",
      highlights: [
        {
          title: "16 trigger kinds, event-driven where macOS allows",
          detail:
            "Covers 3 app events, 2 power states, 3 Wi-Fi matches, 2 Bluetooth events, a display attaching, Dark or Light mode, a time window, icon changes, shell and AppleScript. Event sources run only while a rule needs them; shell, AppleScript and icon checks repeat on their interval.",
        },
        {
          title: "Auto-revert RevealLeases & crowded-bar overflow",
          detail:
            "Multiple rules share clean reveal leases that revert when conditions end, routing reveals to Nook Shelf when a notched bar has no room.",
        },
        {
          title: "Keychain HMAC-SHA256 verification for shell & AppleScript",
          detail:
            "Commands run isolated in zsh -f with a fixed environment for at most 10 s, only after you inspect and approve their exact text.",
        },
      ],
      safetyNote:
        "Rule logs record only rule IDs and enum outcomes, never Wi-Fi SSIDs, Bluetooth names, app names, or script contents.",
      metrics: [
        { label: "Context trigger kinds", value: "16 triggers" },
        { label: "Rule capacity", value: "200 rules" },
        { label: "Script timeout", value: "10 s" },
      ],
      coveredRequirements: [
        "RULE-01",
        "RULE-02",
        "RULE-03",
        "RULE-04",
        "RULE-05",
        "RULE-06",
        "RULE-07",
        "RULE-08",
        "RULE-09",
        "RULE-10",
        "RULE-11",
        "RULE-12",
        "RULE-13",
        "RULE-14",
        "RULE-15",
        "RULE-16",
        "RULE-17",
        "RULE-18",
      ],
    },
    {
      slug: "pointer-gestures",
      category: "zones-notch",
      tileLayout: "quick-modal",
      sceneKind: "pointer-gestures",
      iconName: "MousePointerClick",
      accentHex: BRAND_ACCENT_HEX,
      badge: "Trackpad Gestures · Press Shields",
      title: "Pointer Reveal, Two-Finger Swipes & Adaptive Press Shields",
      shortDescription:
        "Reveal hidden zones by resting the pointer 300 ms, clicking empty bar space, scrolling up, or swiping left with two fingers, while press shields keep macOS's grey highlight off NookBar's empty stretch.",
      seoTitle: "Menu Bar Hover, Scroll & Trackpad Swipe Gestures — NookBar",
      seoDescription:
        "Reveal or collapse hidden macOS menu bar items with pointer dwell, the scroll wheel, or trackpad swipes, with press shields over the empty stretch.",
      heroLead:
        "Fluid multi-display gestures that feel built into macOS while staying out of the way whenever you ⌘-drag status items.",
      highlights: [
        {
          title: "300 ms dwell, click, scroll, and two-finger swipe",
          detail:
            "Scroll up or swipe left in empty menu bar space to reveal Hidden; scroll down, swipe right, or click empty space to collapse it at once.",
        },
        {
          title: "Press shields over the empty stretch",
          detail:
            "Clear, never-key panels lie over NookBar's long items so holding the mouse on the empty stretch never draws macOS's grey capsule: one level above the menu bar on macOS 27, above the status windows on macOS 26, not yet tested there.",
        },
        {
          title: "0x4E4F4F4B event tagging & instant ⌘-drag awareness",
          detail:
            "Monitors ignore NookBar's own 64-bit tagged events, and pressing ⌘ immediately cancels pending hover reveals so manual drags stay steady.",
        },
      ],
      safetyNote:
        "Pointer monitors use standard AppKit mouse events, ignore synthetic tagged events, and never monitor keyboard input.",
      metrics: [
        { label: "Default hover delay", value: "300 ms" },
        { label: "Press shields", value: "Clear, click-taking" },
        { label: "Synthetic event tag", value: "0x4E4F4F4B" },
      ],
      coveredRequirements: ["HIDE-03", "HIDE-29", "HIDE-35"],
    },
    {
      slug: "permissions-onboarding",
      category: "automation-safety",
      tileLayout: "wide-link",
      sceneKind: "permissions-onboarding",
      iconName: "KeyRound",
      accentHex: BRAND_ACCENT_HEX,
      commandLink: "nookbar://settings?section=permissions",
      badge: "380pt Helper · 4-Step Welcome",
      title: "On-Demand Permissions, Draggable Helper & 4-Step Welcome",
      shortDescription:
        "NookBar works before any grant; permissions are requested only when needed alongside a 380 pt helper panel carrying a 64 pt app icon you drag straight into System Settings.",
      seoTitle: "On-Demand macOS Permissions & Draggable Helper — NookBar",
      seoDescription:
        "Grant macOS permissions on demand with a draggable System Settings helper panel, a 4-step no-prompt welcome guide, and transparent login launch.",
      heroLead:
        "Zero surprise permission dialogs on first launch. Accessibility, Screen Recording, Location, Bluetooth, and per-app Automation explain their exact purpose before you click Allow….",
      highlights: [
        {
          title: "380 pt PermissionHelperPanel tracks System Settings",
          detail:
            "Sits beside System Settings with a 64 pt draggable app icon, handles a row macOS removed, and offers one-click Restart NookBar.",
        },
        {
          title: "Full divider hiding & Settings with zero permissions",
          detail:
            "Divider collapsing, status menu controls, and Settings run cleanly out of the box even if you click Not Now on every optional grant.",
        },
        {
          title: "Skippable 4-step Welcome & opt-in SMAppService login",
          detail:
            "Resumes cleanly across macOS Quit & Reopen cycles, reopens anytime from Settings › About, and never enables Open at Login without your click.",
        },
      ],
      safetyNote:
        "Permission status checks call strictly non-prompting APIs (AXIsProcessTrusted, CGPreflightScreenCaptureAccess) with zero background nag loops.",
      metrics: [
        { label: "Companion helper", value: "380 pt · 64 pt" },
        { label: "Welcome guide", value: "4 steps" },
        { label: "Unprompted dialogs", value: "0 prompts" },
      ],
      coveredRequirements: [
        "PERM-01",
        "PERM-02",
        "PERM-03",
        "PERM-04",
        "PERM-05",
        "PERM-07",
        "PERM-08",
        "PERM-09",
        "PERM-10",
        "PERM-11",
        "PERM-12",
        "HIDE-30",
        "LOGIN-01",
        "LOGIN-02",
        "ONB-01",
        "ONB-02",
        "ONB-03",
        "ONB-04",
      ],
    },
    {
      slug: "automation-links",
      category: "automation-safety",
      tileLayout: "standard-link",
      sceneKind: "automation-links",
      iconName: "Terminal",
      accentHex: BRAND_ACCENT_HEX,
      commandLink: "nookbar://focus",
      badge: "AppleScript · Shortcuts · URL",
      title: "Unified AppleScript, Shortcuts & nookbar:// Router",
      shortDescription:
        "Drive NookBar from Raycast, Alfred, BetterTouchTool, macOS Shortcuts, and shell workflows through a single hardened CommandRouter with launch queuing.",
      seoTitle: "Automate macOS Menu Bar via AppleScript, Shortcuts & URLs — NookBar",
      seoDescription:
        "Control NookBar from Raycast, Shortcuts, and scripts using its native AppleScript dictionary, App Intents, and nookbar:// deep links routed in one queue.",
      heroLead:
        "Wire your menu bar layout directly into your daily macOS automation launchers with deterministic error codes and redacted logs.",
      highlights: [
        {
          title: "First-class NookBar Suite AppleScript & Shortcuts Intents",
          detail:
            "Toggle zones, open Quick Search, list items, delegate left or secondary clicks by item name, and switch profiles from any macOS workflow.",
        },
        {
          title: "16-command launch hold queue",
          detail:
            "Commands arriving while NookBar starts are queued until the initial menu bar scan completes so early triggers never race or fail.",
        },
        {
          title: "Closed command set & redacted logging",
          detail:
            "CommandRouter executes only predefined enum actions and logs kind, source, and outcome, never profile names, item titles, or raw URLs.",
        },
      ],
      safetyNote:
        "External links and scripts can never create rules, approve shell commands, or bypass Accessibility checks.",
      metrics: [
        { label: "Launch hold queue", value: "16 commands" },
        { label: "Shortcuts App Intents", value: "5 actions" },
        { label: "nookbar:// endpoints", value: "8 commands" },
      ],
      coveredRequirements: [
        "AUTO-01",
        "AUTO-02",
        "AUTO-03",
        "AUTO-04",
        "AUTO-05",
        "AUTO-06",
        "AUTO-07",
        "AUTO-08",
      ],
    },
    {
      slug: "spacing-backup",
      category: "style-layout",
      tileLayout: "quick-modal",
      sceneKind: "spacing-backup",
      iconName: "SlidersHorizontal",
      accentHex: BRAND_ACCENT_HEX,
      badge: "2–16pt Spacing · Clean Backup",
      title: "System Item Spacing & Sanitized Configuration Backup",
      shortDescription:
        "Tune macOS-wide status item spacing (2–16 pt) and selection padding (2–12 pt) to fit more icons beside the notch, and export full backups stripped of machine credentials.",
      seoTitle: "macOS Menu Bar Item Spacing & Sanitized Backup — NookBar",
      seoDescription:
        "Adjust macOS status item spacing within 2–16 pt with a one-click Apple restore, and move settings, profiles and rules with sanitized JSON backups.",
      heroLead:
        "Reclaim valuable space on compact MacBook screens while keeping a one-click path back to Apple's exact factory defaults.",
      highlights: [
        {
          title: "Explicit per-host Spacing (2–16 pt) & Padding (2–12 pt)",
          detail:
            "Writes current-host global keys only when you click Apply Spacing, and deletes both keys cleanly when you click Restore Apple's Spacing.",
        },
        {
          title: "Schema-versioned atomic JSON store (0600 / 0700)",
          detail:
            "Debounces setting saves by 300 ms, repairs loose folder permissions on launch, and quarantines legacy unversioned Draft-2026-11 files.",
        },
        {
          title: "Reset All Settings & Sanitized Export/Import",
          detail:
            "Resetting NookBar leaves host spacing untouched, while cross-Mac backups automatically strip HMAC script signatures on export and import.",
        },
      ],
      safetyNote:
        "Data files live in a mode-0700 Application Support directory written atomically at mode 0600.",
      metrics: [
        { label: "Item spacing range", value: "2 – 16 pt" },
        { label: "Selection padding", value: "2 – 12 pt" },
        { label: "Data file permissions", value: "0600 / 0700" },
      ],
      coveredRequirements: [
        "BAR-08",
        "BAR-09",
        "SETT-03",
        "SETT-04",
        "DATA-01",
        "DATA-02",
        "DATA-04",
        "DATA-05",
      ],
    },
    {
      slug: "crash-safe-scanner",
      category: "automation-safety",
      tileLayout: "standard-link",
      sceneKind: "crash-safe-scanner",
      iconName: "ShieldCheck",
      accentHex: BRAND_ACCENT_HEX,
      badge: "XPC Scanner · Auto-Tuck",
      title: "Isolated NookBarScanner XPC & Detached Divider Auto-Repair",
      shortDescription:
        "Isolates cross-app Accessibility reads inside NookBarScanner XPC (4 apps at once, 1 s at most per scan), enforces DragGuard checks, and tucks an item you drag between Hidden's controls and the icon back into Hidden.",
      seoTitle: "Crash-Safe XPC Menu Bar Scanner & Auto-Repair — NookBar",
      seoDescription:
        "Discover NookBar's two-process architecture: fault-isolated NookBarScanner XPC reads, DragGuard safety, and a careful repair of stranded items.",
      heroLead:
        "A menu bar utility runs from login to shutdown, so NookBar isolates external reads, guards every synthetic event, and repairs its own dividers only while you are at rest.",
      highlights: [
        {
          title: "Event-driven XPC scanner, 4 apps at once (1 s cap)",
          detail:
            "Applies a 100 ms timeout per element and a 500 ms deadline per scan over an XPC connection to its own embedded service, skips suspended WebKit processes and never scans on a timer.",
        },
        {
          title: "DragGuard blocks unsafe synthetic moves",
          detail:
            "Refuses drags whenever Zoom is active, the menu bar is hidden, Mission Control or Spotlight is up, Spaces are switching, or a mouse button is down.",
        },
        {
          title: "Crash recovery & the stranded-item tuck (3 / 10 min)",
          detail:
            "After a crash, the next launch starts with every zone shown (session.lock); an item you drag between Hidden's controls and the icon is tucked into Hidden once, at most 3 times per 10 min.",
        },
      ],
      safetyNote:
        "Unreadable JSON files are preserved alongside up to 5 dated .unreadable backups rather than overwritten.",
      metrics: [
        { label: "Longest scan wait", value: "1 s (4 apps at once)" },
        { label: "After a crash", value: "Every zone shown" },
        { label: "Tuck cap", value: "3 / 10 min" },
      ],
      coveredRequirements: [
        "SCAN-01",
        "SCAN-02",
        "SCAN-03",
        "SCAN-04",
        "SCAN-05",
        "SCAN-06",
        "SCAN-07",
        "SCAN-08",
        "DATA-03",
        "DATA-06",
        "DATA-07",
        "HIDE-23",
        "HIDE-24",
        "HIDE-25",
        "PERF-07",
        "PERF-08",
      ],
    },
    {
      slug: "diagnostics-performance",
      category: "automation-safety",
      tileLayout: "quick-modal",
      sceneKind: "diagnostics-performance",
      iconName: "Activity",
      accentHex: BRAND_ACCENT_HEX,
      commandLink: "nookbar://settings?section=about",
      badge: "≤ 0.3% CPU · 0 Net Sockets",
      title: "Redacted Copy Diagnostics & Idle Budgets",
      shortDescription:
        "make measure budgets of 0.3% idle CPU and one idle wakeup per second, PII-free Copy Diagnostics, a last-hour log export, and no network sockets.",
      seoTitle: "Idle Budgets & Privacy-Redacted Diagnostics — NookBar",
      seoDescription:
        "A 0.3% idle CPU budget, privacy-redacted Copy Diagnostics, a last-hour log export, a 500 ms warm launch budget, and no network sockets.",
      heroLead:
        "NookBar's performance and privacy budgets are checked with make measure and make smoke on the developer's Mac.",
      highlights: [
        {
          title: "Idle budgets: ≤ 0.3% CPU, ≤ 1 wakeup/s, ≤ 24 MB",
          detail:
            "make measure also checks that the status item appears within 500 ms on a warm launch and that a style's fade keeps its frame pace.",
        },
        {
          title: "PII-free Copy Diagnostics & 1-hour OSLogStore export",
          detail:
            "Exports counts, durations, and enum states while redacting all app titles, Wi-Fi SSIDs, usernames, and canary strings verified by make smoke.",
        },
        {
          title: "No network sockets in the app or its XPC service",
          detail:
            "Opens zero network connections: no analytics, no crash uploads, and no background update checks.",
        },
      ],
      safetyNote:
        "Settings › About provides Open Data Folder and Reveal Unreadable File so every local file stays transparent and user-inspectable.",
      metrics: [
        { label: "Idle CPU budget", value: "≤ 0.3%" },
        { label: "Warm status item", value: "≤ 500 ms" },
        { label: "Network connections", value: "None opened by NookBar" },
      ],
      coveredRequirements: [
        "DIAG-01",
        "DIAG-02",
        "DIAG-03",
        "DIAG-04",
        "DIAG-05",
        "DIAG-06",
        "PERF-01",
        "PERF-02",
        "PERF-04",
        "PERF-05",
        "PERF-09",
      ],
    },
  ],
  automationExamples: [
    {
      kind: "URL Scheme",
      code: 'open "nookbar://toggle" && open "nookbar://profile?name=Coding"',
      summary: "Toggle hidden zones or jump straight into your Coding layout from Raycast, Alfred, or shell aliases.",
    },
    {
      kind: "AppleScript",
      code: 'tell application "NookBar" to click item "Wi-Fi" with secondary',
      summary: "Delegate a right-click to any named status item, even while it stays tucked inside Hidden.",
    },
    {
      kind: "Shortcuts",
      code: "Switch Menu Bar Profile → Clean Setup · Open Quick Search",
      summary: "Chain NookBar's native App Intents inside macOS Shortcuts and Focus automations.",
    },
  ],
  ecosystem: ECOSYSTEM_PROJECTS.en,
};
