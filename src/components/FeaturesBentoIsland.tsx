import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCcw, Search, X } from "lucide-react";
import {
  FEATURE_CATEGORIES,
  type FeatureCategoryFilter,
  type FeatureItem,
  type Locale,
  type ProductConfig,
  type UILabels,
} from "../data/schema";
import { filterFeatures } from "../lib/search";
import {
  applySpotlightCardTilt,
  resetSpotlightCardTilt,
} from "../lib/motion3d";
import { FeatureIcon } from "./FeatureIcon";
import { FeatureVisualPreview } from "./FeatureVisualPreview";
import { RemotionPreviewCard } from "./RemotionPreviewCard";

/** The fields of a feature the bento shows or searches. */
export type BentoFeature = Pick<
  FeatureItem,
  | "slug"
  | "category"
  | "tileLayout"
  | "sceneKind"
  | "iconName"
  | "shortcut"
  | "commandLink"
  | "badge"
  | "title"
  | "shortDescription"
  | "heroLead"
  | "highlights"
  | "safetyNote"
  | "metrics"
>;

export type BentoLabels = Pick<
  UILabels,
  | "searchPlaceholder"
  | "resetFiltersLabel"
  | "clearSearchLabel"
  | "categoryGroupAriaLabel"
  | "categoryLabels"
  | "resultsCountTemplate"
  | "emptySearchTitle"
  | "emptySearchDetail"
  | "quickPreviewLabel"
  | "openDetailLabel"
  | "closeModalLabel"
>;

export interface FeaturesBentoIslandProps {
  readonly locale: Locale;
  readonly features: readonly BentoFeature[];
  readonly labels: BentoLabels;
}

/**
 * The island's props from one language's config: the page hands the island its own language's slice, so the browser
 * never downloads both languages or the build-time copy checks (R10).
 */
export function bentoIslandProps(
  config: Pick<ProductConfig, "features" | "labels">,
): Omit<FeaturesBentoIslandProps, "locale"> {
  const { labels } = config;
  return {
    features: config.features.map((f) => ({
      slug: f.slug,
      category: f.category,
      tileLayout: f.tileLayout,
      sceneKind: f.sceneKind,
      iconName: f.iconName,
      shortcut: f.shortcut,
      commandLink: f.commandLink,
      badge: f.badge,
      title: f.title,
      shortDescription: f.shortDescription,
      heroLead: f.heroLead,
      highlights: f.highlights,
      safetyNote: f.safetyNote,
      metrics: f.metrics,
    })),
    labels: {
      searchPlaceholder: labels.searchPlaceholder,
      resetFiltersLabel: labels.resetFiltersLabel,
      clearSearchLabel: labels.clearSearchLabel,
      categoryGroupAriaLabel: labels.categoryGroupAriaLabel,
      categoryLabels: labels.categoryLabels,
      resultsCountTemplate: labels.resultsCountTemplate,
      emptySearchTitle: labels.emptySearchTitle,
      emptySearchDetail: labels.emptySearchDetail,
      quickPreviewLabel: labels.quickPreviewLabel,
      openDetailLabel: labels.openDetailLabel,
      closeModalLabel: labels.closeModalLabel,
    },
  };
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const DIALOG_TITLE_ID = "bento-quick-preview-title";
const DIALOG_LEAD_ID = "bento-quick-preview-lead";

export const FeaturesBentoIsland: React.FC<FeaturesBentoIslandProps> = ({
  locale,
  features,
  labels,
}) => {
  const [activeCategory, setActiveCategory] =
    useState<FeatureCategoryFilter>("all");
  const [query, setQuery] = useState("");
  const [modalFeature, setModalFeature] = useState<BentoFeature | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const pressBeganOnBackdrop = useRef(false);

  const countsByCategory = useMemo(() => {
    const counts: Record<FeatureCategoryFilter, number> = {
      all: features.length,
      "zones-notch": 0,
      "bar-search": 0,
      "style-layout": 0,
      "automation-safety": 0,
    };
    for (const item of features) {
      counts[item.category] += 1;
    }
    return counts;
  }, [features]);

  const filtered = useMemo(
    () => filterFeatures(features, activeCategory, query),
    [features, activeCategory, query],
  );

  // Quick Preview is a modal dialog: focus moves to its close button, Tab and Shift-Tab stay inside, Escape closes it,
  // the page behind does not scroll, and focus returns to the button that opened it (R4.a).
  useEffect(() => {
    if (!modalFeature) return undefined;
    // The page scrolls on <html>: its overflow-x is clip, so the body's overflow never reaches the viewport and a lock
    // on the body would not hold. The gutter stays, so the page does not shift sideways (fx-7).
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousGutter = root.style.scrollbarGutter;
    root.style.overflow = "hidden";
    root.style.scrollbarGutter = "stable";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setModalFeature(null);
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE),
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      const active = document.activeElement;
      const outside = !(active instanceof Node) || !dialog.contains(active);
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      root.style.overflow = previousOverflow;
      root.style.scrollbarGutter = previousGutter;
      const trigger = triggerRef.current;
      triggerRef.current = null;
      if (trigger?.isConnected) trigger.focus();
    };
  }, [modalFeature]);

  // "/" jumps to the search box only while focus is inside the bento, never from the page body or another
  // section, and never while typing in a field (R4.b, r2-c1-web-static-templates-a11y-10).
  const onIslandKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "/" || modalFeature) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest("input, textarea, select, [contenteditable='true']")
    ) {
      return;
    }
    event.preventDefault();
    searchInputRef.current?.focus();
  };

  const countLabel = labels.resultsCountTemplate
    .replace("{count}", String(filtered.length))
    .replace("{total}", String(features.length));

  const resetFilters = () => {
    setActiveCategory("all");
    setQuery("");
  };

  // The backdrop closes the dialog only for a press that began on it: a text selection or a drag that starts in the
  // panel and ends over the backdrop clicks the backdrop too, and keeps the dialog open (fx-11).
  const dialog = modalFeature ? (
    <div
      data-testid="bento-quick-preview-backdrop"
      className="swb-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-md"
      onPointerDown={(event) => {
        pressBeganOnBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        const fromBackdrop = pressBeganOnBackdrop.current && event.target === event.currentTarget;
        pressBeganOnBackdrop.current = false;
        if (fromBackdrop) setModalFeature(null);
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={DIALOG_TITLE_ID}
        aria-describedby={DIALOG_LEAD_ID}
        data-testid="bento-quick-preview"
        className="swb-glass swb-modal-panel max-h-[90vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-3xl p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5 sm:items-center sm:gap-3.5">
            <FeatureIcon name={modalFeature.iconName} size="lg" />
            <div className="min-w-0">
              <span className="block text-xs font-semibold text-balance text-(--swb-text-accent)">
                {modalFeature.badge}
              </span>
              <h3
                id={DIALOG_TITLE_ID}
                className="mt-0.5 text-lg font-bold tracking-tight text-balance text-[#1d1d1f] sm:text-xl"
              >
                {modalFeature.title}
              </h3>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label={labels.closeModalLabel}
            onClick={() => setModalFeature(null)}
            className="shrink-0 rounded-full border border-black/12 bg-[#f5f5f7] p-2 text-[#1d1d1f] transition hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
          >
            <X aria-hidden="true" size={16} />
          </button>
        </div>

        <p
          id={DIALOG_LEAD_ID}
          className="mt-4 text-sm leading-relaxed text-[#515154]"
        >
          {modalFeature.heroLead}
        </p>

        <div className="swb-notch-shell mt-5 overflow-hidden rounded-[26px] p-1.5 sm:p-2">
          <div className="overflow-hidden rounded-[20px] border border-black/[0.06]">
            <RemotionPreviewCard
              sceneKind={modalFeature.sceneKind}
              locale={locale}
              title={modalFeature.title}
              badge={modalFeature.badge}
              priority
              interactive
            />
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {modalFeature.highlights.map((hl) => (
            <div
              key={hl.title}
              className="rounded-2xl border border-black/[0.07] bg-[#f5f5f7] p-4"
            >
              <div className="text-xs font-semibold text-[#1d1d1f]">
                {hl.title}
              </div>
              <div className="mt-1.5 text-xs leading-relaxed text-[#515154]">
                {hl.detail}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 border-t border-black/[0.08] pt-4 sm:flex-row sm:items-center">
          <span className="text-xs font-medium text-(--swb-text-accent)">
            <span aria-hidden="true">✓ </span>
            {modalFeature.safetyNote}
          </span>
          <a
            href={`/${locale}/features/${modalFeature.slug}`}
            className="swb-btn-primary shrink-0 rounded-full px-5 py-2 text-xs font-semibold"
          >
            {labels.openDetailLabel} <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div data-testid="bento-island" onKeyDown={onIslandKeyDown}>
      {/* Search and category filter bar */}
      <div className="swb-glass rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-(--swb-text-muted)"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              className="w-full rounded-2xl border border-black/10 bg-[#f5f5f7] py-2.5 pl-11 pr-14 text-sm text-[#1d1d1f] placeholder:text-(--swb-text-muted) outline-hidden transition focus:border-[#0071E3] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  searchInputRef.current?.focus();
                }}
                aria-label={labels.clearSearchLabel}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-black/8 p-1 text-[#515154] hover:bg-black/15 hover:text-[#1d1d1f]"
              >
                <X aria-hidden="true" size={13} />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 rounded border border-black/10 bg-white px-1.5 py-0.5 font-mono text-[10px] text-(--swb-text-muted) sm:inline-block"
              >
                /
              </kbd>
            )}
          </div>

          <div className="flex items-center gap-3 px-1">
            <span
              role="status"
              data-testid="bento-result-count"
              className="text-xs font-medium text-[#515154]"
            >
              {countLabel}
              {filtered.length === 0 ? (
                <span className="sr-only">. {labels.emptySearchTitle}</span>
              ) : null}
            </span>
            {(activeCategory !== "all" || query.trim() !== "") && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[#f5f5f7] px-3 py-1 text-xs font-semibold text-[#1d1d1f] transition hover:bg-white"
              >
                <RotateCcw aria-hidden="true" size={12} />
                <span>{labels.resetFiltersLabel}</span>
              </button>
            )}
          </div>
        </div>

        <div
          role="group"
          aria-label={labels.categoryGroupAriaLabel}
          className="mt-3.5 flex flex-wrap gap-2"
        >
          {FEATURE_CATEGORIES.map((category) => {
            const selected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={selected}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  selected
                    ? "border-transparent bg-[#1d1d1f] text-white shadow-xs"
                    : "border-black/10 bg-[#f5f5f7] text-[#515154] hover:border-black/20 hover:text-[#1d1d1f]"
                }`}
              >
                <span>{labels.categoryLabels[category]}</span>
                {/* The count is computed from the cards shown, no claim of its own (R1). */}
                <span
                  data-claims-ignore
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10.5px] ${
                    selected
                      ? "bg-white/20 text-white"
                      : "bg-black/[0.06] text-[#515154]"
                  }`}
                >
                  {countsByCategory[category]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty search fallback */}
      {filtered.length === 0 ? (
        <div className="swb-glass mt-8 rounded-3xl p-12 text-center">
          <h3 className="text-lg font-semibold text-[#1d1d1f]">
            {labels.emptySearchTitle}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#515154]">
            {labels.emptySearchDetail}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="swb-btn-primary mt-6 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            {labels.resetFiltersLabel}
          </button>
        </div>
      ) : (
        /* Three-column bento grid (wide-link spans two columns) */
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((feature, idx) => {
            const isWide = feature.tileLayout === "wide-link";
            return (
              <article
                key={`${activeCategory}-${feature.slug}`}
                data-feature-tile={feature.slug}
                onMouseMove={(event) => {
                  applySpotlightCardTilt(
                    event.currentTarget,
                    event.clientX,
                    event.clientY,
                    3.5,
                  );
                }}
                onMouseLeave={(event) => {
                  resetSpotlightCardTilt(event.currentTarget);
                }}
                style={
                  {
                    "--swb-stagger": `${Math.min(idx, 8) * 32}ms`,
                  } as React.CSSProperties
                }
                className={`swb-bento-card swb-spotlight-card swb-card-pop group flex flex-col justify-between rounded-3xl p-5 ${
                  isWide ? "lg:col-span-2" : ""
                }`}
              >
                <div>
                  <FeatureVisualPreview
                    slug={feature.slug}
                    locale={locale}
                  />

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FeatureIcon name={feature.iconName} size="md" />
                      <span className="truncate text-xs font-semibold text-(--swb-text-accent)">
                        {feature.badge}
                      </span>
                    </div>
                    {feature.shortcut ? (
                      <kbd className="shrink-0 whitespace-nowrap rounded-lg border border-black/10 bg-[#f5f5f7] px-2 py-0.5 font-mono text-[11px] font-medium text-[#1d1d1f]">
                        {feature.shortcut}
                      </kbd>
                    ) : null}
                  </div>

                  <h3 className="mt-3.5 text-lg font-bold tracking-tight text-[#1d1d1f]">
                    <a
                      href={`/${locale}/features/${feature.slug}`}
                      className="transition hover:text-(--swb-text-accent)"
                    >
                      {feature.title}
                    </a>
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#515154]">
                    {feature.shortDescription}
                  </p>

                  {isWide && (
                    <div className="mt-4 grid gap-2 rounded-2xl border border-black/[0.06] bg-[#f5f5f7] p-3.5 sm:grid-cols-3">
                      {feature.metrics.map((metric) => (
                        <div key={metric.label}>
                          <div className="text-[11px] text-(--swb-text-muted)">
                            {metric.label}
                          </div>
                          <div className="mt-0.5 font-mono text-xs font-semibold text-[#1d1d1f]">
                            {metric.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-black/[0.07] pt-3.5 text-xs">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    data-testid={`bento-preview-${feature.slug}`}
                    onClick={(event) => {
                      triggerRef.current = event.currentTarget;
                      setModalFeature(feature);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-[#f5f5f7] px-3 py-1 font-semibold text-[#1d1d1f] transition hover:border-[#0071E3]/40 hover:bg-white hover:text-(--swb-text-accent)"
                  >
                    <span aria-hidden="true">▶</span>
                    <span>
                      {labels.quickPreviewLabel}
                      <span className="sr-only">: {feature.title}</span>
                    </span>
                  </button>

                  <a
                    href={`/${locale}/features/${feature.slug}`}
                    className="font-semibold text-(--swb-text-accent) transition hover:underline"
                  >
                    {labels.openDetailLabel} <span aria-hidden="true">→</span>
                    <span className="sr-only">: {feature.title}</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Rendered into body, so no transformed ancestor or sticky header can hide or clip it (r1-web-islands-1). */}
      {dialog && typeof document !== "undefined"
        ? createPortal(dialog, document.body)
        : null}
    </div>
  );
};
