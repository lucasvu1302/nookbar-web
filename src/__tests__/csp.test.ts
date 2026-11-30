import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { cspProblems } from "@/lib/csp";

const hashOf = (body: string) => `'sha256-${createHash("sha256").update(body).digest("base64")}'`;
const SCRIPT = "console.log(1)";

function page(policy: string | null, scripts: string): string {
  const meta =
    policy === null
      ? ""
      : `<meta http-equiv="content-security-policy" content="${policy.replace(/'/g, "&#39;")}">`;
  return `<!doctype html><html><head>${meta}</head><body>${scripts}</body></html>`;
}

describe("the Content-Security-Policy check on built pages (R3)", () => {
  it("passes a page whose inline script's hash is in script-src", () => {
    const html = page(`object-src 'none'; script-src 'self' ${hashOf(SCRIPT)}`, `<script>${SCRIPT}</script>`);
    expect(cspProblems(html)).toEqual([]);
  });

  it("(neg) reports a page with no policy", () => {
    expect(cspProblems(page(null, ""))).toEqual(["no Content-Security-Policy meta element"]);
  });

  it("(neg) reports script-src 'unsafe-inline' and a missing object-src 'none'", () => {
    const problems = cspProblems(page(`script-src 'self' 'unsafe-inline'`, ""));
    expect(problems).toContain("script-src allows 'unsafe-inline'");
    expect(problems).toContain("object-src is not 'none'");
  });

  it("(neg) reports an inline script whose hash is missing, so a changed script is caught", () => {
    const html = page(
      `object-src 'none'; script-src 'self' ${hashOf(SCRIPT)}`,
      `<script type="module">${SCRIPT};</script>`,
    );
    expect(cspProblems(html)).toEqual([`inline script without its hash ${hashOf(`${SCRIPT};`)}`]);
  });

  it("does not ask a hash of external scripts or data blocks such as JSON-LD", () => {
    const html = page(
      `object-src 'none'; script-src 'self'`,
      `<script src="/_astro/a.js"></script><script type="application/ld+json">{"a":1}</script><script></script>`,
    );
    expect(cspProblems(html)).toEqual([]);
  });

  it("(neg) reports a policy with no script-src at all", () => {
    expect(cspProblems(page(`object-src 'none'`, ""))).toContain("no script-src directive");
  });

  it("R1.a (neg): catches inline scripts with malformed closing tags lacking a script-src hash", () => {
    for (const endTag of ["</script >", '</script foo="bar">', "</script\t\n bar>"]) {
      const html = page(`object-src 'none'; script-src 'self'`, `<script>${SCRIPT}${endTag}`);
      expect(cspProblems(html), endTag).toEqual([`inline script without its hash ${hashOf(SCRIPT)}`]);
    }
  });

  it("R1.b: does not truncate at </scripture> inside an inline script body", () => {
    const body = 'const tag = "</scripture>";';
    const html = page(`object-src 'none'; script-src 'self' ${hashOf(body)}`, `<script>${body}</script>`);
    expect(cspProblems(html)).toEqual([]);
  });
});
