import { describe, expect, it } from "vitest";
import { checkPage, claimNumbers, visibleText } from "@/lib/claims";
import { NOOKBAR_RELEASE, RELEASE_CHIPS, TRUTH_FACTS, allowedNumbers } from "@/data/facts";
import { EN_CONFIG } from "@/data/en";
import { VI_CONFIG } from "@/data/vi";
import { POLICY_PAGES } from "@/data/policies";
import {
  assertNumberParity,
  assertProductTruthCopy,
  assertSiblingFacts,
  breaksRule,
} from "@/data/validate";
import type { EcosystemProject, ProductConfig } from "@/data/schema";

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const diskImages = RELEASE_CHIPS.map((chip) => NOOKBAR_RELEASE.diskImages[chip]);

/** The home page's download section as the build writes it: the link, each chip's disk image and the command. */
const downloadSection = (
  href = NOOKBAR_RELEASE.url,
  files: readonly string[] = diskImages,
  command = NOOKBAR_RELEASE.quarantineCommand,
) =>
  `<section id="download"><a data-download href="${href}" target="_blank" rel="noopener noreferrer">Download</a>` +
  `<table>${files.map((file) => `<tr><td>${escapeHtml(file)}</td></tr>`).join("")}</table>` +
  `<p><code>${escapeHtml(command)}</code></p></section>`;

const home = (body: string) => `<html lang="en"><body>${downloadSection()}${body}</body></html>`;

describe("the claim check on built pages (R1 of SPEC-WEB-2026-11-28-001, R2 and R4 of SPEC-NOOKBAR-2026-11-30-001)", () => {
  // fx-38: each language's forms on a page of their own, so no branch hides behind another.
  it("R4: reports Developer ID, a notarization claim, a read-only NookBarScanner and links into the repository", () => {
    const html = home(
      '<p>Developer ID signed and notarized.</p><p>NookBarScanner is a read-only XPC service.</p>' +
        '<a href="https://github.com/lucasvu1302/nookbar/issues">Free Download</a>',
    );
    const rules = checkPage("/en", html, allowedNumbers()).map((v) => v.rule);
    expect(rules).toEqual(["developer-id", "notarized", "scanner-read-only", "repo-link"]);
    // The organization's public page is no link into the repository.
    expect(
      checkPage("/en", home('<a href="https://github.com/Lucasvu-Labs">LucasVu Labs</a>'), allowedNumbers()),
    ).toEqual([]);
  });

  it("R4 (vi): reports the Vietnamese forms on their own; a download label is no claim now", () => {
    const rules = (body: string) =>
      checkPage("/vi/x", `<html lang="vi"><body>${body}</body></html>`, allowedNumbers()).map((v) => v.rule);
    expect(rules("<p>Tải về ngay</p>")).toEqual([]);
    expect(rules("<p>Tải xuống bản mới</p>")).toEqual([]);
    expect(rules("<p>NookBarScanner chỉ đọc các ứng dụng khác.</p>")).toEqual(["scanner-read-only"]);
    expect(rules("<p>Bản build đã được công chứng.</p>")).toEqual(["notarized"]);
    expect(rules("<p>Bản dựng được ký ad hoc và chưa được Apple notarize.</p>")).toEqual([]);
    expect(rules("<p>Sắp phát hành</p>")).toEqual([]);
  });

  it("R4.a, R4.b (neg): a negated notarization is true; a claim in another clause, or any Developer ID, is reported", () => {
    const rules = (body: string) => checkPage("/en/x", home(body), allowedNumbers()).map((v) => v.rule);
    expect(rules("<p>NookBar's builds are signed ad hoc and not notarized by Apple.</p>")).toEqual([]);
    expect(rules("<p>Signed ad hoc, not notarized · No network connections</p>")).toEqual([]);
    expect(rules("<p>Notarized by Apple.</p>")).toEqual(["notarized"]);
    expect(rules("<p>Not notarized today, notarized next month.</p>")).toEqual(["notarized"]);
    expect(rules("<p>No Developer ID yet.</p>")).toEqual(["developer-id"]);
  });

  it("R4.c (neg): the latest release is the one link into NookBar's repository, under either of its names", () => {
    const rules = (href: string) =>
      checkPage("/en/x", home(`<a href="${href}">x</a>`), allowedNumbers()).map((v) => `${v.rule}: ${v.excerpt}`);
    expect(rules(NOOKBAR_RELEASE.url)).toEqual([]);
    for (const href of [
      "https://github.com/lucasvu1302/nookbar/issues",
      "https://github.com/lucasvu1302/nookbar",
      "https://github.com/Lucasvu-Labs/nookbar/releases/latest",
      "https://github.com/Lucasvu-Labs/nookbar/security/advisories",
    ]) {
      expect(rules(href)).toEqual([`repo-link: ${href}`]);
    }
    expect(rules("https://github.com/Lucasvu-Labs")).toEqual([]);
  });

  it("fx-22, fx-33: reads attributes, social cards and JSON-LD too, not only the text between tags", () => {
    const rules = (head: string, body: string) =>
      checkPage("/en/x", `<html lang="en"><head>${head}</head><body>${body}</body></html>`, allowedNumbers()).map(
        (v) => `${v.rule}: ${v.excerpt}`,
      );
    expect(rules("", '<img alt="Developer ID signed">')).toEqual([expect.stringMatching(/^developer-id: /)]);
    expect(rules("", '<button aria-label="Developer ID build"></button>')).toEqual([expect.stringMatching(/^developer-id: /)]);
    expect(rules("", '<input placeholder="Scans in 12 ms">')).toEqual(["number-not-in-truth-list: 12 ms"]);
    expect(rules("", '<span title="Đã kiểm">x</span>')).toEqual([expect.stringMatching(/^vietnamese-on-english-page: /)]);
    expect(rules('<meta name="description" content="Every 50 seconds">', "")).toEqual(["number-not-in-truth-list: 50 s"]);
    expect(rules('<meta property="og:title" content="Notarized for you">', "")).toEqual([expect.stringMatching(/^notarized: /)]);
    expect(
      rules('<script type="application/ld+json">{"@type":"SoftwareApplication","description":"Up to 7 profiles","url":"https://x.test/7-ms"}</script>', ""),
    ).toEqual(["number-not-in-truth-list: 7 profile"]);
    // A live readout's element says so, attributes included; the CSP's hashes are no copy.
    expect(rules('<meta http-equiv="content-security-policy" content="script-src \'sha256-+5k/9s=\'">', '<span data-claims-ignore aria-label="12 ms">12 ms</span>')).toEqual([]);
  });

  it("fx-20 (neg): long unit words, hyphens, K and inches are figures too", () => {
    expect(claimNumbers("every 50 seconds, a 5-second wait, 4 bytes, a 1-hour export, 27 inch, a 5K display, 12 milliseconds, 2 minutes, a 47-pt band")).toEqual([
      "50 s",
      "5 s",
      "4 byte",
      "1 h",
      "27 inch",
      "5 k",
      "12 ms",
      "2 min",
      "47 pt",
    ]);
    expect(claimNumbers('a MacBook Pro 14" and a 27″ display')).toEqual(["14 inch", "27 inch"]);
    const violations = checkPage("/en/x", home("<p>It rescans every 50 seconds and keeps 4 bytes.</p>"), allowedNumbers());
    expect(violations.map((v) => v.excerpt)).toEqual(["50 s", "4 byte"]);
  });

  it("fx-21 (neg): a count of rules, profiles, displays and the like is a figure the truth list must hold", () => {
    expect(
      claimNumbers("Up to 200 stateful rules across 16 context trigger kinds, 5 optional permissions, a 760 × 540 window, 4-workspace Studio"),
    ).toEqual(["200 rule", "16 trigger", "5 permission", "4 workspace", "760×540"]);
    expect(claimNumbers("Tối đa 50 hồ sơ, 16 loại sự kiện, 11 mục cài đặt và 12 ký tự")).toEqual([
      "50 profile",
      "16 trigger",
      "11 pane",
      "12 char",
    ]);
    // A clock's minutes are no count: "9:41 Màn hình" names no display.
    expect(claimNumbers("9:41 Màn hình ngoài")).toEqual([]);
    const violations = checkPage("/en/x", home("<p>Save up to 60 profiles.</p>"), allowedNumbers());
    expect(violations).toEqual([{ page: "/en/x", rule: "number-not-in-truth-list", excerpt: "60 profile" }]);
    expect(checkPage("/en/x", home("<p>Save up to 50 profiles across 16 displays.</p>"), allowedNumbers())).toEqual([]);
  });

  it("R2.b (neg): a home page without the download link, a disk image or the command is reported", () => {
    const rules = (section: string) =>
      checkPage("/vi", `<html lang="vi"><body>${section}</body></html>`, allowedNumbers()).map(
        (v) => `${v.rule}: ${v.excerpt}`,
      );
    const noLink = `download-call-to-action: no data-download link to ${NOOKBAR_RELEASE.url}`;
    const noFile = (file: string) => `download-call-to-action: no ${file}`;
    expect(rules(downloadSection())).toEqual([]);
    expect(rules("<p>Coming soon</p>")).toEqual([
      noLink,
      ...diskImages.map(noFile),
      `download-call-to-action: no ${NOOKBAR_RELEASE.quarantineCommand}`,
    ]);
    const elsewhere = "https://github.com/lucasvu1302/nookbar/releases";
    expect(rules(downloadSection(elsewhere))).toEqual([`repo-link: ${elsewhere}`, noLink]);
    // The link is the element that carries data-download, and it is a link.
    expect(rules(downloadSection().replace(/<a data-download href="[^"]*"/, `<a href="${NOOKBAR_RELEASE.url}"`))).toEqual([noLink]);
    expect(rules(downloadSection().replace("<a data-download", "<p data-download"))).toEqual([noLink]);
    expect(rules(downloadSection().replace(/ href="[^"]*"/, ""))).toEqual([noLink]);
    expect(rules(downloadSection(NOOKBAR_RELEASE.url, [diskImages[0]!, diskImages[2]!]))).toEqual([noFile(diskImages[1]!)]);
    expect(rules(downloadSection(NOOKBAR_RELEASE.url, diskImages, ""))).toEqual([
      `download-call-to-action: no ${NOOKBAR_RELEASE.quarantineCommand}`,
    ]);
    // A file name whose <version> reached the page as a tag shows no version: each name counts as missing.
    expect(rules(downloadSection().replace(/&lt;version&gt;/g, "<version>"))).toEqual(diskImages.map(noFile));
    // Other pages need no download section.
    expect(checkPage("/vi/features", "<html><body></body></html>", allowedNumbers())).toEqual([]);
  });

  it("R1.c (neg): a figure the truth list does not hold is reported with its page", () => {
    const violations = checkPage("/en/features/x", home("<span>Scans in 12 ms</span>"), allowedNumbers());
    expect(violations).toEqual([{ page: "/en/features/x", rule: "number-not-in-truth-list", excerpt: "12 ms" }]);
    expect(checkPage("/en/features/x", home("<span>48 pt and 350 ms</span>"), allowedNumbers())).toEqual([]);
  });

  it("R5.a (neg): Vietnamese on an English page is reported; the language switch's name is allowed", () => {
    const rules = (body: string) => checkPage("/en/features/quick-search", home(body), allowedNumbers()).map((v) => v.rule);
    expect(rules("<span>Điều hướng Wi-Fi</span>")).toContain("vietnamese-on-english-page");
    expect(rules('<a lang="vi">VI – Tiếng Việt</a>')).toEqual([]);
  });

  it("reads only what a visitor sees: scripts, styles, comments and live values left out", () => {
    const text = visibleText(
      '<p>A &amp; B</p><script>var x = "12 ms"</script><style>.a{width:3pt}</style><!-- 9 ms -->' +
        "<span data-claims-ignore>42%</span>",
    );
    expect(text).toBe("A & B");
  });

  it("reads units as whole words, Vietnamese ones as English", () => {
    // "3 sự kiện" holds no "3 s": the counts are read as events, never as seconds.
    expect(claimNumbers("3 sự kiện, 16 sự kiện")).toEqual(["3 trigger", "16 trigger"]);
    expect(claimNumbers("tối đa 10 giây, 0.20s, 2–16 pt, 3 / 10 min")).toEqual(["10 s", "0.20 s", "2-16 pt", "3/10 min"]);
  });

  it("every figure in the truth list has a source and appears once", () => {
    const tokens = TRUTH_FACTS.map((fact) => fact.token);
    expect(new Set(tokens).size).toBe(tokens.length);
    for (const fact of TRUTH_FACTS) {
      expect(fact.source.length).toBeGreaterThan(10);
      expect(claimNumbers(fact.token)).toEqual([fact.token]);
    }
  });
});

describe("the product copy guard (r1-web-content-truth-9, -15)", () => {
  const rule = (pattern: RegExp, negatable: boolean) => ({ pattern, reason: "test", negatable });
  const inputMonitoring = rule(/(?:requires?|needs?|asks?\s+for)\s+input\s+monitoring/i, true);

  it("lets a negated claim through and stops the claim itself", () => {
    expect(breaksRule(inputMonitoring, "NookBar never needs Input Monitoring.")).toBe(false);
    expect(breaksRule(inputMonitoring, "NookBar needs Input Monitoring.")).toBe(true);
    expect(breaksRule(rule(/developer\s*id/i, false), "No Developer ID yet")).toBe(true);
  });

  it("R4.a, R4.b (neg): a negation reaches only its own clause, so a notarization claim after it stands", () => {
    const notarized = rule(/notari[sz]|công\s+chứng/i, true);
    expect(breaksRule(notarized, "NookBar's builds are signed ad hoc and not notarized by Apple.")).toBe(false);
    expect(breaksRule(notarized, "Bản dựng được ký ad hoc và chưa được Apple notarize.")).toBe(false);
    expect(breaksRule(notarized, "Not notarized today, notarized next month.")).toBe(true);
    expect(breaksRule(notarized, "Bản dựng đã được công chứng.")).toBe(true);
  });

  it("R3.b, R4 (neg): refuses Developer ID, a notarization claim or a not-yet-released line in NookBar's strings", () => {
    const broken = (patch: (config: ProductConfig) => ProductConfig) => () =>
      assertProductTruthCopy([patch(EN_CONFIG)]);
    const label = (key: string, text: string) => broken((c) => ({ ...c, labels: { ...c.labels, [key]: text } }));
    expect(label("macRequirement", "Developer ID signed")).toThrow(/macRequirement/);
    expect(label("macRequirement", "Notarized by Apple")).toThrow(/macRequirement/);
    expect(label("macRequirement", "Signed ad hoc, not notarized")).not.toThrow();
    expect(label("ctaPrimaryButton", "Coming soon")).toThrow(/ctaPrimaryButton/);
    // A download is no claim now; an example that says NookBar is unreleased is one.
    expect(broken((c) => ({ ...c, automationExamples: [{ kind: "Shortcuts", code: "Download NookBar", summary: "x" }] }))).not.toThrow();
    expect(
      broken((c) => ({
        ...c,
        automationExamples: [{ kind: "Shortcuts", code: "x", summary: "NookBar is not yet released." }],
      })),
    ).toThrow(/automationExamples\[0\]\.summary/);
    expect(() =>
      assertProductTruthCopy([{ ...VI_CONFIG, labels: { ...VI_CONFIG.labels, navDownload: "Sắp ra mắt" } }]),
    ).toThrow(/navDownload/);
    expect(() => assertProductTruthCopy([{ ...VI_CONFIG, seoDescription: "NookBar chưa phát hành." }])).toThrow(
      /seoDescription/,
    );
    expect(() => assertProductTruthCopy([VI_CONFIG, EN_CONFIG])).not.toThrow();
  });

  it("checks the sibling apps against their own facts, not NookBar's rules", () => {
    const project = (patch: Partial<EcosystemProject>): EcosystemProject => ({
      ...EN_CONFIG.ecosystem.find((p) => p.id === "purgr")!,
      ...patch,
    });
    expect(() => assertSiblingFacts("en", [project({})])).not.toThrow();
    expect(() => assertSiblingFacts("en", [project({ href: "https://github.com/Lucasvu-Labs" })])).toThrow(/public one/);
    expect(() => assertSiblingFacts("en", [project({ badge: "Uninstaller · macOS" })])).toThrow(/macOS 14\+/);
    const switchboard = EN_CONFIG.ecosystem.find((p) => p.id === "switchboard")!;
    expect(() => assertSiblingFacts("en", [{ ...switchboard, href: "https://github.com/Lucasvu-Labs" }])).toThrow(
      /own page/,
    );
  });

  it("r1-web-content-truth-14: vi and en must state the same figures for the same item", () => {
    expect(() => assertNumberParity(VI_CONFIG, EN_CONFIG)).not.toThrow();
    const features = [...VI_CONFIG.features];
    features[2] = { ...features[2]!, metrics: [{ label: "Thử lại", value: "3 lần mỗi phiên, 9 pt" }] };
    expect(() => assertNumberParity({ ...VI_CONFIG, features }, EN_CONFIG)).toThrow(/feature notch-displays/);
  });

  it("fx-26 (neg): the safety pillars, every other label and the automation examples are compared too", () => {
    const pillars = VI_CONFIG.labels.safetyPillars.map((pillar, index) =>
      index === 2 ? { ...pillar, detail: pillar.detail.replace("tối đa 10 giây", "không giới hạn") } : pillar,
    );
    expect(() =>
      assertNumberParity({ ...VI_CONFIG, labels: { ...VI_CONFIG.labels, safetyPillars: pillars } }, EN_CONFIG),
    ).toThrow(/labels\.safetyPillars: vi \[(?:(?!10 s)[^\]])*\] en \[[^\]]*10 s[^\]]*\]/);
    expect(() =>
      assertNumberParity({ ...VI_CONFIG, labels: { ...VI_CONFIG.labels, primaryCta: "Khám phá 17 tính năng" } }, EN_CONFIG),
    ).toThrow(/labels\.primaryCta/);
    const examples = VI_CONFIG.automationExamples.map((example, index) =>
      index === 0 ? { ...example, summary: `${example.summary} trong 5 giây` } : example,
    );
    expect(() => assertNumberParity({ ...VI_CONFIG, automationExamples: examples }, EN_CONFIG)).toThrow(
      /automation example 0/,
    );
  });

  it("R2.a (neg): no policy page links into NookBar's repository, under either of its names", () => {
    for (const page of [...POLICY_PAGES.vi, ...POLICY_PAGES.en]) {
      for (const contact of page.contacts) {
        expect(contact.href ?? "").not.toMatch(/github\.com\/[^/]+\/nookbar/i);
      }
    }
  });
});

describe("the policy pages say what the site and the app really keep (R2)", () => {
  const privacy = (locale: "vi" | "en") => POLICY_PAGES[locale].find((page) => page.slug === "privacy")!;

  it("R2: the privacy page names the server logs and what stays after uninstalling", () => {
    const en = privacy("en");
    const web = en.sections.find((section) => section.id === "web-privacy")!.bullets.join(" ");
    expect(web).toMatch(/no access log/);
    expect(web).toMatch(/IP address/);
    // fx-30: the keychain item by the label and service the app gives it, so a search in Keychain Access finds it.
    for (const leftover of ["defaults delete com.lucasvu-labs.nookbar", '"NookBar shell rule approvals" (service com.lucasvu-labs.nookbar)', "Restore Apple's Spacing", "Privacy & Security", "Login Items"]) {
      expect(en.calloutBody).toContain(leftover);
    }
    const vi = privacy("vi");
    expect(vi.sections.find((section) => section.id === "web-privacy")!.bullets.join(" ")).toMatch(/không ghi nhật ký truy cập/);
    // fx-24: the vi page names the app's controls as the Vietnamese app shows them.
    for (const leftover of ["defaults delete com.lucasvu-labs.nookbar", '"NookBar shell rule approvals" (dịch vụ com.lucasvu-labs.nookbar)', "Khôi phục khoảng cách của Apple", "Mở thư mục dữ liệu", "Privacy & Security", "Login Items"]) {
      expect(vi.calloutBody).toContain(leftover);
    }
  });

  it("R2: every page's contact channel is the one published with the release, with no link", () => {
    for (const page of [...POLICY_PAGES.vi, ...POLICY_PAGES.en]) {
      expect(page.contacts.length).toBe(1);
      expect(page.contacts[0]!.href).toBeUndefined();
    }
  });
});
