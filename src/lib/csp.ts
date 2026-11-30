import { createHash } from "node:crypto";

/**
 * The Content-Security-Policy check on a built page (R3, D2 of SPEC-WEB-2026-11-28-001): the page carries a policy,
 * its script-src never allows inline scripts wholesale, and every inline script it runs has its hash there. JSON-LD
 * and other data blocks are not run, so they need none.
 */
export function cspProblems(html: string): string[] {
  const meta = /<meta\s+http-equiv="content-security-policy"\s+content="([^"]*)"/i.exec(html);
  if (!meta) return ["no Content-Security-Policy meta element"];
  const policy = meta[1]!.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const scriptSrc = /(?:^|;)\s*script-src\s+([^;]*)/.exec(policy)?.[1] ?? "";
  const problems: string[] = [];
  if (!scriptSrc) problems.push("no script-src directive");
  if (/'unsafe-inline'/.test(scriptSrc)) problems.push("script-src allows 'unsafe-inline'");
  if (!/object-src\s+'none'/.test(policy)) problems.push("object-src is not 'none'");
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)) {
    const attributes = match[1] ?? "";
    const body = match[2] ?? "";
    if (/\bsrc\s*=/.test(attributes) || body.trim() === "") continue;
    const type = /\btype\s*=\s*"([^"]*)"/i.exec(attributes)?.[1]?.toLowerCase();
    if (type && type !== "module" && type !== "text/javascript") continue;
    const hash = `'sha256-${createHash("sha256").update(body).digest("base64")}'`;
    if (!scriptSrc.includes(hash)) problems.push(`inline script without its hash ${hash}`);
  }
  return problems;
}
