import { describe, expect, it, vi } from "vitest";
import packageJson from "../../package.json";
import { FEATURE_SLUGS, LOCALES, POLICY_SLUGS } from "@/data";
import {
  buildFeatureDetailJsonLd,
  buildFeaturesCatalogJsonLd,
  buildHealthPayload,
  buildHomeJsonLd,
  buildPageMetadata,
  buildPolicyPageJsonLd,
  buildRobotsTxt,
  buildSitemapXml,
  getAllStaticFeaturePaths,
  getAllStaticPolicyPaths,
  normalizeSiteUrl,
} from "@/lib/seo";
import { GET as healthGet } from "@/pages/api/health";
import { GET as robotsGet } from "@/pages/robots.txt";
import { GET as sitemapGet } from "@/pages/sitemap.xml";

const SITE = "https://nookbar.example";

/** Every node of a JSON-LD document, nested ones included. */
function nodesOf(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap(nodesOf);
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return [record, ...Object.values(record).flatMap(nodesOf)];
  }
  return [];
}

const typesOf = (doc: unknown) => nodesOf(doc).map((node) => node["@type"]).filter(Boolean);

describe("page metadata (R9)", () => {
  it("R9: the canonical URL has one leading slash and no trailing one, however the path is written", () => {
    for (const pathname of ["en/features", "/en/features", "/en/features/", "//en/features//"]) {
      const meta = buildPageMetadata({ locale: "en", pathname, title: "T", description: "D", siteUrl: SITE });
      expect(meta.canonicalUrl).toBe(`${SITE}/en/features`);
      expect(meta.alternates).toEqual({
        vi: `${SITE}/vi/features`,
        en: `${SITE}/en/features`,
        xDefault: `${SITE}/vi/features`,
      });
    }
  });

  it("a root path takes the page language and both alternates", () => {
    const meta = buildPageMetadata({ locale: "en", pathname: "/", title: "T", description: "D", siteUrl: `${SITE}/` });
    expect(meta.canonicalUrl).toBe(`${SITE}/en`);
    expect(meta.alternates.vi).toBe(`${SITE}/vi`);
    expect(meta.ogImage).toBe(`${SITE}/og-nookbar.png`);
    expect(meta.localeTag).toBe("en_US");
    expect(buildPageMetadata({ locale: "vi", pathname: "/vi", title: "T", description: "D" }).localeTag).toBe("vi_VN");
  });

  it("the site URL loses its trailing slashes and falls back to the public site", () => {
    expect(normalizeSiteUrl("https://a.example///")).toBe("https://a.example");
    expect(normalizeSiteUrl()).toMatch(/^https:\/\/[^/]+$/);
  });
});

describe("structured data (R9)", () => {
  it("R9.a (neg): no page declares a VideoObject: the motion previews are live DOM, not videos", () => {
    for (const locale of LOCALES) {
      expect(typesOf(buildHomeJsonLd(locale, SITE))).not.toContain("VideoObject");
      expect(typesOf(buildFeaturesCatalogJsonLd(locale, SITE))).not.toContain("VideoObject");
      for (const slug of FEATURE_SLUGS) {
        expect(typesOf(buildFeatureDetailJsonLd(locale, slug, SITE))).not.toContain("VideoObject");
      }
      for (const policy of POLICY_SLUGS) {
        expect(typesOf(buildPolicyPageJsonLd(locale, policy, SITE))).not.toContain("VideoObject");
      }
    }
  });

  it("R9: each language's WebSite node has its own @id, and nothing is offered for sale", () => {
    const ids = LOCALES.map((locale) => {
      const site = nodesOf(buildHomeJsonLd(locale, SITE)).find((node) => node["@type"] === "WebSite");
      return site?.["@id"];
    });
    expect(ids).toEqual([`${SITE}/vi#website`, `${SITE}/en#website`]);
    for (const locale of LOCALES) {
      expect(nodesOf(buildHomeJsonLd(locale, SITE)).some((node) => "offers" in node)).toBe(false);
    }
  });

  it("the home FAQ, the catalog list and the breadcrumbs follow the page language", () => {
    const home = nodesOf(buildHomeJsonLd("en", SITE));
    expect(home.some((node) => node["@type"] === "FAQPage")).toBe(true);
    const catalog = nodesOf(buildFeaturesCatalogJsonLd("vi", SITE));
    const items = catalog.filter((node) => node["@type"] === "ListItem" && typeof node.url === "string");
    expect(items).toHaveLength(FEATURE_SLUGS.length);
    expect(items[0]?.url).toBe(`${SITE}/vi/features/${FEATURE_SLUGS[0]}`);
    const detail = nodesOf(buildFeatureDetailJsonLd("en", "quick-search", SITE));
    expect(detail.filter((node) => node["@type"] === "ListItem").map((node) => node.item)).toEqual([
      `${SITE}/en`,
      `${SITE}/en/features`,
      `${SITE}/en/features/quick-search`,
    ]);
  });

  it("(neg) an unknown feature or policy route throws instead of building a page", () => {
    expect(() => buildFeatureDetailJsonLd("en", "nope" as never, SITE)).toThrow(/Unknown feature slug/);
    expect(() => buildPolicyPageJsonLd("de" as never, "privacy", SITE)).toThrow(/Invalid policy route/);
    expect(() => buildPolicyPageJsonLd("en", "cookies" as never, SITE)).toThrow(/Invalid policy route/);
  });
});

describe("routes, sitemap and robots (U2)", () => {
  it("both languages have the same 21 pages: 32 feature paths and 6 policy paths", () => {
    expect(getAllStaticFeaturePaths()).toHaveLength(32);
    expect(getAllStaticPolicyPaths()).toHaveLength(6);
    expect(new Set(getAllStaticFeaturePaths().map((p) => p.params.slug)).size).toBe(16);
  });

  it("the sitemap lists 42 canonical URLs, each with vi, en and x-default alternates and no trailing slash", () => {
    const xml = buildSitemapXml(SITE);
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
    expect(locs).toHaveLength(42);
    expect(new Set(locs).size).toBe(42);
    expect(locs.every((loc) => loc.startsWith(`${SITE}/`) && !loc.endsWith("/"))).toBe(true);
    expect(xml.match(/hreflang="x-default"/g)).toHaveLength(42);
    expect(locs).toContain(`${SITE}/en/features/quick-search`);
    expect(locs).toContain(`${SITE}/vi/privacy`);
  });

  it("robots allows the site and names the sitemap", () => {
    expect(buildRobotsTxt(SITE)).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  });

  it("the sitemap, robots and health endpoints answer with their content types", async () => {
    const sitemap = await sitemapGet({} as never);
    expect(sitemap.headers.get("Content-Type")).toBe("application/xml; charset=utf-8");
    expect(await sitemap.text()).toContain("<urlset");
    const robots = await robotsGet({} as never);
    expect(robots.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    const health = await healthGet({} as never);
    expect(await health.json()).toMatchObject({ status: "ok", service: "nookbar-web" });
    expect(buildHealthPayload("9.9.9").version).toBe("9.9.9");
  });

  it("fx-6: a build given no APP_VERSION, or an empty one, reports package.json's version", () => {
    try {
      vi.stubEnv("APP_VERSION", "");
      expect(buildHealthPayload().version).toBe(packageJson.version);
      vi.stubEnv("APP_VERSION", "2.3.4");
      expect(buildHealthPayload().version).toBe("2.3.4");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
