import fs from "node:fs";
import { checkPage } from "@/lib/claims";
import { allowedNumbers } from "@/data/facts";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  NookBarBrandMark,
  NookBarStatusGlyph,
} from "@/components/NookBarBrandMark";
import * as dataModule from "@/data";
import {
  ALL_SPEC_REQUIREMENT_IDS,
  CONFIGS,
  EXCLUDED_REQUIREMENT_IDS,
  FEATURE_SLUGS,
  assertProductTruthCopy,
  computeSpecCoverage,
  getFeatureBySlug,
  getProductConfig,
  isFeatureSlug,
  isLocale,
  validateBilingualConfigs,
  validateSpecCoverage,
  type ProductConfig,
} from "@/data";

describe("R1, R2 & INV2: 16-feature bilingual catalog, 165/168 (98.21%) spec partition, 1:1 sceneKind, & truth boundaries", () => {
  it("R1.a & R2.a: exposes 16 NookBar features with 1:1 unique sceneKinds and disjointly partitions 165/168 (98.21%) spec IDs in vi and en", () => {
    const vi = getProductConfig("vi");
    const en = getProductConfig("en");

    expect(FEATURE_SLUGS).toHaveLength(16);
    expect(FEATURE_SLUGS).toEqual(
      expect.arrayContaining([
        "retina-zone-wells",
        "global-shortcuts",
        "permissions-onboarding",
        "diagnostics-performance",
      ]),
    );
    expect(vi.features).toHaveLength(16);
    expect(en.features).toHaveLength(16);
    expect(vi.features.map((f) => f.slug)).toEqual([...FEATURE_SLUGS]);
    expect(en.features.map((f) => f.slug)).toEqual([...FEATURE_SLUGS]);

    const sceneSet = new Set(vi.features.map((f) => f.sceneKind));
    expect(sceneSet.size).toBe(16);
    for (const item of vi.features) {
      expect(item.sceneKind).toBe(item.slug);
      expect(item.accentHex).toBe("#0071E3");
    }
    for (const item of en.features) {
      expect(item.accentHex).toBe("#0071E3");
    }
    for (const proj of [...vi.ecosystem, ...en.ecosystem]) {
      expect(proj.accentHex).toBe("#0071E3");
    }

    expect(ALL_SPEC_REQUIREMENT_IDS).toHaveLength(168);
    expect(EXCLUDED_REQUIREMENT_IDS).toEqual(["HIDE-13", "HIDE-20", "PROF-10"]);

    const viCov = computeSpecCoverage(vi);
    const enCov = computeSpecCoverage(en);
    expect(viCov.coveredIds).toBe(165);
    expect(enCov.coveredIds).toBe(165);
    expect(viCov.totalCoveragePercent).toBeGreaterThanOrEqual(98);
    expect(viCov.shippedCoveragePercent).toBe(100);

    for (const slug of FEATURE_SLUGS) {
      expect(isFeatureSlug(slug)).toBe(true);
      const viItem = getFeatureBySlug("vi", slug);
      const enItem = getFeatureBySlug("en", slug);
      expect(viItem).toBeDefined();
      expect(enItem).toBeDefined();
      expect(viItem!.seoDescription.length).toBeGreaterThanOrEqual(50);
      expect(viItem!.seoDescription.length).toBeLessThanOrEqual(160);
      expect(enItem!.seoDescription.length).toBeGreaterThanOrEqual(50);
      expect(enItem!.seoDescription.length).toBeLessThanOrEqual(160);
    }

    expect(isLocale("vi")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isFeatureSlug("nope")).toBe(false);

    expect(() => validateSpecCoverage(vi)).not.toThrow();
    expect(() => validateBilingualConfigs(vi, en)).not.toThrow();
    expect(() => assertProductTruthCopy([vi, en])).not.toThrow();
  });

  it("R1.b & R2.b (neg): rejects excluded IDs, unknown IDs, duplicate IDs, empty IDs, <98% coverage, duplicate sceneKinds, and all vi/en mismatches", () => {
    const vi = CONFIGS.vi;
    const en = CONFIGS.en;

    // Duplicate sceneKind / non-1:1 sceneKind
    const dupSceneBoth = (cfg: ProductConfig): ProductConfig => ({
      ...cfg,
      features: cfg.features.map((f, idx) =>
        idx === 1 ? { ...f, sceneKind: cfg.features[0]!.sceneKind } : f,
      ),
    });
    expect(() =>
      validateBilingualConfigs(dupSceneBoth(vi), dupSceneBoth(en)),
    ).toThrow();

    // Scene kind mismatch between vi and en
    expect(() =>
      validateBilingualConfigs(dupSceneBoth(vi), en),
    ).toThrow();

    // Excluded ID (HIDE-20)
    expect(() =>
      validateSpecCoverage({
        ...vi,
        features: vi.features.map((f, idx) =>
          idx === 0
            ? { ...f, coveredRequirements: [...f.coveredRequirements, "HIDE-20"] }
            : f,
        ),
      }),
    ).toThrow(/excluded/i);

    // Unknown ID
    expect(() =>
      validateSpecCoverage({
        ...vi,
        features: vi.features.map((f, idx) =>
          idx === 0 ? { ...f, coveredRequirements: ["FAKE-99"] } : f,
        ),
      }),
    ).toThrow(/unknown/i);

    // Duplicate ID across two features
    expect(() =>
      validateSpecCoverage({
        ...vi,
        features: vi.features.map((f, idx) =>
          idx === 1
            ? { ...f, coveredRequirements: [...f.coveredRequirements, "HIDE-01"] }
            : f,
        ),
      }),
    ).toThrow(/Duplicate spec requirement/i);

    // Empty coveredRequirements on a feature
    expect(() =>
      validateSpecCoverage({
        ...vi,
        features: vi.features.map((f, idx) =>
          idx === 0 ? { ...f, coveredRequirements: [] } : f,
        ),
      }),
    ).toThrow(/zero spec requirement/i);

    // Dropped coverage (< 98%) while still non-empty per feature
    expect(() =>
      validateSpecCoverage({
        ...vi,
        features: vi.features.map((f, idx) =>
          idx === 0 ? { ...f, coveredRequirements: ["HIDE-01"] } : f,
        ),
      }),
    ).toThrow(/below required 98%/i);

    // Bilingual structural & field mismatches
    expect(() =>
      validateBilingualConfigs(vi, { ...en, features: en.features.slice(0, 2) }),
    ).toThrow();
    expect(() =>
      validateBilingualConfigs({ ...vi, features: vi.features.slice(0, 2) }, en),
    ).toThrow();
    expect(() =>
      validateBilingualConfigs({ ...vi, seoDescription: "too short" }, en),
    ).toThrow();
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          features: vi.features.map((f, i) =>
            i === 0 ? { ...f, slug: "notch-displays" } : f,
          ),
        },
        en,
      ),
    ).toThrow(/slug mismatch/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          features: vi.features.map((f, i) =>
            i === 0 ? { ...f, category: "style-layout" } : f,
          ),
        },
        en,
      ),
    ).toThrow(/Category mismatch/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          features: vi.features.map((f, i) =>
            i === 0 ? { ...f, tileLayout: "quick-modal" } : f,
          ),
        },
        en,
      ),
    ).toThrow(/Tile layout mismatch/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          features: vi.features.map((f, i) =>
            i === 0 ? { ...f, coveredRequirements: ["HIDE-01"] } : f,
          ),
        },
        en,
      ),
    ).toThrow(/coveredRequirements mismatch/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          features: vi.features.map((f, i) => (i === 0 ? { ...f, title: "  " } : f)),
        },
        en,
      ),
    ).toThrow(/Missing title/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          features: vi.features.map((f, i) =>
            i === 0 ? { ...f, shortDescription: "" } : f,
          ),
        },
        en,
      ),
    ).toThrow(/Missing shortDescription/i);
    expect(() =>
      validateBilingualConfigs({ ...vi, ecosystem: vi.ecosystem.slice(0, 2) }, en),
    ).toThrow(/at least 4 ecosystem/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          ecosystem: vi.ecosystem.map((p, i) =>
            i === 0 ? { ...p, id: "other" } : p,
          ),
        },
        en,
      ),
    ).toThrow(/Ecosystem project id mismatch/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          features: vi.features.map((f, i) =>
            i === 0 ? { ...f, accentHex: "#F472B6" } : f,
          ),
        },
        en,
      ),
    ).toThrow(/Single-accent discipline/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          ecosystem: vi.ecosystem.map((p, i) =>
            i === 0 ? { ...p, accentHex: "#38BDF8" } : p,
          ),
        },
        en,
      ),
    ).toThrow(/Single-accent discipline/i);
  });

  it("R2.b (neg): rejects false claims about Mac App Store, network telemetry, Input Monitoring, root daemon, or MenuBarClientCore", () => {
    const baseVi = getProductConfig("vi");
    const violations = [
      "Tải trực tiếp trên Mac App Store chính thức của Apple",
      "Sends anonymous cloud telemetry and analytics over the network",
      "Yêu cầu cấp quyền Input Monitoring để bắt phím toàn cục",
      "Installs a privileged root helper daemon in /Library/PrivilegedHelperTools",
      "Ẩn biểu tượng bằng private framework MenuBarClientCore của macOS 27",
      "Nhập trực tiếp cấu hình từ trình quản lý thanh menu khác",
    ];

    for (const badClaim of violations) {
      const tampered: ProductConfig = {
        ...baseVi,
        seoDescription: badClaim,
      };
      expect(() => assertProductTruthCopy([tampered])).toThrow();
    }
  });

  it("SPEC-NOOKBAR-2026-11-27-001 R1 & R2: enforces Cobalt squircle brand assets, 1200x630 og-nookbar.png, 120 Hz & macOS 26/27 parity, comparisonRows (>=5), faqItems (>=6), and rejects raw backticks or internal web stack terms", () => {
    const vi = getProductConfig("vi");
    const en = getProductConfig("en");

    // Brand assets: Cobalt squircle (#3898FF -> #005BB5), no fake #09090B notch logo in favicon, and valid 1200x630 PNG OG image
    const publicDir = path.resolve(__dirname, "../../public");
    const faviconSvg = fs.readFileSync(path.join(publicDir, "favicon.svg"), "utf8");
    expect(faviconSvg).toContain("#3898FF");
    expect(faviconSvg).toContain("#005BB5");
    expect(faviconSvg).not.toContain("#09090B");

    const ogSvg = fs.readFileSync(path.join(publicDir, "og-nookbar.svg"), "utf8");
    expect(ogSvg).toContain("#3898FF");
    expect(ogSvg).not.toContain("‹ NB");
    // fx-18: the social card says what the pages say: no 120 Hz headline, the 48 pt clearance opt-in, no tested-on
    // claim for macOS 26, and no network figure; its text passes the same claim rules as a page.
    const cardText = [...ogSvg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join("\n");
    expect(checkPage("/en/og-card", `<html lang="en"><body>${cardText.replace(/\n/g, "<br>")}</body></html>`, allowedNumbers())).toEqual([]);
    expect(cardText).not.toMatch(/sculpted at 120 Hz|120 HZ MOTION|TAHOE &amp; 27|0 Net|48pt SAFE/);
    expect(cardText).toContain("48 pt OPT-IN");
    // Review F1: no private-use character, such as Apple's logo, which the pages dropped too (D5).
    expect(ogSvg).not.toMatch(/[\uE000-\uF8FF]/u);
    expect(cardText).toContain("TESTED ON MACOS 27");

    const ogPngPath = path.join(publicDir, "og-nookbar.png");
    expect(fs.existsSync(ogPngPath)).toBe(true);
    const pngHeader = fs.readFileSync(ogPngPath);
    // PNG magic signature + IHDR 1200 x 630 dimensions at bytes 16..23
    expect(pngHeader.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(pngHeader.readUInt32BE(16)).toBe(1200);
    expect(pngHeader.readUInt32BE(20)).toBe(630);

    // Bilingual ComparisonRows (>= 5) and FaqItems (>= 6) + new UILabels keys
    expect(vi.comparisonRows.length).toBeGreaterThanOrEqual(5);
    expect(en.comparisonRows.length).toBe(vi.comparisonRows.length);
    expect(vi.comparisonRows.map((r) => r.id)).toEqual(
      en.comparisonRows.map((r) => r.id),
    );
    expect(vi.faqItems.length).toBeGreaterThanOrEqual(6);
    expect(en.faqItems.length).toBe(vi.faqItems.length);
    expect(vi.faqItems.map((q) => q.id)).toEqual(en.faqItems.map((q) => q.id));

    expect(vi.labels.navPlayground).toBeTruthy();
    expect(vi.labels.navComparison).toBeTruthy();
    expect(vi.labels.navFaq).toBeTruthy();
    expect(vi.labels.categoryGroupAriaLabel).toBeTruthy();
    expect(vi.labels.featuresDirectoryTitle).not.toContain("SEO Directory");

    // Figures are checked against the truth list (claims.test.ts), not pinned here.
    const allViText = JSON.stringify(vi);
    const allEnText = JSON.stringify(en);
    expect(allViText).not.toContain("`RuleTrigger`");
    expect(allEnText).not.toContain("`RuleTrigger`");

    // R2.b (neg): reject raw backticks, leaked web framework terms, and comparison/FAQ bilingual mismatches
    expect(() =>
      assertProductTruthCopy([
        {
          ...vi,
          features: vi.features.map((f, idx) =>
            idx === 0 ? { ...f, shortDescription: "Có chứa `RawBacktick` lỗi" } : f,
          ),
        },
      ]),
    ).toThrow(/backtick/i);

    expect(() =>
      assertProductTruthCopy([
        {
          ...en,
          labels: {
            ...en.labels,
            featuresPageSubtitle: "Powered by Remotion animations and SEO Directory",
          },
        },
      ]),
    ).toThrow(/internal web/i);

    expect(() =>
      assertProductTruthCopy([
        {
          ...en,
          labels: {
            ...en.labels,
            heroSubheadline: "Built with GSAP ScrollTrigger 3D animations on macOS",
          },
        },
      ]),
    ).toThrow(/internal web/i);

    expect(() =>
      assertProductTruthCopy([
        {
          ...vi,
          labels: {
            ...vi.labels,
            heroSubheadline: "Ứng dụng macOS chạy bằng ScrollTrigger mượt mà",
          },
        },
      ]),
    ).toThrow(/internal web/i);

    expect(() =>
      validateBilingualConfigs(
        { ...vi, comparisonRows: vi.comparisonRows.slice(0, 2) },
        en,
      ),
    ).toThrow(/comparisonRows/i);
    expect(() =>
      validateBilingualConfigs(vi, {
        ...en,
        comparisonRows: en.comparisonRows.slice(0, 2),
      }),
    ).toThrow(/comparisonRows/i);

    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          comparisonRows: vi.comparisonRows.map((r, i) =>
            i === 0 ? { ...r, id: "other-id" } : r,
          ),
        },
        en,
      ),
    ).toThrow(/comparisonRows/i);

    expect(() =>
      validateBilingualConfigs(
        { ...vi, faqItems: vi.faqItems.slice(0, 2) },
        en,
      ),
    ).toThrow(/faqItems/i);
    expect(() =>
      validateBilingualConfigs(vi, {
        ...en,
        faqItems: en.faqItems.slice(0, 2),
      }),
    ).toThrow(/faqItems/i);

    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          faqItems: vi.faqItems.map((q, i) =>
            i === 0 ? { ...q, id: "other-faq" } : q,
          ),
        },
        en,
      ),
    ).toThrow(/faqItems/i);

    // NookBarBrandMark and all 4 NookBarStatusGlyph styles render clean vector markup
    const markDefault = renderToStaticMarkup(React.createElement(NookBarBrandMark));
    const markCustom = renderToStaticMarkup(
      React.createElement(NookBarBrandMark, { size: 40, className: "drop-shadow" }),
    );
    expect(markDefault).toContain("#3898FF");
    expect(markDefault).toContain("#005BB5");
    expect(markCustom).toContain('width="40"');
    expect(markCustom).toContain("drop-shadow");

    const glyphDefault = renderToStaticMarkup(React.createElement(NookBarStatusGlyph));
    const glyphChevronClosed = renderToStaticMarkup(
      React.createElement(NookBarStatusGlyph, {
        style: "chevron",
        expanded: false,
        className: "text-white",
      }),
    );
    const glyphChevronOpen = renderToStaticMarkup(
      React.createElement(NookBarStatusGlyph, { style: "chevron", expanded: true }),
    );
    const glyphBolt = renderToStaticMarkup(
      React.createElement(NookBarStatusGlyph, { style: "bolt", size: 16 }),
    );
    const glyphSparkles = renderToStaticMarkup(
      React.createElement(NookBarStatusGlyph, { style: "sparkles", size: 16 }),
    );
    expect(glyphDefault).toContain('data-glyph-style="nookbar"');
    expect(glyphChevronClosed).toContain("rotate(0deg)");
    expect(glyphChevronOpen).toContain("rotate(180deg)");
    expect(glyphBolt).toContain('data-glyph-style="bolt"');
    expect(glyphSparkles).toContain('data-glyph-style="sparkles"');
  });

  it("SPEC-NOOKBAR-2026-11-27-002 R1.a & R1.b: validates bilingual privacy, terms, and security policy pages, All rights reserved copyright, ADR-FURL-2026-11-10-003 AXPress boundary, and OSI/cookie truth guards", () => {
    const api = dataModule as Record<string, unknown>;
    const policySlugs = api.POLICY_SLUGS as readonly string[] | undefined;
    const isPolicySlugFn = api.isPolicySlug as
      | ((v: string | undefined) => boolean)
      | undefined;
    const getPolicyBySlugFn = api.getPolicyBySlug as
      | ((locale: "vi" | "en", slug: string) => Record<string, unknown> | undefined)
      | undefined;

    expect(policySlugs).toEqual(["privacy", "terms", "security"]);
    expect(isPolicySlugFn?.("privacy")).toBe(true);
    expect(isPolicySlugFn?.("terms")).toBe(true);
    expect(isPolicySlugFn?.("security")).toBe(true);
    expect(isPolicySlugFn?.("cookies")).toBe(false);
    expect(isPolicySlugFn?.(undefined)).toBe(false);

    const vi = getProductConfig("vi") as unknown as Record<string, unknown>;
    const en = getProductConfig("en") as unknown as Record<string, unknown>;
    const viLabels = vi.labels as Record<string, string>;
    const enLabels = en.labels as Record<string, string>;

    expect(viLabels.footerCopyright).toContain("Bảo lưu mọi quyền.");
    expect(enLabels.footerCopyright).toContain("All rights reserved.");
    expect(viLabels.footerLegalTitle).toBeTruthy();
    expect(enLabels.footerLegalTitle).toBeTruthy();
    expect(viLabels.policyEffectiveLabel).toBeTruthy();
    expect(viLabels.policyCrossNavTitle).toBeTruthy();
    expect(viLabels.policyContactTitle).toBeTruthy();

    const viPolicies = vi.policies as Array<{
      slug: string;
      title: string;
      heroLead: string;
      seoDescription: string;
      effectiveDate: string;
      summaryMetrics: Array<{ label: string; value: string }>;
      sections: Array<{ id: string; title: string; summary: string; bullets: string[] }>;
      contacts: Array<{ label: string; value: string; href?: string }>;
    }>;
    const enPolicies = en.policies as typeof viPolicies;

    expect(viPolicies).toHaveLength(3);
    expect(enPolicies).toHaveLength(3);
    expect(viPolicies.map((p) => p.slug)).toEqual(["privacy", "terms", "security"]);
    expect(enPolicies.map((p) => p.slug)).toEqual(["privacy", "terms", "security"]);

    // Terms and Security changed with the download section (SPEC-NOOKBAR-2026-11-30-001 R3); Privacy did not.
    const effective = ["2026-11-27", "2026-11-30", "2026-11-30"];
    for (let idx = 0; idx < 3; idx += 1) {
      const vp = viPolicies[idx]!;
      const ep = enPolicies[idx]!;
      expect(vp.effectiveDate).toBe(effective[idx]);
      expect(ep.effectiveDate).toBe(effective[idx]);
      expect(vp.summaryMetrics.length).toBeGreaterThanOrEqual(3);
      expect(ep.summaryMetrics.length).toBeGreaterThanOrEqual(3);
      expect(vp.sections.length).toBeGreaterThanOrEqual(4);
      expect(vp.sections.map((s) => s.id)).toEqual(ep.sections.map((s) => s.id));
      for (const sec of [...vp.sections, ...ep.sections]) {
        expect(sec.bullets.length).toBeGreaterThan(0);
      }
      // R2: the official channel is published with the public release, so no contact links anywhere yet.
      expect(vp.contacts.length).toBeGreaterThan(0);
      expect(vp.contacts.map((c) => c.href)).toEqual(vp.contacts.map(() => undefined));
      expect(ep.contacts.map((c) => c.href)).toEqual(ep.contacts.map(() => undefined));
      expect(vp.seoDescription.length).toBeGreaterThanOrEqual(50);
      expect(vp.seoDescription.length).toBeLessThanOrEqual(160);
      expect(ep.seoDescription.length).toBeGreaterThanOrEqual(50);
      expect(ep.seoDescription.length).toBeLessThanOrEqual(160);
    }

    const viSec = getPolicyBySlugFn?.("vi", "security");
    const enSec = getPolicyBySlugFn?.("en", "security");
    expect(viSec).toBeDefined();
    expect(enSec).toBeDefined();
    expect(JSON.stringify(viSec)).toContain("AXPress");
    expect(JSON.stringify(enSec)).toContain("AXPress");
    expect(getPolicyBySlugFn?.("vi", "unknown")).toBeUndefined();

    // R1.b (neg): structural & content validation failures
    const baseVi = CONFIGS.vi as unknown as Record<string, unknown>;
    const baseEn = CONFIGS.en as unknown as Record<string, unknown>;

    expect(() =>
      validateBilingualConfigs(
        { ...CONFIGS.vi, ...({ policies: viPolicies.slice(0, 2) } as object) },
        CONFIGS.en,
      ),
    ).toThrow(/policies/i);
    expect(() =>
      validateBilingualConfigs(CONFIGS.vi, {
        ...CONFIGS.en,
        ...({ policies: enPolicies.slice(0, 2) } as object),
      }),
    ).toThrow(/policies/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...(baseVi as unknown as ProductConfig),
          ...({
            policies: viPolicies.map((p, i) =>
              i === 0 ? { ...p, slug: "terms" } : p,
            ),
          } as object),
        },
        CONFIGS.en,
      ),
    ).toThrow(/policy slug/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...(baseVi as unknown as ProductConfig),
          ...({
            policies: viPolicies.map((p, i) =>
              i === 0 ? { ...p, title: "   " } : p,
            ),
          } as object),
        },
        CONFIGS.en,
      ),
    ).toThrow(/title/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...(baseVi as unknown as ProductConfig),
          ...({
            policies: viPolicies.map((p, i) =>
              i === 0 ? { ...p, effectiveDate: "" } : p,
            ),
          } as object),
        },
        CONFIGS.en,
      ),
    ).toThrow(/effectiveDate/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...(baseVi as unknown as ProductConfig),
          ...({
            policies: viPolicies.map((p, i) =>
              i === 0 ? { ...p, summaryMetrics: p.summaryMetrics.slice(0, 1) } : p,
            ),
          } as object),
        },
        CONFIGS.en,
      ),
    ).toThrow(/summaryMetrics/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...(baseVi as unknown as ProductConfig),
          ...({
            policies: viPolicies.map((p, i) =>
              i === 0 ? { ...p, sections: p.sections.slice(0, 2) } : p,
            ),
          } as object),
        },
        CONFIGS.en,
      ),
    ).toThrow(/sections/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...(baseVi as unknown as ProductConfig),
          ...({
            policies: viPolicies.map((p, i) =>
              i === 0
                ? {
                    ...p,
                    sections: p.sections.map((s, si) =>
                      si === 0 ? { ...s, id: "mismatched-sec" } : s,
                    ),
                  }
                : p,
            ),
          } as object),
        },
        CONFIGS.en,
      ),
    ).toThrow(/section id mismatch/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...(baseVi as unknown as ProductConfig),
          ...({
            policies: viPolicies.map((p, i) =>
              i === 0
                ? {
                    ...p,
                    sections: p.sections.map((s, si) =>
                      si === 0 ? { ...s, bullets: [] } : s,
                    ),
                  }
                : p,
            ),
          } as object),
        },
        CONFIGS.en,
      ),
    ).toThrow(/bullets/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...(baseVi as unknown as ProductConfig),
          ...({
            policies: viPolicies.map((p, i) =>
              i === 0
                ? {
                    ...p,
                    contacts: [{ label: "Email", value: "x", href: "https://example.com" }],
                  }
                : p,
            ),
          } as object),
        },
        CONFIGS.en,
      ),
    ).toThrow(/contacts/i);
    expect(() =>
      validateBilingualConfigs(
        {
          ...(baseVi as unknown as ProductConfig),
          ...({
            policies: viPolicies.map((p, i) =>
              i === 0 ? { ...p, seoDescription: "too short" } : p,
            ),
          } as object),
        },
        CONFIGS.en,
      ),
    ).toThrow(/SEO description/i);

    // Forbidden OSI open-source & cookie/tracker claims + raw backtick in policy copy
    const badPolicyClaims = [
      "Released as open-source software under the MIT License",
      "Phát hành dưới dạng phần mềm mã nguồn mở giấy phép Apache 2.0",
      "Uses Google Analytics cookies to track visitors across sessions",
      "Trang web lưu cookie theo dõi bên thứ ba trên trình duyệt",
      "Chứa dấu `backtick` thô trong điều khoản",
    ];
    for (const bad of badPolicyClaims) {
      expect(() =>
        assertProductTruthCopy([
          {
            ...(baseEn as unknown as ProductConfig),
            ...({
              policies: enPolicies.map((p, i) =>
                i === 0 ? { ...p, heroLead: bad } : p,
              ),
            } as object),
          },
        ]),
      ).toThrow();
    }
  });
});
