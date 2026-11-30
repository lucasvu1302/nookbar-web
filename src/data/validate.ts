import { claimIndex, claimNumbers, NOOKBAR_REPO_HREF } from "../lib/claims";
import { validateSpecCoverage } from "./coverage";
import { RELEASE_CHIPS, type ReleaseFacts } from "./facts";
import {
  BRAND_ACCENT_HEX,
  FEATURE_SLUGS,
  POLICY_SLUGS,
  type EcosystemProject,
  type ProductConfig,
} from "./schema";

/**
 * What each sibling app's own repository says, for the ecosystem cards (r3-c2-c3-web-ecosystem-sibling-truth-6):
 * its least macOS version, and whether it has a public page to link to.
 */
export const SIBLING_FACTS: Readonly<Record<string, { readonly minimumMacOS: number; readonly publicPage: boolean }>> = {
  switchboard: { minimumMacOS: 26, publicPage: true },
  clarify: { minimumMacOS: 26, publicPage: true },
  pureshot: { minimumMacOS: 15, publicPage: false },
  purgr: { minimumMacOS: 14, publicPage: false },
};

/** A phrase NookBar's own copy must not carry (R1 of SPEC-WEB-2026-11-28-001, R3 and R4 of SPEC-NOOKBAR-2026-11-30-001). */
interface ProductRule {
  readonly pattern: RegExp;
  readonly reason: string;
  /**
   * A negation in the three words before the match, in the same clause, makes it true ("never needs Input
   * Monitoring", "not notarized"); a claim in the next clause stands ("not notarized today, notarized next month").
   */
  readonly negatable: boolean;
}

const FORBIDDEN_PRODUCT_PATTERNS: readonly ProductRule[] = [
  {
    pattern:
      /(?:tải|phát hành|mua|có)\s+(?:trực\s+tiếp\s+)?trên\s+mac\s+app\s+store|(?:available|downloadable|distributed|sold)\s+on\s+(?:the\s+)?mac\s+app\s+store/i,
    reason: "NookBar ships outside the Mac App Store, on GitHub Releases",
    negatable: true,
  },
  {
    pattern: /developer\s*id/i,
    reason: "NookBar has no Developer ID: its builds are signed ad hoc (ADR-FURL-2026-11-30-001)",
    negatable: false,
  },
  {
    pattern: /notari[sz]|công\s+chứng/i,
    reason: "NookBar's builds are not notarized (ADR-FURL-2026-11-30-001): only a negated mention is true",
    negatable: true,
  },
  {
    pattern: /coming\s+soon|\bnot\s+(?:yet\s+)?released\b|sắp\s+ra\s+mắt|chưa\s+(?:được\s+)?phát\s+hành/i,
    reason: "NookBar's builds are on GitHub Releases (R3 of SPEC-NOOKBAR-2026-11-30-001)",
    negatable: false,
  },
  {
    pattern:
      /(?:gửi|thu thập)\s+(?:dữ liệu\s+)?(?:telemetry|phân tích)|sends?\s+(?:anonymous\s+)?(?:cloud\s+)?telemetry|cloud\s+analytics/i,
    reason: "NookBar opens no network connection and collects no telemetry",
    negatable: true,
  },
  {
    pattern:
      /(?:yêu cầu|cần|xin)(?:\s+cấp)?\s+quyền\s+input\s+monitoring|(?:requires?|needs?|asks?\s+for)\s+input\s+monitoring|input\s+monitoring\s+(?:is\s+)?required/i,
    reason: "NookBar registers Carbon hotkeys and never needs Input Monitoring",
    negatable: true,
  },
  {
    pattern:
      /installs?\s+a\s+privileged\s+(?:root\s+)?helper|\/Library\/PrivilegedHelperTools|tiến trình nền\s+đặc quyền\s*root/i,
    reason: "NookBar uses only its embedded unprivileged NookBarScanner XPC service",
    negatable: true,
  },
  {
    pattern: /(?:uses?|powered\s+by)\s+(?:private\s+)?menubarclientcore|bằng\s+(?:private\s+framework\s+)?menubarclientcore/i,
    reason: "NookBar rejected MenuBarClientCore (HIDE-20) in favor of crash-safe AppKit dividers",
    negatable: true,
  },
  {
    pattern:
      /NookBarScanner[^.!?\n]{0,80}(?:read-only|chỉ đọc)|(?:read-only|chỉ đọc)[^.!?\n]{0,80}NookBarScanner/i,
    reason: "NookBarScanner reads other apps and also presses an item that has no room",
    negatable: false,
  },
  {
    pattern:
      /public\s+apple\s+documentation|tài\s+liệu\s+công\s+khai\s+của\s+apple|free\s+of\s+private\s+apis?/i,
    reason: "NookBar calls one private AppKit selector behind an adapter with a public fallback",
    negatable: false,
  },
  {
    pattern:
      /(?:imports?|migrates?)\s+(?:profiles?|settings|layouts?)\s+from\s+(?:other|third[- ]party|external)\s+menu\s*bar\s+managers?|nhập\s+(?:trực\s+tiếp\s+)?(?:cấu\s+hình|hồ\s+sơ)\s+từ\s+(?:ứng\s+dụng|trình)\s+quản\s+lý\s+thanh\s+menu\s+khác/i,
    reason:
      "NookBar imports only its own JSON schemas and never claims third-party menu bar manager migration (ADR-FURL-2026-10-21-002)",
    negatable: false,
  },
  {
    pattern: /`/,
    reason: "Raw backtick character leaked into product prose",
    negatable: false,
  },
  {
    pattern: /\b(?:remotion|astro|gsap|scrolltrigger)\b|seo\s+directory/i,
    reason: "Leaked internal web stack term in macOS product prose",
    negatable: false,
  },
  {
    pattern:
      /\b(?:open[- ]source\s+(?:software|license)|mit\s+license|apache(?:-|\s+)2(?:\.0)?|gpl(?:-?v?[23])?|bsd\s+license)\b|phần\s+mềm\s+mã\s+nguồn\s+mở|giấy\s+phép\s+(?:mã\s+nguồn\s+mở|mit|apache|gpl|bsd)/i,
    reason:
      "NookBar is free-to-use software with all rights reserved by LucasVu Labs, not OSI open-source",
    negatable: true,
  },
  {
    pattern:
      /\b(?:uses?\s+(?:google\s+analytics\s+)?cookies?|third[- ]party\s+(?:analytics\s+)?track(?:er|ing)s?)\b|(?:lưu|dùng|sử\s+dụng)\s+cookie(?:\s+theo\s+dõi)?/i,
    reason: "NookBar web sets zero cookies and embeds zero third-party trackers",
    negatable: true,
  },
];

/** Whether `rule` finds a claim in `text`: a match, not negated in its own clause when it may be negated. */
export function breaksRule(rule: ProductRule, text: string): boolean {
  return claimIndex(rule.pattern, rule.negatable, text) !== undefined;
}

/** Every string in `value`, with its path: the fields a page can show, examples and shortcuts included. */
function stringFields(value: unknown, path: string, out: { path: string; text: string }[]): void {
  if (typeof value === "string") {
    out.push({ path, text: value });
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => stringFields(item, `${path}[${index}]`, out));
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) stringFields(item, path ? `${path}.${key}` : key, out);
  }
}

/** The fields that are identifiers or design tokens, not copy. */
const NOT_COPY = new Set(["slug", "sceneKind", "tileLayout", "iconName", "accentHex", "category", "href", "locale", "kind"]);

function copyFields(value: unknown): { path: string; text: string }[] {
  const all: { path: string; text: string }[] = [];
  stringFields(value, "", all);
  return all.filter(({ path }) => {
    const key = path.replace(/\[\d+\]/g, "").split(".").pop() ?? "";
    return !NOT_COPY.has(key) && !path.includes("coveredRequirements");
  });
}

/** The numbers with a unit across `value`'s copy, sorted and without duplicates, for vi/en parity. */
function numbersIn(value: unknown): string {
  return [...new Set(copyFields(value).flatMap(({ text }) => claimNumbers(text)))].sort().join(" ");
}

function assertSeoDescriptionRange(label: string, text: string): void {
  const len = text.trim().length;
  if (len < 50 || len > 160) {
    throw new Error(
      `SEO description out of [50, 160] range (${len} chars) for ${label}`,
    );
  }
}

export function validateBilingualConfigs(
  vi: ProductConfig,
  en: ProductConfig,
): void {
  assertSeoDescriptionRange("vi.seoDescription", vi.seoDescription);
  assertSeoDescriptionRange("en.seoDescription", en.seoDescription);
  assertSeoDescriptionRange(
    "vi.labels.featuresSeoDescription",
    vi.labels.featuresSeoDescription,
  );
  assertSeoDescriptionRange(
    "en.labels.featuresSeoDescription",
    en.labels.featuresSeoDescription,
  );

  if (vi.features.length !== FEATURE_SLUGS.length) {
    throw new Error(
      `Expected vi to have ${FEATURE_SLUGS.length} features, got ${vi.features.length}`,
    );
  }
  if (en.features.length !== FEATURE_SLUGS.length) {
    throw new Error(
      `Expected en to have ${FEATURE_SLUGS.length} features, got ${en.features.length}`,
    );
  }

  const seenScenes = new Set<string>();

  for (let index = 0; index < FEATURE_SLUGS.length; index += 1) {
    const expectedSlug = FEATURE_SLUGS[index]!;
    const viItem = vi.features[index]!;
    const enItem = en.features[index]!;

    if (viItem.slug !== expectedSlug || enItem.slug !== expectedSlug) {
      throw new Error(
        `Feature slug mismatch at index ${index}: expected ${expectedSlug}, got vi=${viItem.slug}, en=${enItem.slug}`,
      );
    }
    if (viItem.category !== enItem.category) {
      throw new Error(`Category mismatch for slug "${expectedSlug}"`);
    }
    if (viItem.tileLayout !== enItem.tileLayout) {
      throw new Error(`Tile layout mismatch for slug "${expectedSlug}"`);
    }
    if (viItem.sceneKind !== enItem.sceneKind) {
      throw new Error(`Scene kind mismatch for slug "${expectedSlug}"`);
    }
    if (viItem.sceneKind !== expectedSlug) {
      throw new Error(
        `Expected 1:1 sceneKind "${expectedSlug}", got "${viItem.sceneKind}"`,
      );
    }
    if (seenScenes.has(viItem.sceneKind)) {
      throw new Error(`Duplicate sceneKind "${viItem.sceneKind}"`);
    }
    seenScenes.add(viItem.sceneKind);

    if (
      viItem.coveredRequirements.join(",") !==
      enItem.coveredRequirements.join(",")
    ) {
      throw new Error(
        `coveredRequirements mismatch between vi and en for slug "${expectedSlug}"`,
      );
    }
    if (
      viItem.accentHex !== BRAND_ACCENT_HEX ||
      enItem.accentHex !== BRAND_ACCENT_HEX
    ) {
      throw new Error(
        `Single-accent discipline violation for slug "${expectedSlug}": expected ${BRAND_ACCENT_HEX}`,
      );
    }
    if (!viItem.title.trim() || !enItem.title.trim()) {
      throw new Error(`Missing title for feature slug "${expectedSlug}"`);
    }
    if (!viItem.shortDescription.trim() || !enItem.shortDescription.trim()) {
      throw new Error(`Missing shortDescription for slug "${expectedSlug}"`);
    }
    assertSeoDescriptionRange(`vi.${expectedSlug}`, viItem.seoDescription);
    assertSeoDescriptionRange(`en.${expectedSlug}`, enItem.seoDescription);
  }

  validateSpecCoverage(vi);
  validateSpecCoverage(en);

  if (vi.comparisonRows.length < 5 || en.comparisonRows.length < 5) {
    throw new Error(
      `Expected at least 5 comparisonRows in both vi and en, got vi=${vi.comparisonRows.length}, en=${en.comparisonRows.length}`,
    );
  }
  const viCompIds = vi.comparisonRows.map((r) => r.id).join(",");
  const enCompIds = en.comparisonRows.map((r) => r.id).join(",");
  if (viCompIds !== enCompIds) {
    throw new Error(
      `comparisonRows id mismatch between vi and en: ${viCompIds} vs ${enCompIds}`,
    );
  }

  if (vi.faqItems.length < 6 || en.faqItems.length < 6) {
    throw new Error(
      `Expected at least 6 faqItems in both vi and en, got vi=${vi.faqItems.length}, en=${en.faqItems.length}`,
    );
  }
  const viFaqIds = vi.faqItems.map((q) => q.id).join(",");
  const enFaqIds = en.faqItems.map((q) => q.id).join(",");
  if (viFaqIds !== enFaqIds) {
    throw new Error(
      `faqItems id mismatch between vi and en: ${viFaqIds} vs ${enFaqIds}`,
    );
  }

  if (vi.ecosystem.length < 4 || en.ecosystem.length < 4) {
    throw new Error("Expected at least 4 ecosystem projects in both vi and en");
  }

  const viEcoIds = vi.ecosystem.map((p) => p.id).join(",");
  const enEcoIds = en.ecosystem.map((p) => p.id).join(",");
  if (viEcoIds !== enEcoIds) {
    throw new Error(`Ecosystem project id mismatch: ${viEcoIds} vs ${enEcoIds}`);
  }

  for (const proj of [...vi.ecosystem, ...en.ecosystem]) {
    if (proj.accentHex !== BRAND_ACCENT_HEX) {
      throw new Error(
        `Single-accent discipline violation for ecosystem "${proj.id}": expected ${BRAND_ACCENT_HEX}`,
      );
    }
  }

  if (
    vi.policies.length !== POLICY_SLUGS.length ||
    en.policies.length !== POLICY_SLUGS.length
  ) {
    throw new Error(
      `Expected ${POLICY_SLUGS.length} policies in both vi and en, got vi=${vi.policies.length}, en=${en.policies.length}`,
    );
  }

  for (let idx = 0; idx < POLICY_SLUGS.length; idx += 1) {
    const expectedPolicy = POLICY_SLUGS[idx]!;
    const viPol = vi.policies[idx]!;
    const enPol = en.policies[idx]!;

    if (viPol.slug !== expectedPolicy || enPol.slug !== expectedPolicy) {
      throw new Error(
        `Policy slug mismatch at index ${idx}: expected ${expectedPolicy}, got vi=${viPol.slug}, en=${enPol.slug}`,
      );
    }
    if (
      !viPol.title.trim() ||
      !enPol.title.trim() ||
      !viPol.heroLead.trim() ||
      !enPol.heroLead.trim()
    ) {
      throw new Error(`Missing title or heroLead for policy "${expectedPolicy}"`);
    }
    if (!viPol.effectiveDate.trim() || !enPol.effectiveDate.trim()) {
      throw new Error(`Missing effectiveDate for policy "${expectedPolicy}"`);
    }
    if (viPol.summaryMetrics.length < 3 || enPol.summaryMetrics.length < 3) {
      throw new Error(
        `Expected at least 3 summaryMetrics for policy "${expectedPolicy}"`,
      );
    }
    if (viPol.sections.length < 4 || enPol.sections.length < 4) {
      throw new Error(
        `Expected at least 4 sections for policy "${expectedPolicy}"`,
      );
    }
    const viSecIds = viPol.sections.map((s) => s.id).join(",");
    const enSecIds = enPol.sections.map((s) => s.id).join(",");
    if (viSecIds !== enSecIds) {
      throw new Error(
        `Policy section id mismatch for "${expectedPolicy}": ${viSecIds} vs ${enSecIds}`,
      );
    }
    if ([...viPol.sections, ...enPol.sections].some((s) => s.bullets.length === 0)) {
      throw new Error(
        `Expected non-empty bullets in every section of policy "${expectedPolicy}"`,
      );
    }
    // Both languages name the same channels: same count, and the same link (or none) for each (R2).
    if (
      viPol.contacts.length === 0 ||
      viPol.contacts.length !== enPol.contacts.length ||
      viPol.contacts.some((contact, idx) => contact.href !== enPol.contacts[idx]?.href)
    ) {
      throw new Error(`Policy contacts differ between vi and en for policy "${expectedPolicy}"`);
    }
    for (const contact of [...viPol.contacts, ...enPol.contacts]) {
      // The repository's issues and advisories are no contact channel until the owner names one (R2.a).
      if (contact.href && NOOKBAR_REPO_HREF.test(contact.href)) {
        throw new Error(`Policy "${expectedPolicy}" links into NookBar's repository: ${contact.href}`);
      }
    }
    assertSeoDescriptionRange(`vi.policy.${expectedPolicy}`, viPol.seoDescription);
    assertSeoDescriptionRange(`en.policy.${expectedPolicy}`, enPol.seoDescription);
  }
}

export function assertProductTruthCopy(
  configs: readonly ProductConfig[],
): void {
  for (const config of configs) {
    // Every string of NookBar's own copy, examples and shortcuts included; the sibling apps have rules of their own.
    const { ecosystem, ...own } = config;
    const violations: string[] = [];
    for (const { path, text } of copyFields(own)) {
      for (const rule of FORBIDDEN_PRODUCT_PATTERNS) {
        if (breaksRule(rule, text)) violations.push(`${path}: ${rule.reason}`);
      }
    }
    if (violations.length > 0) {
      throw new Error(`Product truth boundary violation in locale "${config.locale}": ${violations.join("; ")}`);
    }
    assertSiblingFacts(config.locale, ecosystem);
  }
}

/** The sibling apps' cards against what their repositories say (r3-c2-c3-web-ecosystem-sibling-truth-3, -6). */
export function assertSiblingFacts(locale: string, projects: readonly EcosystemProject[]): void {
  for (const project of projects) {
    const fact = SIBLING_FACTS[project.id];
    if (!fact) throw new Error(`No sibling facts for ecosystem project "${project.id}"`);
    if (!project.badge.includes(`macOS ${fact.minimumMacOS}+`)) {
      throw new Error(`Ecosystem "${project.id}" (${locale}) must say macOS ${fact.minimumMacOS}+`);
    }
    if (project.released !== fact.publicPage || Boolean(project.href) !== fact.publicPage) {
      throw new Error(`Ecosystem "${project.id}" (${locale}) links a page only when it has a public one`);
    }
    if (project.href) {
      const url = new URL(project.href);
      if (url.protocol !== "https:" || !url.hostname.includes(project.id)) {
        throw new Error(`Ecosystem "${project.id}" (${locale}) must link its own page, not ${project.href}`);
      }
    }
  }
}

/** The release the download section links, checked at build time (R1 of SPEC-NOOKBAR-2026-11-30-001). */
export function assertReleaseFacts(release: ReleaseFacts): void {
  const problems: string[] = [];
  if (!/^[\w.-]+\/[\w.-]+$/.test(release.repository)) {
    problems.push(`repository "${release.repository}" is not owner/name`);
  }
  // The one link into the repository: its latest release, over https, under the repository's current name.
  const latest = `https://github.com/${release.repository}/releases/latest`;
  if (release.url !== latest) problems.push(`url ${release.url} is not ${latest}`);
  for (const chip of RELEASE_CHIPS) {
    // The names app/scripts/package-release.sh gives its disk images.
    const packed = `NookBar_<version>_${chip}.dmg`;
    if (release.diskImages[chip] !== packed) problems.push(`the ${chip} disk image ${release.diskImages[chip]} is not ${packed}`);
  }
  if (!release.quarantineCommand.trim()) problems.push("quarantineCommand is empty");
  for (const [claim, source] of Object.entries(release.sources)) {
    if (source.trim().length <= 10) problems.push(`${claim} has no source`);
  }
  if (problems.length > 0) throw new Error(`NookBar's release facts: ${problems.join("; ")}`);
}

/** vi and en state the same figures for the same item (r1-web-content-truth-14). */
export function assertNumberParity(vi: ProductConfig, en: ProductConfig): void {
  // Every label (the hero metrics and safety pillars among them) and every automation example too (fx-26).
  const labels = vi.labels as unknown as Readonly<Record<string, unknown>>;
  const enLabels = en.labels as unknown as Readonly<Record<string, unknown>>;
  const pairs: [string, unknown, unknown][] = [
    ...Object.keys(labels).map((key): [string, unknown, unknown] => [`labels.${key}`, labels[key], enLabels[key]]),
    ...vi.automationExamples.map((item, index): [string, unknown, unknown] => [
      `automation example ${index}`,
      item,
      en.automationExamples[index],
    ]),
    ...vi.features.map((item, index): [string, unknown, unknown] => [`feature ${item.slug}`, item, en.features[index]]),
    ...vi.comparisonRows.map((row, index): [string, unknown, unknown] => [`comparison ${row.id}`, row, en.comparisonRows[index]]),
    ...vi.faqItems.map((item, index): [string, unknown, unknown] => [`faq ${item.id}`, item, en.faqItems[index]]),
    ...vi.ecosystem.map((item, index): [string, unknown, unknown] => [`ecosystem ${item.id}`, item, en.ecosystem[index]]),
    ...vi.policies.map((item, index): [string, unknown, unknown] => [`policy ${item.slug}`, item, en.policies[index]]),
  ];
  const differences: string[] = [];
  for (const [label, viItem, enItem] of pairs) {
    const viNumbers = numbersIn(viItem);
    const enNumbers = numbersIn(enItem);
    if (viNumbers !== enNumbers) differences.push(`${label}: vi [${viNumbers}] en [${enNumbers}]`);
  }
  if (differences.length > 0) {
    throw new Error(`vi and en state different figures for ${differences.join("; ")}`);
  }
}
