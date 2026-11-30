import type { ReleaseChip } from "./facts";

export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "vi";
export const BRAND_ACCENT_HEX = "#0071E3" as const;

export const FEATURE_SLUGS = [
  "zones-spanning",
  "retina-zone-wells",
  "notch-displays",
  "secondary-bar",
  "quick-search",
  "global-shortcuts",
  "menu-bar-style",
  "spacers-groups-widgets",
  "profiles-focus",
  "smart-rules",
  "pointer-gestures",
  "permissions-onboarding",
  "automation-links",
  "spacing-backup",
  "crash-safe-scanner",
  "diagnostics-performance",
] as const;

export type FeatureSlug = (typeof FEATURE_SLUGS)[number];

export const POLICY_SLUGS = ["privacy", "terms", "security"] as const;
export type PolicySlug = (typeof POLICY_SLUGS)[number];

export const FEATURE_CATEGORIES = [
  "all",
  "zones-notch",
  "bar-search",
  "style-layout",
  "automation-safety",
] as const;

export type FeatureCategoryFilter = (typeof FEATURE_CATEGORIES)[number];
export type FeatureCategory = Exclude<FeatureCategoryFilter, "all">;

export type TileLayout = "wide-link" | "standard-link" | "quick-modal";

export type ShowcaseSceneKind = FeatureSlug;

export interface FeatureBullet {
  readonly title: string;
  readonly detail: string;
}

export interface FeatureMetric {
  readonly label: string;
  readonly value: string;
}

export interface ComparisonRow {
  readonly id: string;
  readonly criterion: string;
  readonly nookbarValue: string;
  readonly legacyValue: string;
}

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export interface PolicySection {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly bullets: readonly string[];
}

export interface PolicyContactChannel {
  readonly label: string;
  readonly value: string;
  /** A public link; none until NookBar's public release publishes its channel. */
  readonly href?: string;
}

export interface PolicyPage {
  readonly slug: PolicySlug;
  readonly iconName: string;
  readonly badge: string;
  readonly navLabel: string;
  readonly title: string;
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly heroLead: string;
  readonly effectiveDate: string;
  readonly summaryMetrics: readonly FeatureMetric[];
  readonly sections: readonly PolicySection[];
  readonly calloutTitle: string;
  readonly calloutBody: string;
  readonly contacts: readonly PolicyContactChannel[];
}

export interface FeatureItem {
  readonly slug: FeatureSlug;
  readonly category: FeatureCategory;
  readonly tileLayout: TileLayout;
  readonly sceneKind: ShowcaseSceneKind;
  readonly iconName: string;
  readonly accentHex: string;
  readonly shortcut?: string;
  readonly commandLink?: string;
  readonly badge: string;
  readonly title: string;
  readonly shortDescription: string;
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly heroLead: string;
  readonly highlights: readonly FeatureBullet[];
  readonly safetyNote: string;
  readonly metrics: readonly FeatureMetric[];
  readonly coveredRequirements: readonly string[];
}

export interface EcosystemProject {
  readonly id: string;
  readonly name: string;
  readonly badge: string;
  readonly category: string;
  readonly accentHex: string;
  readonly tagline: string;
  readonly description: string;
  readonly highlights: readonly string[];
  /** The project's own public page; none while the project has no public page yet. */
  readonly href?: string;
  /** Whether the project has shipped; an unreleased one shows "in development" and no outbound link. */
  readonly released: boolean;
}

export interface AutomationExample {
  readonly kind: "URL Scheme" | "AppleScript" | "Shortcuts";
  readonly code: string;
  readonly summary: string;
}

/**
 * The download section's words (R2 of SPEC-NOOKBAR-2026-11-30-001). The link, the file names and the command are no
 * copy: they come from `NOOKBAR_RELEASE` in `facts.ts`, the same in both languages.
 */
export interface DownloadLabels {
  readonly buttonLabel: string;
  readonly tableCaption: string;
  readonly chipColumn: string;
  readonly fileColumn: string;
  readonly chips: Readonly<Record<ReleaseChip, string>>;
  readonly requirement: string;
  readonly firstOpenTitle: string;
  readonly firstOpenBody: string;
  readonly quarantineLead: string;
  readonly testedNote: string;
}

export interface UILabels {
  readonly navFeatures: string;
  readonly navPlayground: string;
  readonly navComparison: string;
  readonly navSafety: string;
  readonly navAutomation: string;
  readonly navFaq: string;
  readonly navEcosystem: string;
  /** The header's link to the home page's download section. */
  readonly navDownload: string;
  readonly primaryNavAriaLabel: string;
  readonly mobileNavAriaLabel: string;
  readonly categoryGroupAriaLabel: string;
  readonly heroEyebrow: string;
  readonly heroHeadline: string;
  readonly heroSubheadline: string;
  readonly primaryCta: string;
  readonly secondaryCta: string;
  readonly macRequirement: string;
  readonly heroMetrics: readonly FeatureMetric[];
  readonly featuresPageTitle: string;
  readonly featuresPageSubtitle: string;
  readonly featuresSeoTitle: string;
  readonly featuresSeoDescription: string;
  readonly featuresDirectoryTitle: string;
  readonly overviewReelBadge: string;
  readonly searchPlaceholder: string;
  readonly resetFiltersLabel: string;
  readonly emptySearchTitle: string;
  readonly emptySearchDetail: string;
  readonly resultsCountTemplate: string;
  readonly categoryLabels: Readonly<Record<FeatureCategoryFilter, string>>;
  readonly openDetailLabel: string;
  readonly quickPreviewLabel: string;
  readonly closeModalLabel: string;
  readonly comparisonBadge: string;
  readonly comparisonTitle: string;
  readonly comparisonSubtitle: string;
  readonly comparisonNookBarColumn: string;
  readonly comparisonLegacyColumn: string;
  readonly safetyBadgeTitle: string;
  readonly safetySectionTitle: string;
  readonly safetySectionSubtitle: string;
  readonly safetyPillars: readonly FeatureBullet[];
  readonly automationSectionTitle: string;
  readonly automationSectionSubtitle: string;
  readonly faqBadge: string;
  readonly faqTitle: string;
  readonly faqSubtitle: string;
  readonly ecosystemSectionTitle: string;
  readonly ecosystemSectionSubtitle: string;
  readonly ecosystemExploreLabel: string;
  readonly ctaTitle: string;
  readonly ctaSubtitle: string;
  readonly ctaPrimaryButton: string;
  readonly ctaSecondaryButton: string;
  readonly breadcrumbHome: string;
  readonly breadcrumbFeatures: string;
  readonly relatedFeaturesTitle: string;
  readonly backToFeaturesLabel: string;
  readonly footerTagline: string;
  readonly footerCopyright: string;
  readonly footerLegalTitle: string;
  readonly policyEffectiveLabel: string;
  readonly policyCrossNavTitle: string;
  readonly policyContactTitle: string;
  /** The home page's download section; the header and the calls to action lead to it (R2, R3 of SPEC-NOOKBAR-2026-11-30-001). */
  readonly download: DownloadLabels;
  readonly ecosystemInDevelopmentLabel: string;
  readonly opensInNewTabLabel: string;
  readonly skipToContentLabel: string;
  readonly clearSearchLabel: string;
  readonly breadcrumbAriaLabel: string;
  readonly sitemapLabel: string;
  readonly githubOrgLabel: string;
  readonly platformBadge: string;
  readonly footerStackLine: string;
  readonly footerFeatureLinks: readonly { readonly slug: FeatureSlug; readonly label: string }[];
  readonly pauseMotionLabel: string;
  readonly playMotionLabel: string;
}

export interface ProductConfig {
  readonly locale: Locale;
  readonly languageName: string;
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly labels: UILabels;
  readonly features: readonly FeatureItem[];
  readonly policies: readonly PolicyPage[];
  readonly comparisonRows: readonly ComparisonRow[];
  readonly faqItems: readonly FaqItem[];
  readonly automationExamples: readonly AutomationExample[];
  readonly ecosystem: readonly EcosystemProject[];
}
