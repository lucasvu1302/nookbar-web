import {
  DEFAULT_LOCALE,
  FEATURE_SLUGS,
  LOCALES,
  POLICY_SLUGS,
  getFeatureBySlug,
  getPolicyBySlug,
  getProductConfig,
  isLocale,
  isPolicySlug,
  type FeatureSlug,
  type Locale,
  type PolicySlug,
} from "@/data";
import packageJson from "../../package.json";

export const DEFAULT_SITE_URL = "https://nookbar.lucasvu.io.vn";

export interface PageMetadata {
  readonly title: string;
  readonly description: string;
  readonly canonicalUrl: string;
  readonly alternates: {
    readonly vi: string;
    readonly en: string;
    readonly xDefault: string;
  };
  readonly ogImage: string;
  readonly localeTag: string;
}

export function normalizeSiteUrl(raw?: string): string {
  const base = (raw ?? process.env.PUBLIC_SITE_URL ?? DEFAULT_SITE_URL).trim();
  return base.replace(/\/+$/, "");
}



export function getAllStaticFeaturePaths(): readonly {
  readonly params: { readonly locale: Locale; readonly slug: FeatureSlug };
}[] {
  const paths: { params: { locale: Locale; slug: FeatureSlug } }[] = [];
  for (const locale of LOCALES) {
    for (const slug of FEATURE_SLUGS) {
      paths.push({ params: { locale, slug } });
    }
  }
  return paths;
}


export function getAllStaticPolicyPaths(): readonly {
  readonly params: { readonly locale: Locale; readonly policy: PolicySlug };
}[] {
  const paths: { params: { locale: Locale; policy: PolicySlug } }[] = [];
  for (const locale of LOCALES) {
    for (const policy of POLICY_SLUGS) {
      paths.push({ params: { locale, policy } });
    }
  }
  return paths;
}

function swapLocaleInPathname(pathname: string, targetLocale: Locale): string {
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const replaced = clean.replace(/^\/(vi|en)(?=\/|$)/, `/${targetLocale}`);
  if (replaced === clean && !/^\/(vi|en)(?=\/|$)/.test(clean)) {
    return `/${targetLocale}${clean === "/" ? "" : clean}`;
  }
  return replaced.replace(/\/+$/, "") || `/${targetLocale}`;
}

export function buildPageMetadata(opts: {
  readonly locale: Locale;
  readonly pathname: string;
  readonly title: string;
  readonly description: string;
  readonly siteUrl?: string;
}): PageMetadata {
  const site = normalizeSiteUrl(opts.siteUrl);
  // The canonical path always starts with one slash and has none at its end (r1-web-pages-seo-routing-9).
  const withSlash = `/${opts.pathname.replace(/^\/+/, "")}`;
  const cleanPath = withSlash.replace(/\/+$/, "") || `/${opts.locale}`;
  const viPath = swapLocaleInPathname(cleanPath, "vi");
  const enPath = swapLocaleInPathname(cleanPath, "en");
  const defaultPath = swapLocaleInPathname(cleanPath, DEFAULT_LOCALE);

  return {
    title: opts.title,
    description: opts.description,
    canonicalUrl: `${site}${cleanPath}`,
    alternates: {
      vi: `${site}${viPath}`,
      en: `${site}${enPath}`,
      xDefault: `${site}${defaultPath}`,
    },
    ogImage: `${site}/og-nookbar.png`,
    localeTag: opts.locale === "vi" ? "vi_VN" : "en_US",
  };
}

function buildSoftwareAppNode(locale: Locale, site: string) {
  const config = getProductConfig(locale);
  return {
    "@type": "SoftwareApplication",
    "@id": `${site}/${locale}#software`,
    name: "NookBar",
    operatingSystem: "macOS 26+",
    applicationCategory: "UtilitiesApplication",
    inLanguage: locale,
    url: `${site}/${locale}`,
    image: `${site}/nookbar-icon.png`,
    description: config.seoDescription,
    author: {
      "@type": "Organization",
      name: "LucasVu Labs",
      url: "https://github.com/Lucasvu-Labs",
    },
  };
}

export function buildHomeJsonLd(
  locale: Locale,
  siteUrl?: string,
): Record<string, unknown> {
  const site = normalizeSiteUrl(siteUrl);
  const config = getProductConfig(locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${site}/${locale}#website`,
        name: "NookBar",
        url: `${site}/${locale}`,
        inLanguage: locale,
        description: config.seoDescription,
      },
      buildSoftwareAppNode(locale, site),
      {
        "@type": "FAQPage",
        "@id": `${site}/${locale}#faq`,
        mainEntity: config.faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function buildFeaturesCatalogJsonLd(
  locale: Locale,
  siteUrl?: string,
): Record<string, unknown> {
  const site = normalizeSiteUrl(siteUrl);
  const config = getProductConfig(locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${site}/${locale}/features#collection`,
        name: config.labels.featuresSeoTitle,
        description: config.labels.featuresSeoDescription,
        url: `${site}/${locale}/features`,
        inLanguage: locale,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: config.labels.breadcrumbHome,
            item: `${site}/${locale}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: config.labels.breadcrumbFeatures,
            item: `${site}/${locale}/features`,
          },
        ],
      },
      {
        "@type": "ItemList",
        itemListElement: config.features.map((feature, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: feature.title,
          url: `${site}/${locale}/features/${feature.slug}`,
        })),
      },
    ],
  };
}

export function buildFeatureDetailJsonLd(
  locale: Locale,
  slug: FeatureSlug,
  siteUrl?: string,
): Record<string, unknown> {
  const site = normalizeSiteUrl(siteUrl);
  const config = getProductConfig(locale);
  const feature = getFeatureBySlug(locale, slug);
  if (!feature) {
    throw new Error(`Unknown feature slug: ${slug}`);
  }
  const pageUrl = `${site}/${locale}/features/${slug}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildSoftwareAppNode(locale, site),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: config.labels.breadcrumbHome,
            item: `${site}/${locale}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: config.labels.breadcrumbFeatures,
            item: `${site}/${locale}/features`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: feature.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

export function buildPolicyPageJsonLd(
  locale: Locale,
  policy: PolicySlug,
  siteUrl?: string,
): Record<string, unknown> {
  if (!isLocale(locale) || !isPolicySlug(policy)) {
    throw new Error(`Invalid policy route parameters: ${String(locale)}/${String(policy)}`);
  }
  const site = normalizeSiteUrl(siteUrl);
  const config = getProductConfig(locale);
  const page = getPolicyBySlug(locale, policy)!;
  const pageUrl = `${site}/${locale}/${policy}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        name: page.seoTitle,
        description: page.seoDescription,
        url: pageUrl,
        inLanguage: locale,
        dateModified: page.effectiveDate,
        publisher: {
          "@type": "Organization",
          name: "LucasVu Labs",
          url: "https://github.com/Lucasvu-Labs",
        },
      },
      buildSoftwareAppNode(locale, site),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: config.labels.breadcrumbHome,
            item: `${site}/${locale}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: page.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

export function buildSitemapXml(siteUrl?: string): string {
  const site = normalizeSiteUrl(siteUrl);
  const routeSuffixes = [
    "",
    "/features",
    ...FEATURE_SLUGS.map((slug) => `/features/${slug}`),
    ...POLICY_SLUGS.map((policy) => `/${policy}`),
  ];

  const entries: string[] = [];
  for (const suffix of routeSuffixes) {
    const viHref = `${site}/vi${suffix}`;
    const enHref = `${site}/en${suffix}`;
    for (const locale of LOCALES) {
      const loc = `${site}/${locale}${suffix}`;
      const priority =
        suffix === ""
          ? "1.0"
          : suffix === "/features"
            ? "0.9"
            : suffix.startsWith("/features/")
              ? "0.8"
              : "0.6";
      entries.push(
        [
          "  <url>",
          `    <loc>${loc}</loc>`,
          `    <xhtml:link rel="alternate" hreflang="vi" href="${viHref}" />`,
          `    <xhtml:link rel="alternate" hreflang="en" href="${enHref}" />`,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${viHref}" />`,
          "    <changefreq>weekly</changefreq>",
          `    <priority>${priority}</priority>`,
          "  </url>",
        ].join("\n"),
      );
    }
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}

export function buildRobotsTxt(siteUrl?: string): string {
  const site = normalizeSiteUrl(siteUrl);
  return [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${site}/sitemap.xml`,
    "",
  ].join("\n");
}

export function buildHealthPayload(version?: string): {
  readonly status: "ok";
  readonly service: "nookbar-web";
  readonly version: string;
  readonly framework: string;
} {
  return {
    status: "ok",
    service: "nookbar-web",
    // An unset or empty APP_VERSION (a local or compose build) reports package.json's version, never a literal (fx-6).
    version: version ?? (process.env.APP_VERSION || packageJson.version),
    framework: "Astro 7.4 + React 19.3 Islands + Remotion 4.0.547",
  };
}
