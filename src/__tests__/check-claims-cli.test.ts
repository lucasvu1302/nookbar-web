import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

/**
 * The claim and CSP check that `make check` runs on the built site (R1, R3 of SPEC-WEB-2026-11-28-001), run as the
 * build runs it on a small site of its own (fx-5, fx-32): the folder walk, the page names, the exit code.
 */
const web = path.resolve(__dirname, "../..");
const policy = `<meta http-equiv="content-security-policy" content="object-src 'none'; script-src 'self'">`;
const page = (body: string, head = policy, lang = "en") =>
  `<!doctype html><html lang="${lang}"><head>${head}</head><body>${body}</body></html>`;
const folders: string[] = [];

function site(files: Record<string, string>): string {
  const dist = mkdtempSync(path.join(tmpdir(), "check-claims-"));
  folders.push(dist);
  for (const [name, html] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dist, name)), { recursive: true });
    writeFileSync(path.join(dist, name), html);
  }
  return dist;
}

function run(dist: string) {
  return spawnSync(process.execPath, ["scripts/check-claims.ts", dist], { cwd: web, encoding: "utf8", timeout: 20_000 });
}

afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

describe("scripts/check-claims.ts on a built site (fx-32)", () => {
  it("passes a clean site, a redirect stub included, and skips the hashed assets", () => {
    const dist = site({
      "en/privacy/index.html": page("<p>NookBar keeps 48 pt beside the notch.</p>"),
      "index.html": page("", `<meta http-equiv="refresh" content="0;url=/vi">${policy}`),
      "_astro/chunk.html": page("Developer ID"),
    });
    const result = run(dist);
    expect(result.stderr).toBe("");
    expect(result.stdout).toBe("check-claims: 2 pages clean\n");
    expect(result.status).toBe(0);
  });

  it("(neg) fails with each page's name and rule, a stub without a policy included", () => {
    const dist = site({
      "en/features/x/index.html": page("<p>Notarized by Apple.</p>"),
      "vi/privacy/index.html": page("<p>Quét mỗi 12 ms</p>", policy, "vi"),
      "privacy/index.html": `<meta http-equiv="refresh" content="0;url=/vi/privacy">`,
    });
    const result = run(dist);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("/en/features/x: notarized: ");
    expect(result.stderr).toContain("/vi/privacy: number-not-in-truth-list: 12 ms");
    expect(result.stderr).toContain("/privacy: csp: no Content-Security-Policy meta element");
    expect(result.stderr).toContain("check-claims: 3 violation(s) on 3 page(s)");
  });

  it("(neg) fails a home page without the download section (R2.b of SPEC-NOOKBAR-2026-11-30-001)", () => {
    const result = run(site({ "en/index.html": page("<p>Coming soon</p>") }));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      "/en: download-call-to-action: no data-download link to https://github.com/lucasvu1302/nookbar/releases/latest",
    );
  });

  it("(neg) fails on a folder with no page, as before a build", () => {
    const result = run(site({}));
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/no HTML under .*; run the build first/);
  });
});
