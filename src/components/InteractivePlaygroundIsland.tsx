import React, { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Search, Sparkles, TriangleAlert } from "lucide-react";
import { NookBarStatusGlyph, type NookBarGlyphStyle } from "./NookBarBrandMark";
import type { Locale } from "../data/schema";
import { normalizeSearchText } from "../lib/search";

export type PlaygroundZoneState =
  | "collapsed"
  | "hidden"
  | "always-hidden"
  | "secondary-bar";

export type PlaygroundDisplayWidth = 1512 | 2560;

export type PlaygroundStylePreset =
  | "macOSLook"
  | "studioCobalt"
  | "obsidianSplit"
  | "frostedPills"
  | "notchStealth"
  | "warmSunset";

export type PlaygroundBackdrop = "dark" | "bright";

export type PlaygroundProfile =
  | "Everyday"
  | "Coding"
  | "Focus Mode"
  | "Clean Setup";

export type BarLayoutMode = "fullBar" | "splitBar" | "pills";

interface RgbaColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

interface PresetSpec {
  readonly id: PlaygroundStylePreset;
  readonly label: string;
  /** The app's own Vietnamese name for the look. */
  readonly labelVi: string;
  readonly layoutMode: BarLayoutMode;
  /** The colour the bar is drawn with here; the contrast readout is computed from it over the backdrop. */
  readonly fill: RgbaColor;
  readonly cssBackground: string;
  readonly defaultBlackout: boolean;
  readonly floatingInset: boolean;
}

export const PLAYGROUND_PRESETS: readonly PresetSpec[] = [
  {
    id: "macOSLook",
    label: "macOS Look",
    labelVi: "Giao diện macOS",
    layoutMode: "fullBar",
    fill: { r: 15, g: 23, b: 42, a: 0.56 },
    cssBackground: "rgba(15, 23, 42, 0.56)",
    defaultBlackout: false,
    floatingInset: false,
  },
  {
    id: "studioCobalt",
    label: "Studio Cobalt",
    labelVi: "Xanh Cobalt Studio",
    layoutMode: "fullBar",
    fill: { r: 0, g: 113, b: 227, a: 0.74 },
    cssBackground:
      "linear-gradient(90deg, rgba(0, 113, 227, 0.82), rgba(14, 116, 204, 0.72))",
    defaultBlackout: false,
    floatingInset: true,
  },
  {
    id: "obsidianSplit",
    label: "Obsidian Split",
    labelVi: "Đen đá tách đôi",
    layoutMode: "splitBar",
    fill: { r: 15, g: 23, b: 42, a: 0.92 },
    cssBackground: "rgba(24, 24, 29, 0.94)",
    defaultBlackout: false,
    floatingInset: true,
  },
  {
    id: "frostedPills",
    label: "Frosted Pills",
    labelVi: "Viên nang mờ",
    layoutMode: "pills",
    fill: { r: 226, g: 232, b: 240, a: 0.24 },
    cssBackground: "rgba(226, 232, 240, 0.22)",
    defaultBlackout: false,
    floatingInset: false,
  },
  {
    id: "notchStealth",
    label: "Notch Stealth",
    labelVi: "Ẩn tai thỏ",
    layoutMode: "fullBar",
    fill: { r: 15, g: 23, b: 42, a: 0.56 },
    cssBackground: "rgba(15, 23, 42, 0.56)",
    defaultBlackout: true,
    floatingInset: false,
  },
  {
    id: "warmSunset",
    label: "Warm Sunset",
    labelVi: "Hoàng hôn ấm",
    layoutMode: "fullBar",
    fill: { r: 199, g: 92, b: 36, a: 0.74 },
    cssBackground:
      "linear-gradient(90deg, rgba(199, 92, 36, 0.78), rgba(138, 51, 36, 0.76))",
    defaultBlackout: false,
    floatingInset: true,
  },
];

const ICON_STYLE_OPTIONS: readonly {
  readonly id: NookBarGlyphStyle;
  readonly label: string;
  readonly labelVi: string;
}[] = [
  { id: "nookbar", label: "Spiral", labelVi: "Xoắn ốc" },
  { id: "chevron", label: "Chevron ‹", labelVi: "Mũi tên ‹" },
  { id: "bolt", label: "Bolt", labelVi: "Tia sét" },
  { id: "sparkles", label: "Sparkles", labelVi: "Lấp lánh" },
];

const ZONE_NAMES_VI: Readonly<Record<SimStatusItem["defaultZone"], string>> = {
  Visible: "Hiện",
  Hidden: "Ẩn",
  "Always Hidden": "Luôn ẩn",
};

const PROFILE_NAMES_VI: Readonly<Record<PlaygroundProfile, string>> = {
  Everyday: "Hằng ngày",
  Coding: "Coding",
  "Focus Mode": "Chế độ tập trung",
  "Clean Setup": "Dọn gọn",
};

/** Focus Mode keeps only these on the bar, inside the zone rules. */
const FOCUS_ITEMS: ReadonlySet<string> = new Set(["wifi", "battery"]);

interface SimStatusItem {
  readonly id: string;
  readonly shortLabel: string;
  readonly fullTitleVi: string;
  readonly fullTitleEn: string;
  readonly bundleId: string;
  readonly group: "dev" | "system";
  readonly defaultZone: "Visible" | "Hidden" | "Always Hidden";
  readonly codingVisible: boolean;
}

const SIM_ITEMS: readonly SimStatusItem[] = [
  {
    id: "wifi",
    shortLabel: "Wi-Fi",
    fullTitleVi: "Điều hướng Wi-Fi & Mạng nội bộ",
    fullTitleEn: "Wi-Fi & Local Network Routing",
    bundleId: "com.apple.controlcenter.wifi",
    group: "system",
    defaultZone: "Visible",
    codingVisible: true,
  },
  {
    id: "battery",
    shortLabel: "🔋",
    fullTitleVi: "Pin & Nguồn sạc MagSafe",
    fullTitleEn: "Battery & Power Adapter",
    bundleId: "com.apple.controlcenter.battery",
    group: "system",
    defaultZone: "Visible",
    codingVisible: true,
  },
  {
    id: "docker",
    shortLabel: "Docker",
    fullTitleVi: "Docker Desktop Engine",
    fullTitleEn: "Docker Desktop Engine",
    bundleId: "com.docker.docker",
    group: "dev",
    defaultZone: "Hidden",
    codingVisible: true,
  },
  {
    id: "vpn",
    shortLabel: "Tailscale",
    fullTitleVi: "Điều hướng VPN Tailscale",
    fullTitleEn: "Tailscale Mesh VPN",
    bundleId: "io.tailscale.ipn.macos",
    group: "dev",
    defaultZone: "Hidden",
    codingVisible: true,
  },
  {
    id: "1password",
    shortLabel: "1P",
    fullTitleVi: "Kho khoá 1Password",
    fullTitleEn: "1Password Vault",
    bundleId: "com.1password.1password",
    group: "system",
    defaultZone: "Hidden",
    codingVisible: false,
  },
  {
    id: "timemachine",
    shortLabel: "TM",
    fullTitleVi: "Sao lưu Time Machine",
    fullTitleEn: "Time Machine Backup",
    bundleId: "com.apple.backupd-helper",
    group: "system",
    defaultZone: "Always Hidden",
    codingVisible: false,
  },
];

function channelToLinear(channel255: number): number {
  const s = channel255 / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(r: number, g: number, b: number): number {
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

export function evaluatePlaygroundContrast(
  presetId: PlaygroundStylePreset,
  backdrop: PlaygroundBackdrop,
  notchBlackout = false,
): {
  readonly ratio: number;
  readonly warnsLowContrast: boolean;
} {
  const preset =
    PLAYGROUND_PRESETS.find((p) => p.id === presetId) ?? PLAYGROUND_PRESETS[0]!;

  const backdropRgb =
    backdrop === "bright"
      ? { r: 242, g: 245, b: 250 }
      : { r: 14, g: 18, b: 28 };

  const activeFill: RgbaColor = notchBlackout
    ? { r: 9, g: 9, b: 11, a: 0.98 }
    : preset.fill;

  const compR = activeFill.r * activeFill.a + backdropRgb.r * (1 - activeFill.a);
  const compG = activeFill.g * activeFill.a + backdropRgb.g * (1 - activeFill.a);
  const compB = activeFill.b * activeFill.a + backdropRgb.b * (1 - activeFill.a);

  const bgLum = relativeLuminance(compR, compG, compB);
  const iconLum = relativeLuminance(248, 250, 252);
  const lighter = Math.max(bgLum, iconLum);
  const darker = Math.min(bgLum, iconLum);
  const ratio = Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));

  return {
    ratio,
    warnsLowContrast: ratio < 3.0,
  };
}

export interface InteractivePlaygroundIslandProps {
  readonly locale: Locale;
}

/**
 * Which simulated items the bar shows: the zone rules first, then the profile. A profile only narrows what the zones
 * show, except Coding, which keeps its items on the bar; Clean Setup leaves everything in Always Hidden
 * (r1-web-islands-12).
 */
export function playgroundVisibleItemIds(opts: {
  readonly profile: PlaygroundProfile;
  readonly zoneState: PlaygroundZoneState;
  readonly displayWidth: PlaygroundDisplayWidth;
}): readonly string[] {
  const { profile, zoneState, displayWidth } = opts;
  const roomHoldOpen = displayWidth === 2560 && zoneState === "collapsed";
  const shownByZones = (item: SimStatusItem): boolean => {
    if (item.defaultZone === "Visible") return true;
    if (item.defaultZone === "Hidden") {
      return zoneState === "hidden" || zoneState === "always-hidden" || roomHoldOpen;
    }
    return zoneState === "always-hidden";
  };
  return SIM_ITEMS.filter((item) => {
    if (profile === "Clean Setup") return zoneState === "always-hidden";
    if (profile === "Focus Mode") return FOCUS_ITEMS.has(item.id) && shownByZones(item);
    if (profile === "Coding" && item.codingVisible) return true;
    return shownByZones(item);
  }).map((item) => item.id);
}

export const InteractivePlaygroundIsland: React.FC<
  InteractivePlaygroundIslandProps
> = ({ locale }) => {
  const isVi = locale === "vi";
  const t = (vi: string, en: string) => (isVi ? vi : en);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const focusSearchOnOpen = useRef(false);
  const [zoneState, setZoneState] = useState<PlaygroundZoneState>("hidden");
  const [displayWidth, setDisplayWidth] =
    useState<PlaygroundDisplayWidth>(1512);
  const [presetId, setPresetId] =
    useState<PlaygroundStylePreset>("studioCobalt");
  const [iconStyle, setIconStyle] = useState<NookBarGlyphStyle>("nookbar");
  const [springTick, setSpringTick] = useState(0);
  const [notchBlackout, setNotchBlackout] = useState(false);
  const [backdrop, setBackdrop] = useState<PlaygroundBackdrop>("dark");
  // null: the keys are removed and macOS uses its own spacing, as Restore Apple's Spacing does (BAR-09).
  const [spacingPt, setSpacingPt] = useState<number | null>(null);
  const [profile, setProfile] = useState<PlaygroundProfile>("Everyday");
  const [shelfGroup, setShelfGroup] = useState<"all" | "dev">("all");
  const [shelfShowAlwaysHidden, setShelfShowAlwaysHidden] = useState(false);
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSearchId, setSelectedSearchId] = useState("wifi");
  const [liveFeedback, setLiveFeedback] = useState<string>("");

  const activePreset =
    PLAYGROUND_PRESETS.find((p) => p.id === presetId) ?? PLAYGROUND_PRESETS[1]!;
  const effectiveBlackout = notchBlackout && displayWidth === 1512;

  const selectPreset = (preset: PresetSpec) => {
    setPresetId(preset.id);
    setNotchBlackout(preset.defaultBlackout);
  };

  const handleStatusIconToggle = () => {
    const nextState: PlaygroundZoneState =
      zoneState === "hidden" ? "collapsed" : "hidden";
    setZoneState(nextState);
    setSpringTick((prev) => prev + 1);
    setLiveFeedback(
      nextState === "collapsed"
        ? t("Đã thu gọn: các mục Ẩn gấp sau biểu tượng NookBar", "Collapsed: Hidden items fold behind NookBar's icon")
        : t("Đã mở vùng Ẩn", "Hidden zone shown"),
    );
  };

  const contrast = useMemo(
    () => evaluatePlaygroundContrast(presetId, backdrop, effectiveBlackout),
    [presetId, backdrop, effectiveBlackout],
  );

  const visibleItems = useMemo(() => {
    const ids = new Set(playgroundVisibleItemIds({ profile, zoneState, displayWidth }));
    return SIM_ITEMS.filter((item) => ids.has(item.id));
  }, [displayWidth, profile, zoneState]);

  const shelfItems = useMemo(
    () =>
      SIM_ITEMS.filter((item) => {
        if (item.defaultZone === "Visible") return false;
        if (item.defaultZone === "Always Hidden" && !shelfShowAlwaysHidden) {
          return false;
        }
        return shelfGroup === "all" || item.group === "dev";
      }),
    [shelfGroup, shelfShowAlwaysHidden],
  );

  const matchedSearchItems = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    if (!q) return SIM_ITEMS;
    return SIM_ITEMS.filter((item) =>
      normalizeSearchText(
        `${item.shortLabel} ${item.fullTitleVi} ${item.fullTitleEn} ${item.bundleId}`,
      ).includes(q),
    );
  }, [searchQuery]);

  const inspectedItem = useMemo(
    () =>
      matchedSearchItems.find((item) => item.id === selectedSearchId) ??
      matchedSearchItems[0] ??
      null,
    [matchedSearchItems, selectedSearchId],
  );

  const triggerItemAction = (
    item: SimStatusItem,
    clickKind: "open" | "secondary",
  ) => {
    const title = isVi ? item.fullTitleVi : item.fullTitleEn;
    setLiveFeedback(
      clickKind === "open"
        ? t(`Mở menu → ${title}`, `Open Menu → ${title}`)
        : t(`Chuột phải → ${title}`, `Right-Click → ${title}`),
    );
  };

  // Closing returns focus to the Quick Search button, so the next Tab starts from the playground (r1-web-islands-7).
  const closeQuickSearch = () => {
    setIsQuickSearchOpen(false);
    setSearchQuery("");
    toggleRef.current?.focus();
  };

  const openQuickSearch = () => {
    focusSearchOnOpen.current = true;
    setIsQuickSearchOpen(true);
  };

  useEffect(() => {
    if (isQuickSearchOpen && focusSearchOnOpen.current) {
      focusSearchOnOpen.current = false;
      searchInputRef.current?.focus();
    }
  }, [isQuickSearchOpen]);

  const handlePanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeQuickSearch();
    }
  };

  // ⌘⇧Space toggles the simulated Quick Search while focus is inside the playground, as the on-screen hint says.
  const handlePlaygroundKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.code !== "Space" || !e.metaKey || !e.shiftKey) return;
    e.preventDefault();
    if (isQuickSearchOpen) {
      closeQuickSearch();
    } else {
      openQuickSearch();
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (matchedSearchItems.length === 0) return;

    const curIndex = Math.max(
      0,
      matchedSearchItems.findIndex((i) => i.id === inspectedItem?.id),
    );

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = matchedSearchItems[(curIndex + 1) % matchedSearchItems.length]!;
      setSelectedSearchId(next.id);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev =
        matchedSearchItems[
          (curIndex - 1 + matchedSearchItems.length) % matchedSearchItems.length
        ]!;
      setSelectedSearchId(prev.id);
    } else if (e.key === "Enter" && inspectedItem) {
      e.preventDefault();
      triggerItemAction(inspectedItem, e.altKey ? "secondary" : "open");
    }
  };

  const isSplit = activePreset.layoutMode === "splitBar" && !effectiveBlackout;
  const isPills = activePreset.layoutMode === "pills" && !effectiveBlackout;
  const hasFloatingBar =
    activePreset.floatingInset && !isSplit && !effectiveBlackout;
  const isZoneExpanded = zoneState !== "collapsed";

  return (
    <div
      data-testid="interactive-playground"
      onKeyDown={handlePlaygroundKeyDown}
      className="swb-midnight-theater rounded-[32px] p-4 text-white sm:p-10"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#7CC0FF]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t("Bàn thử thanh menu trực tiếp", "Live Menu Bar Studio")}
            </span>
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-balance text-white sm:text-4xl">
            {isVi
              ? "Chạm thử biểu tượng NookBar, xem viên nang Tách đôi thanh co giãn và thử Tìm nhanh hai ngăn"
              : "Click NookBar's live icon, morph Split Bar capsules, and test Quick Search"}
          </h2>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            ref={toggleRef}
            data-testid="pg-quick-search-toggle"
            aria-expanded={isQuickSearchOpen}
            aria-controls="pg-quick-search-panel"
            onClick={() => {
              if (isQuickSearchOpen) {
                closeQuickSearch();
              } else {
                openQuickSearch();
              }
            }}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 font-mono text-xs font-semibold whitespace-nowrap transition ${
              isQuickSearchOpen
                ? "border-transparent bg-[#0071E3] text-white shadow-[0_0_20px_rgba(0,113,227,0.45)]"
                : "border-white/16 bg-white/8 text-white hover:border-[#7CC0FF]/60 hover:bg-white/14"
            }`}
          >
            <Search aria-hidden="true" className="h-3 w-3" />
            <span>⌘⇧Space</span>
            <span className="sr-only">{t(" Tìm nhanh", " Quick Search")}</span>
          </button>

          <div className="inline-flex h-8 items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3.5 font-mono text-xs whitespace-nowrap text-zinc-300">
            <span>WCAG</span>
            <strong
              className={
                contrast.warnsLowContrast ? "text-amber-300" : "text-[#7CC0FF]"
              }
            >
              {contrast.ratio}:1
            </strong>
          </div>
        </div>
      </div>

      {/* Photorealistic MacBook Screen Canvas with Live Menu Bar + Nook Shelf + 2-Pane Quick Search */}
      <div className="swb-notch-shell mt-7 overflow-hidden rounded-[26px] p-1.5 sm:p-2">
        <div
          className={`relative flex min-h-[268px] flex-col justify-between overflow-hidden rounded-[20px] border transition sm:min-h-[312px] ${
            backdrop === "bright"
              ? "swb-tahoe-bright-wallpaper border-black/[0.06] text-[#1d1d1f]"
              : "swb-tahoe-dark-wallpaper border-black/20 text-white"
          }`}
        >
          {/* Top Simulated macOS 26 & 27 Menu Bar */}
          <div>
            <div
              data-testid="pg-simulated-menubar"
              data-display-width={String(displayWidth)}
              data-layout-mode={activePreset.layoutMode}
              data-spacing-pt={spacingPt === null ? "default" : String(spacingPt)}
              data-profile={profile}
              data-zone-state={zoneState}
              data-notch-blackout={String(effectiveBlackout)}
              style={{
                background: effectiveBlackout
                  ? "#09090B"
                  : isSplit
                    ? "transparent"
                    : activePreset.cssBackground,
              }}
              className={`swb-capsule-morph relative flex min-h-[38px] items-center justify-between gap-2 overflow-hidden px-2.5 py-1 text-xs whitespace-nowrap text-white sm:px-4 ${
                hasFloatingBar
                  ? "mx-1.5 mt-1.5 rounded-xl border border-white/20 shadow-lg backdrop-blur-md sm:mx-2"
                  : ""
              }`}
            >
              {/* Left App Menu Cluster */}
              <div
                className={`swb-capsule-morph flex shrink-0 items-center gap-2 font-semibold sm:gap-3 ${
                  isSplit
                    ? "mt-1 rounded-full border border-white/15 bg-[#121318]/95 px-2.5 py-1 shadow-lg sm:px-3.5"
                    : ""
                }`}
              >
                <span aria-hidden="true" className="text-[13px]">●</span>
                <span className="hidden font-bold sm:inline">Xcode</span>
                <span className="hidden opacity-80 md:inline">
                  {isVi ? "Tệp" : "File"}
                </span>
                <span className="hidden opacity-80 md:inline">
                  {isVi ? "Xem" : "View"}
                </span>
              </div>

              {/* Center Notch / External 5K Indicator */}
              {displayWidth === 1512 ? (
                <div className="flex shrink-0 items-center gap-2">
                  <div className="flex items-center justify-center gap-1.5 rounded-b-xl bg-[#000000] px-3 py-1 font-mono text-[9.5px] text-zinc-200 shadow-md sm:gap-2 sm:px-4 sm:text-[10px]">
                    <span className="h-2 w-2 rounded-full bg-[#1e3a8a] ring-1 ring-white/20" />
                    <span className="hidden sm:inline">{t("TAI THỎ", "NOTCH")}</span>
                  </div>
                  <span className="hidden rounded-full border border-[#3898FF]/50 bg-[#0071E3]/28 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#9BD0FF] md:inline-flex">
                    {t("Đệm 48 pt (tuỳ chọn)", "48 pt clearance (optional)")}
                  </span>
                </div>
              ) : (
                <div className="shrink-0 rounded-full border border-[#3898FF]/50 bg-[#0071E3]/28 px-2 py-0.5 font-mono text-[9.5px] font-bold text-[#9BD0FF] sm:px-2.5 sm:text-[10px]">
                  <span className="sm:hidden">2560 pt</span>
                  <span className="hidden sm:inline">{t("2560 pt · Ẩn vẫn hiện khi còn chỗ", "2560 pt · Hidden shown while it fits")}</span>
                </div>
              )}

              {/* Right Status Items + Interactive NookBar Status Item */}
              <div
                style={{ gap: `${spacingPt ?? 8}px` }}
                className={`swb-capsule-morph flex shrink-0 items-center ${
                  isSplit
                    ? "mt-1 rounded-full border border-white/15 bg-[#121318]/95 px-2.5 py-1 shadow-lg sm:px-3.5"
                    : ""
                }`}
              >
                {visibleItems.map((item) => {
                  const hideOnCompactMobile =
                    item.id === "battery" ||
                    item.id === "vpn" ||
                    item.id === "1password";
                  return (
                    <span
                      key={item.id}
                      className={`font-medium tracking-tight whitespace-nowrap ${
                        hideOnCompactMobile ? "hidden sm:inline" : ""
                      } ${
                        isPills
                          ? "rounded-full border border-white/25 bg-white/16 px-2 py-0.5 backdrop-blur-xs"
                          : ""
                      }`}
                    >
                      {item.shortLabel}
                    </span>
                  );
                })}

                <button
                  type="button"
                  data-testid="pg-status-icon-button"
                  aria-label={
                    isVi
                      ? "Đóng hoặc mở vùng ẩn NookBar"
                      : "Toggle NookBar Hidden zone"
                  }
                  aria-pressed={isZoneExpanded}
                  onClick={handleStatusIconToggle}
                  className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 font-mono text-[10px] font-bold transition ${
                    isZoneExpanded
                      ? "bg-[#0071E3] text-white ring-1 ring-[#7CC0FF]/60"
                      : "bg-white/16 text-white ring-1 ring-white/25 hover:bg-white/25"
                  }`}
                >
                  <span
                    key={springTick}
                    className="swb-icon-spring inline-flex items-center"
                  >
                    <NookBarStatusGlyph
                      style={iconStyle}
                      expanded={isZoneExpanded}
                      size={13}
                    />
                  </span>
                </button>

                <span className="font-mono text-[11px] font-semibold sm:text-xs">
                  09:41
                </span>
              </div>
            </div>

            {/* Floating Studio Neutral Nook Shelf Panel (16 pt corners + Group Filter + Always Hidden expand) */}
            {zoneState === "secondary-bar" && (
              <div
                data-testid="pg-secondary-bar-panel"
                className="swb-shelf-enter mx-3 mt-2 flex flex-wrap items-center justify-between gap-2.5 rounded-[16px] border border-white/20 bg-zinc-900/92 px-3.5 py-2.5 text-xs text-zinc-100 shadow-2xl backdrop-blur-xl sm:mx-4 sm:px-4"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-mono text-[11px] font-semibold text-[#7CC0FF]">
                    Nook Shelf
                  </span>
                  <button
                    type="button"
                    data-testid="pg-shelf-filter-all"
                    aria-pressed={shelfGroup === "all"}
                    onClick={() => setShelfGroup("all")}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      shelfGroup === "all"
                        ? "border-transparent bg-[#0071E3] text-white"
                        : "border-transparent bg-white/10 text-zinc-300 hover:text-white"
                    }`}
                  >
                    {t("Tất cả", "All")}
                  </button>
                  <button
                    type="button"
                    data-testid="pg-shelf-filter-dev"
                    aria-pressed={shelfGroup === "dev"}
                    onClick={() => setShelfGroup("dev")}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      shelfGroup === "dev"
                        ? "border-transparent bg-[#0071E3] text-white"
                        : "border-transparent bg-white/10 text-zinc-300 hover:text-white"
                    }`}
                  >
                    Dev · 2
                  </button>
                  <button
                    type="button"
                    data-testid="pg-shelf-always-hidden"
                    aria-pressed={shelfShowAlwaysHidden}
                    onClick={() => setShelfShowAlwaysHidden((prev) => !prev)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      shelfShowAlwaysHidden
                        ? "border-[#7CC0FF]/60 bg-white/18 text-white"
                        : "border-white/15 bg-transparent text-zinc-300 hover:text-white"
                    }`}
                  >
                    {t("+ Luôn ẩn", "+ Always Hidden")}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {shelfItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`pg-shelf-item-${item.id}`}
                      onClick={() => triggerItemAction(item, "open")}
                      className="rounded-lg border border-white/12 bg-white/12 px-2.5 py-1 font-semibold text-white transition hover:border-[#7CC0FF]/60 hover:bg-[#0071E3]"
                    >
                      {item.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Center Floating ⌘⇧Space 2-Pane 680 pt Quick Search Palette */}
          {isQuickSearchOpen ? (
            <div
              id="pg-quick-search-panel"
              data-testid="pg-quick-search-panel"
              onKeyDown={handlePanelKeyDown}
              className="swb-search-enter mx-auto my-3.5 w-[94%] max-w-[680px] overflow-hidden rounded-[16px] border border-white/18 bg-zinc-900/93 text-white shadow-2xl backdrop-blur-xl"
            >
              {/* Search Header Bar */}
              <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-inset focus-within:ring-[#3898FF]">
                <Search aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#7CC0FF]" />
                <input
                  ref={searchInputRef}
                  type="search"
                  data-testid="pg-search-input"
                  aria-label={t("Tìm mục trên thanh menu", "Search menu bar items")}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={matchedSearchItems.length > 0}
                  aria-controls="pg-search-results"
                  aria-activedescendant={
                    inspectedItem ? `pg-search-option-${inspectedItem.id}` : undefined
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={
                    isVi
                      ? "Tìm biểu tượng thanh menu không dấu (vd: dieu huong, docker)..."
                      : "Search menu bar items (accent-insensitive, e.g. tailscale, wifi)..."
                  }
                  className="w-full bg-transparent text-xs text-white placeholder:text-zinc-400 outline-hidden"
                />
                <button
                  type="button"
                  data-testid="pg-quick-search-esc"
                  aria-label={t("Đóng Tìm nhanh (esc)", "Close Quick Search (esc)")}
                  onClick={closeQuickSearch}
                  className="shrink-0 rounded-md border border-white/15 bg-white/8 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-300 transition hover:bg-white/16 hover:text-white"
                >
                  esc
                </button>
              </div>

              {/* 2-Pane Body: 380 pt Vertical List + 1 pt Divider + 299 pt QuickSearchInspectorView */}
              <div className="grid sm:grid-cols-[1.27fr_1fr]">
                {/* fx-10: the rows are a listbox the search field drives: arrows move the selected option, which
                    assistive tech reads through aria-activedescendant, and the count is announced as it changes. */}
                <span role="status" data-testid="pg-search-count" className="sr-only">
                  {searchQuery.trim() === ""
                    ? ""
                    : matchedSearchItems.length === 0
                      ? t("Không có mục nào khớp", "No matching items")
                      : t(`${matchedSearchItems.length} kết quả`, `${matchedSearchItems.length} results`)}
                </span>
                <div
                  id="pg-search-results"
                  data-testid="pg-search-results"
                  role={matchedSearchItems.length > 0 ? "listbox" : undefined}
                  aria-label={t("Kết quả tìm", "Search results")}
                  className="flex max-h-[140px] flex-col gap-1 overflow-y-auto border-b border-white/10 p-2 sm:max-h-[208px] sm:border-b-0 sm:border-r"
                >
                  {matchedSearchItems.length === 0 ? (
                    <div
                      data-testid="pg-search-empty"
                      className="px-2.5 py-5 text-center text-[11px] text-zinc-400"
                    >
                      {t("Không có mục nào khớp", "No matching items")}
                    </div>
                  ) : (
                    matchedSearchItems.map((item) => {
                      const isSelected = inspectedItem?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          id={`pg-search-option-${item.id}`}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          tabIndex={-1}
                          data-testid={`pg-search-row-${item.id}`}
                          onClick={() => setSelectedSearchId(item.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11.5px] transition ${
                            isSelected
                              ? "bg-[#0071E3] font-semibold text-white"
                              : "text-zinc-200 hover:bg-white/8"
                          }`}
                        >
                          <span className="truncate">
                            {isVi ? item.fullTitleVi : item.fullTitleEn}
                          </span>
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9.5px] whitespace-nowrap ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-white/10 text-zinc-300"
                            }`}
                          >
                            {item.shortLabel}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Right-Hand 299 pt QuickSearchInspectorView */}
                <div
                  data-testid="pg-search-inspector"
                  className="flex flex-col justify-between gap-2.5 bg-white/[0.03] p-3 text-[11px]"
                >
                  {inspectedItem ? (
                    <>
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex min-w-0 items-center gap-1.5 font-bold text-white">
                            <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md bg-white/14 px-1.5 font-mono text-[10px] whitespace-nowrap">
                              {inspectedItem.shortLabel}
                            </span>
                            <span className="truncate">
                              {isVi
                                ? inspectedItem.fullTitleVi
                                : inspectedItem.fullTitleEn}
                            </span>
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[9.5px] text-zinc-400">
                          <span className="shrink-0 rounded bg-[#0071E3]/25 px-1.5 py-0.5 whitespace-nowrap text-[#8BC8FF]">
                            {isVi ? ZONE_NAMES_VI[inspectedItem.defaultZone] : inspectedItem.defaultZone}
                          </span>
                          <span className="truncate">
                            {inspectedItem.bundleId}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="pg-inspector-open"
                          onClick={() => triggerItemAction(inspectedItem, "open")}
                          className="rounded-lg border border-transparent bg-[#0071E3] px-2.5 py-1 font-semibold whitespace-nowrap text-white transition hover:bg-[#005BB5]"
                        >
                          {t("Mở menu", "Open Menu")}
                        </button>
                        <button
                          type="button"
                          data-testid="pg-inspector-right-click"
                          onClick={() =>
                            triggerItemAction(inspectedItem, "secondary")
                          }
                          className="rounded-lg border border-white/16 bg-white/8 px-2.5 py-1 font-medium whitespace-nowrap text-zinc-200 transition hover:bg-white/16 hover:text-white"
                        >
                          {t("Chuột phải", "Right-Click")}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="py-4 text-center text-[11px] text-zinc-400">
                      {t("Chưa chọn mục nào", "No item selected")}
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Search Footer Shortcuts Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/25 px-3.5 py-1.5 font-mono text-[10px] text-zinc-400">
                <span>{t("↩ Mở   ⌥↩ Chuột phải   ↑↓ Chọn", "↩ Open   ⌥↩ Right-click   ↑↓ Select")}</span>
                <span className="hidden sm:inline">{t("680 pt · không lưu lịch sử tìm kiếm", "680 pt · no search history kept")}</span>
              </div>
            </div>
          ) : (
            <div className="mx-auto my-6 flex flex-col items-center gap-2 text-center">
              <button
                type="button"
                data-testid="pg-quick-search-reopen"
                onClick={openQuickSearch}
                className="rounded-full border border-white/25 bg-zinc-900/80 px-4 py-1.5 font-mono text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-[#7CC0FF] hover:bg-[#0071E3]"
              >
                {t("Mở lại Tìm nhanh hai ngăn (⌘⇧Space)", "Reopen two-pane Quick Search (⌘⇧Space)")}
              </button>
            </div>
          )}

          {/* Bottom Status Strip: Live Action Feedback + WCAG < 3:1 Contrast Warning */}
          <div className="mx-3 mb-2.5 flex flex-col gap-2 sm:mx-4">
            <div
              data-testid="pg-live-feedback"
              className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-zinc-950/65 px-3 py-1.5 font-mono text-[10.5px] text-zinc-200 backdrop-blur-md"
            >
              <span role="status" data-testid="pg-feedback-status" className="truncate">
                {liveFeedback ||
                  (isVi
                    ? "Sẵn sàng: Bấm biểu tượng NookBar cạnh 09:41 hoặc uỷ quyền click trong Tìm nhanh"
                    : "Ready: Click NookBar's icon beside 09:41 or delegate clicks in Quick Search")}
              </span>
              {/* fx-13: zinc-200 stays above 4.5:1 on this strip over the bright backdrop too; the light blue did not. */}
              <span className="shrink-0 font-semibold">{t("Không dùng mạng", "No network")}</span>
            </div>

            {contrast.warnsLowContrast && (
              <div
                data-testid="pg-contrast-warning"
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-amber-500/45 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-950"
              >
                <TriangleAlert aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  {isVi
                    ? `Cảnh báo tương phản WCAG (${contrast.ratio}:1 < 3:1): biểu tượng trắng khó đọc trên lớp phủ này và nền sáng.`
                    : `WCAG contrast warning (${contrast.ratio}:1 < 3:1): white icons are hard to read on this fill over a bright backdrop.`}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sleek Dark-Titanium Segmented Control Deck */}
      <div className="mt-5 grid gap-3 lg:grid-cols-12">
        {/* Zones + Profiles */}
        <div className="swb-dark-pod flex flex-col justify-start gap-4 rounded-2xl p-4 lg:col-span-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {isVi ? "Phân vùng hiển thị" : "Active Zone"}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(
                [
                  ["collapsed", t("Thu gọn", "Collapsed")],
                  ["hidden", t("Ẩn", "Hidden")],
                  ["always-hidden", t("Luôn ẩn", "Always Hidden")],
                  ["secondary-bar", "Nook Shelf"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  data-testid={`pg-zone-${id}`}
                  aria-pressed={zoneState === id}
                  onClick={() => {
                    setZoneState(id);
                    setSpringTick((prev) => prev + 1);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    zoneState === id
                      ? "border-transparent bg-white text-[#090B10] shadow-xs"
                      : "border-white/12 bg-white/[0.06] text-zinc-300 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {t("Hồ sơ", "Profiles")}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(
                ["Everyday", "Coding", "Focus Mode", "Clean Setup"] as const
              ).map((prof) => (
                <button
                  key={prof}
                  type="button"
                  data-testid={`pg-profile-${prof}`}
                  aria-pressed={profile === prof}
                  onClick={() => setProfile(prof)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    profile === prof
                      ? "border-transparent bg-[#0071E3] text-white"
                      : "border-white/12 bg-white/[0.06] text-zinc-300 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  {isVi ? PROFILE_NAMES_VI[prof] : prof}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 6 StylePresets + 4 Status Icon Styles + Notch Blackout */}
        <div className="swb-dark-pod flex flex-col justify-start gap-4 rounded-2xl p-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {t("Kiểu dáng (6)", "Looks (6)")}
              </span>
              <button
                type="button"
                data-testid="pg-notch-blackout"
                disabled={displayWidth !== 1512}
                aria-pressed={effectiveBlackout}
                onClick={() => setNotchBlackout((prev) => !prev)}
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] whitespace-nowrap transition disabled:opacity-40 ${
                  effectiveBlackout
                    ? "border-transparent bg-white font-bold text-[#090B10]"
                    : "border-white/14 bg-white/[0.06] text-zinc-300 hover:text-white"
                }`}
              >
                {t("Phủ đen tai thỏ", "Black Out Notch")}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PLAYGROUND_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`pg-preset-${preset.id}`}
                  aria-pressed={presetId === preset.id}
                  onClick={() => selectPreset(preset)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                    presetId === preset.id
                      ? "border-transparent bg-white text-[#090B10]"
                      : "border-white/12 bg-white/[0.06] text-zinc-300 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  {isVi ? preset.labelVi : preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {isVi ? "Biểu tượng thanh menu" : "Status Icon Style"}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ICON_STYLE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`pg-icon-style-${opt.id}`}
                  aria-pressed={iconStyle === opt.id}
                  onClick={() => {
                    setIconStyle(opt.id);
                    setSpringTick((prev) => prev + 1);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                    iconStyle === opt.id
                      ? "border-transparent bg-[#0071E3] text-white"
                      : "border-white/12 bg-white/[0.06] text-zinc-300 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  <NookBarStatusGlyph style={opt.id} size={12} />
                  <span>{isVi ? opt.labelVi : opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Display, Backdrop & Spacing */}
        <div className="swb-dark-pod flex flex-col justify-start gap-4 rounded-2xl p-4 lg:col-span-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {isVi ? "Màn hình & Nền" : "Display & Backdrop"}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                data-testid="pg-display-1512"
                aria-pressed={displayWidth === 1512}
                onClick={() => setDisplayWidth(1512)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  displayWidth === 1512
                    ? "border-transparent bg-white text-[#090B10]"
                    : "border-white/12 bg-white/[0.06] text-zinc-300 hover:text-white"
                }`}
              >
                {t("1512 pt có tai thỏ", "1512 pt notch")}
              </button>
              <button
                type="button"
                data-testid="pg-display-2560"
                aria-pressed={displayWidth === 2560}
                onClick={() => setDisplayWidth(2560)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  displayWidth === 2560
                    ? "border-transparent bg-white text-[#090B10]"
                    : "border-white/12 bg-white/[0.06] text-zinc-300 hover:text-white"
                }`}
              >
                {t("2560 pt ngoài", "2560 pt external")}
              </button>
              <button
                type="button"
                data-testid="pg-backdrop-dark"
                aria-pressed={backdrop === "dark"}
                onClick={() => setBackdrop("dark")}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  backdrop === "dark"
                    ? "border-transparent bg-[#0071E3] text-white"
                    : "border-white/12 bg-white/[0.06] text-zinc-300 hover:text-white"
                }`}
              >
                {t("Tối", "Dark")}
              </button>
              <button
                type="button"
                data-testid="pg-backdrop-bright"
                aria-pressed={backdrop === "bright"}
                onClick={() => setBackdrop("bright")}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  backdrop === "bright"
                    ? "border-transparent bg-[#0071E3] text-white"
                    : "border-white/12 bg-white/[0.06] text-zinc-300 hover:text-white"
                }`}
              >
                {t("Sáng", "Bright")}
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
              <span data-testid="pg-spacing-readout">
                {spacingPt === null
                  ? t("Khoảng cách: mặc định của macOS", "Spacing: macOS default")
                  : t(`Khoảng cách: ${spacingPt} pt`, `Spacing: ${spacingPt} pt`)}
              </span>
              <button
                type="button"
                data-testid="pg-spacing-reset"
                onClick={() => setSpacingPt(null)}
                className="inline-flex items-center gap-1 rounded-full border border-white/14 bg-white/[0.06] px-2 py-0.5 text-[10.5px] text-zinc-300 hover:bg-white/12 hover:text-white"
              >
                <RotateCcw aria-hidden="true" className="h-2.5 w-2.5" />
                <span>{t("Khôi phục khoảng cách của Apple", "Restore Apple's Spacing")}</span>
              </button>
            </div>
            <input
              type="range"
              data-testid="pg-spacing-slider"
              min={2}
              max={16}
              value={spacingPt ?? 8}
              aria-label={t("Khoảng cách giữa các mục", "Item Spacing")}
              onChange={(e) => setSpacingPt(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer accent-[#3898FF]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
