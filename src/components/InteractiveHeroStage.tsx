import React, { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FeatureItem, FeatureSlug, Locale } from "../data/schema";
import type {
  StageDisplayMode,
  StageSurfaceLook,
} from "../remotion/NookBarMotionScene";
import { RemotionPreviewCard } from "./RemotionPreviewCard";

/** The slice of a feature the stage shows: the page passes its own language's slice, nothing more (R10). */
export type HeroStageFeature = Pick<FeatureItem, "slug" | "shortDescription">;

export interface InteractiveHeroStageProps {
  readonly locale: Locale;
  /** Caption of the overview reel (the page's hero subheadline). */
  readonly overviewCaption: string;
  readonly openDetailLabel: string;
  readonly features: readonly HeroStageFeature[];
}

interface HeroTabItem {
  readonly id: string;
  readonly variant: "hero" | "feature";
  readonly sceneKind: FeatureSlug;
  readonly label: string;
  readonly caption: string;
  readonly href: string;
}

const SHORT_LABELS_VI: Readonly<Record<FeatureSlug, string>> = {
  "zones-spanning": "3 Phân vùng",
  "retina-zone-wells": "Khay Retina",
  "notch-displays": "Tai thỏ & màn hình",
  "secondary-bar": "Thanh phụ",
  "quick-search": "Quick Search",
  "global-shortcuts": "Phím tắt",
  "menu-bar-style": "Kiểu thanh menu",
  "spacers-groups-widgets": "Nhóm & khoảng trống",
  "profiles-focus": "Hồ sơ",
  "smart-rules": "Quy tắc thông minh",
  "pointer-gestures": "Cử chỉ vuốt",
  "permissions-onboarding": "Trợ lý quyền",
  "automation-links": "Tự động hoá",
  "spacing-backup": "Khoảng cách & sao lưu",
  "crash-safe-scanner": "XPC Scanner",
  "diagnostics-performance": "Hiệu năng",
};

const SHORT_LABELS_EN: Readonly<Record<FeatureSlug, string>> = {
  "zones-spanning": "Smart Zones",
  "retina-zone-wells": "Retina Wells",
  "notch-displays": "Notch & Displays",
  "secondary-bar": "Secondary Bar",
  "quick-search": "Quick Search",
  "global-shortcuts": "Hotkeys",
  "menu-bar-style": "Menu Bar Style",
  "spacers-groups-widgets": "Groups & Spacers",
  "profiles-focus": "Profiles",
  "smart-rules": "Smart Rules",
  "pointer-gestures": "Gestures",
  "permissions-onboarding": "Permissions",
  "automation-links": "Automation",
  "spacing-backup": "Spacing & Backup",
  "crash-safe-scanner": "XPC Scanner",
  "diagnostics-performance": "Diagnostics",
};

/** The app's three bar layouts, named as the app names them; Black Out Notch is a separate toggle on top of any of them. */
const LOOKS: readonly (readonly [StageSurfaceLook, string, string])[] = [
  ["macos", "Giao diện macOS", "macOS Look"],
  ["split", "Tách đôi thanh", "Split Bar"],
  ["pills", "Viên nang mờ", "Frosted Pills"],
];

const PANEL_ID = "hero-stage-panel";
const tabDomId = (id: string) => `hero-stage-tab-${id}`;

/**
 * The home page's stage: the overview reel and the 16 feature scenes as one tab list (roving focus, arrow keys, Home
 * and End) over a tab panel that holds the Remotion card (R4).
 */
export const InteractiveHeroStage: React.FC<InteractiveHeroStageProps> = ({
  locale,
  overviewCaption,
  openDetailLabel,
  features,
}) => {
  const isVi = locale === "vi";
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayMode, setDisplayMode] = useState<StageDisplayMode>("notch");
  const [surfaceLook, setSurfaceLook] = useState<StageSurfaceLook>("macos");
  const [notchBlackout, setNotchBlackout] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // What the stepper last changed to, for screen readers: a tab announces itself when it takes focus, a stepper
  // click moves no focus (fx-15).
  const [announcement, setAnnouncement] = useState("");

  const tabs: readonly HeroTabItem[] = useMemo(() => {
    const shortMap = isVi ? SHORT_LABELS_VI : SHORT_LABELS_EN;
    const overview: HeroTabItem = {
      id: "overview",
      variant: "hero",
      sceneKind: "notch-displays",
      label: isVi ? "Tổng quan" : "Overview",
      caption: overviewCaption,
      href: `/${locale}/features`,
    };
    const featureTabs: HeroTabItem[] = features.map((f) => ({
      id: f.slug,
      variant: "feature",
      sceneKind: f.slug,
      label: shortMap[f.slug],
      caption: f.shortDescription,
      href: `/${locale}/features/${f.slug}`,
    }));
    return [overview, ...featureTabs];
  }, [features, isVi, locale, overviewCaption]);

  const activeTab = tabs[activeIndex] ?? tabs[0]!;
  const blackoutShown = notchBlackout && displayMode === "notch";

  const select = (idx: number, moveFocus: boolean) => {
    const next = (idx + tabs.length) % tabs.length;
    setActiveIndex(next);
    const tab = tabRefs.current[next];
    // The strip scrolls sideways with its scrollbar hidden: the selected scene is kept in view (fx-15).
    tab?.scrollIntoView?.({ inline: "nearest", block: "nearest" });
    if (moveFocus) {
      tab?.focus();
    } else {
      const item = tabs[next]!;
      setAnnouncement(`${item.label}, ${next + 1} / ${tabs.length}`);
    }
  };

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    // ⌘ or ⌥ with an arrow is the browser's Back or Forward, never a scene change (fx-14).
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const target =
      event.key === "ArrowRight"
        ? idx + 1
        : event.key === "ArrowLeft"
          ? idx - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? tabs.length - 1
              : null;
    if (target === null) return;
    event.preventDefault();
    select(target, true);
  };

  return (
    <div className="mx-auto max-w-5xl text-left">
      {/* The MacBook display shell: the tab panel the strip below controls. */}
      <div
        role="tabpanel"
        id={PANEL_ID}
        aria-labelledby={tabDomId(activeTab.id)}
        className="swb-notch-shell relative overflow-hidden rounded-[28px] p-1.5 sm:p-2"
      >
        {/* Only a new scene remounts the card: a look or display change keeps its frame, speed and pause (r3-c2-c3-web-docs-and-mock-labels-10). */}
        <div
          key={activeTab.id}
          className="swb-stage-swap overflow-hidden rounded-[22px] border border-black/[0.06]"
        >
          <RemotionPreviewCard
            variant={activeTab.variant}
            sceneKind={activeTab.sceneKind}
            locale={locale}
            title={isVi ? `Hoạt cảnh: ${activeTab.label}` : `Demo: ${activeTab.label}`}
            displayMode={displayMode}
            surfaceLook={surfaceLook}
            notchBlackout={blackoutShown}
            priority
            interactive
          />
        </div>
      </div>

      {/* Studio bar below the stage: stepper, display, the three layouts and Black Out Notch. */}
      <div className="swb-glass mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="hero-step-prev"
            onClick={() => select(activeIndex - 1, false)}
            aria-label={isVi ? "Hoạt cảnh trước" : "Previous scene"}
            aria-controls={PANEL_ID}
            className="rounded-lg border border-black/10 bg-[#f5f5f7] p-1.5 text-[#1d1d1f] transition hover:border-black/20 hover:bg-white"
          >
            <ChevronLeft aria-hidden="true" size={14} />
          </button>
          <span className="px-2 font-mono text-[11px] font-semibold text-[#1d1d1f]">
            {activeIndex + 1} / {tabs.length}
          </span>
          <span aria-live="polite" data-testid="hero-stage-announcement" className="sr-only">
            {announcement}
          </span>
          <button
            type="button"
            data-testid="hero-step-next"
            onClick={() => select(activeIndex + 1, false)}
            aria-label={isVi ? "Hoạt cảnh tiếp theo" : "Next scene"}
            aria-controls={PANEL_ID}
            className="rounded-lg border border-black/10 bg-[#f5f5f7] p-1.5 text-[#1d1d1f] transition hover:border-black/20 hover:bg-white"
          >
            <ChevronRight aria-hidden="true" size={14} />
          </button>
        </div>

        <div
          role="group"
          aria-label={isVi ? "Màn hình" : "Display"}
          className="grid w-full grid-cols-2 items-center gap-1 rounded-xl border border-black/8 bg-[#f5f5f7] p-1 sm:flex sm:w-auto"
        >
          {(
            [
              ["notch", "1512", "MacBook 1512 pt"],
              ["external", "2560", isVi ? "Màn hình ngoài 2560 pt" : "External 2560 pt"],
            ] as const
          ).map(([mode, width, label]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={displayMode === mode}
              data-testid={`hero-display-${width}`}
              onClick={() => setDisplayMode(mode)}
              className={`rounded-lg px-2.5 py-1 text-center text-[11px] font-semibold whitespace-nowrap transition ${
                displayMode === mode
                  ? "bg-[#1d1d1f] text-white shadow-xs"
                  : "text-[#515154] hover:text-[#1d1d1f]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          role="group"
          aria-label={isVi ? "Kiểu thanh menu" : "Menu bar look"}
          className="grid w-full grid-cols-2 items-center gap-1 rounded-xl border border-black/8 bg-[#f5f5f7] p-1 sm:flex sm:w-auto"
        >
          {LOOKS.map(([look, labelVi, labelEn]) => {
            const selected = surfaceLook === look;
            return (
              <button
                key={look}
                type="button"
                aria-pressed={selected}
                data-testid={`hero-look-${look}`}
                onClick={() => setSurfaceLook(look)}
                className={`rounded-lg px-2.5 py-1 text-center text-[11px] font-medium whitespace-nowrap transition ${
                  selected
                    ? "bg-white font-semibold text-(--swb-text-accent) shadow-xs"
                    : "text-[#515154] hover:text-[#1d1d1f]"
                }`}
              >
                {isVi ? labelVi : labelEn}
              </button>
            );
          })}
          <button
            type="button"
            disabled={displayMode !== "notch"}
            aria-pressed={blackoutShown}
            data-testid="hero-blackout"
            onClick={() => setNotchBlackout((on) => !on)}
            className={`rounded-lg px-2.5 py-1 text-center text-[11px] font-medium whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-40 ${
              blackoutShown
                ? "bg-[#1d1d1f] font-semibold text-white shadow-xs"
                : "text-[#515154] hover:text-[#1d1d1f]"
            }`}
          >
            {isVi ? "Phủ đen tai thỏ" : "Black Out Notch"}
          </button>
        </div>
      </div>

      {/* The 17 scenes as one tab list: one Tab stop, arrows move between scenes. */}
      <div
        role="tablist"
        aria-label={
          isVi
            ? "17 hoạt cảnh tương tác NookBar"
            : "All 17 NookBar interactive demos"
        }
        className="swb-glass no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto rounded-2xl p-2 pr-[9%] [mask-image:linear-gradient(to_right,black_92%,transparent)]"
      >
        {tabs.map((tab, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[idx] = node;
              }}
              id={tabDomId(tab.id)}
              type="button"
              role="tab"
              data-testid={`hero-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={PANEL_ID}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(idx, false)}
              onKeyDown={(event) => onTabKeyDown(event, idx)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11.5px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] ${
                selected
                  ? "bg-[#1d1d1f] text-white shadow-xs"
                  : "text-[#515154] hover:bg-[#f5f5f7] hover:text-[#1d1d1f]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  selected
                    ? "swb-radar-ping bg-[#3898FF] text-[#3898FF]"
                    : "bg-[#0071E3]/60"
                }`}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active demo caption and deep link */}
      <div
        key={`caption-${activeTab.id}`}
        className="swb-stage-swap mt-4 flex flex-col items-center justify-between gap-2 px-2 text-xs text-[#515154] sm:flex-row"
      >
        <p className="text-center sm:text-left">{activeTab.caption}</p>
        <a
          href={activeTab.href}
          className="shrink-0 font-semibold text-(--swb-text-accent) transition hover:underline"
        >
          {openDetailLabel} <span aria-hidden="true">→</span>
          <span className="sr-only">: {activeTab.label}</span>
        </a>
      </div>
    </div>
  );
};
