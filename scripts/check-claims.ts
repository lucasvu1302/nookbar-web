// The claim check on the built site (R1 of SPEC-WEB-2026-11-28-001): `node scripts/check-claims.ts [dist]`.
// Node strips the types; it fails with every page's violations listed.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { checkPage, type ClaimViolation } from "../src/lib/claims.ts";
import { allowedNumbers } from "../src/data/facts.ts";
import { cspProblems } from "../src/lib/csp.ts";

const dist = path.resolve(process.argv[2] ?? "dist");

function htmlFiles(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const full = path.join(folder, name);
    if (statSync(full).isDirectory()) return name === "_astro" ? [] : htmlFiles(full);
    return name.endsWith(".html") ? [full] : [];
  });
}

const files = htmlFiles(dist);
if (files.length === 0) {
  console.error(`check-claims: no HTML under ${dist}; run the build first`);
  process.exit(1);
}
const allowed = allowedNumbers();
const violations: ClaimViolation[] = files.flatMap((file) => {
  const page = "/" + path.relative(dist, file).replace(/(?:^|\/)index\.html$/, "").replace(/\.html$/, "");
  const html = readFileSync(file, "utf8");
  // Every page carries its policy, the redirect stubs included (fx-5): a stub runs no script, but nothing proves that
  // a page is a stub, so none is let off.
  const csp = cspProblems(html).map((excerpt) => ({ page, rule: "csp", excerpt }));
  return [...checkPage(page, html, allowed), ...csp];
});
if (violations.length > 0) {
  for (const v of violations) console.error(`${v.page}: ${v.rule}: ${v.excerpt}`);
  console.error(`check-claims: ${violations.length} violation(s) on ${new Set(violations.map((v) => v.page)).size} page(s)`);
  process.exit(1);
}
console.log(`check-claims: ${files.length} pages clean`);
