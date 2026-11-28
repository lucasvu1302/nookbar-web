import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The nginx configuration's own rules, read from its structure (R3 of SPEC-WEB-2026-11-28-001). What nginx answers is
 * checked by scripts/image-smoke.sh against the running image; this keeps the configuration's invariants in make check
 * on a machine without Docker.
 */
const web = path.resolve(__dirname, "../..");
const conf = readFileSync(path.join(web, "nginx/default.conf"), "utf8").replace(/#.*$/gm, "");
const snippet = readFileSync(path.join(web, "nginx/security-headers.conf"), "utf8").replace(/#.*$/gm, "");

interface Block {
  readonly head: string;
  readonly body: string;
}

/** The location blocks of the server, each with its matcher and its directives. */
function locations(text: string): Block[] {
  const blocks: Block[] = [];
  const pattern = /location\s+([^{]+)\{/g;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    let depth = 1;
    let index = pattern.lastIndex;
    while (depth > 0 && index < text.length) {
      if (text[index] === "{") depth += 1;
      if (text[index] === "}") depth -= 1;
      index += 1;
    }
    blocks.push({ head: match[1]!.trim(), body: text.slice(pattern.lastIndex, index - 1) });
  }
  return blocks;
}

const blocks = locations(conf);
const block = (head: string) => blocks.find((b) => b.head === head);
const include = "include /etc/nginx/snippets/security-headers.conf;";

/** The regex locations, in the order nginx tries them after the exact ones; PCRE and JavaScript agree on these patterns. */
const regexBlocks = blocks.filter((b) => b.head.startsWith("~"));
const regexOf = (b: Block) => new RegExp(b.head.replace(/^~\*?\s+/, "").replace(/^"(.*)"$/, "$1"));

/** What nginx answers for a decoded, normalized path that no exact location takes: the first regex location's redirect. */
function redirectFor(uri: string): { status: number; location: string } | undefined {
  for (const b of regexBlocks) {
    const match = regexOf(b).exec(uri);
    if (!match) continue;
    const answer = /return (30[12]) (\S+?)(?:\$is_args\$args)?;/.exec(b.body);
    if (!answer) return undefined;
    const location = answer[2]!.replace(/\$(\w+)/g, (_, name: string) =>
      /^\d+$/.test(name) ? (match[Number(name)] ?? "") : (match.groups?.[name] ?? ""),
    );
    return { status: Number(answer[1]), location };
  }
  return undefined;
}

describe("the nginx configuration (R3)", () => {
  it("R3.a: redirects stay relative behind any proxy, and nginx shows no version", () => {
    for (const directive of ["absolute_redirect off;", "port_in_redirect off;", "server_tokens off;"]) {
      expect(conf).toContain(directive);
    }
    expect(conf).not.toMatch(/listen\s+\[::\]/);
  });

  it("R3.c, prior-6: every location that sets a header of its own includes the security headers", () => {
    expect(blocks.length).toBeGreaterThan(8);
    for (const b of blocks) {
      if (/add_header/.test(b.body) || /return\s+30[12]/.test(b.body)) {
        expect(b.body, `location ${b.head}`).toContain(include);
      }
    }
    for (const header of ["X-Content-Type-Options", "X-Frame-Options", "Referrer-Policy", "Permissions-Policy"]) {
      expect(snippet).toMatch(new RegExp(`add_header ${header} "[^"]+" always;`));
    }
  });

  it("R3.b: the trailing-slash and index.html forms of a page move to its one URL", () => {
    expect(redirectFor("/vi/")).toEqual({ status: 301, location: "/vi" });
    expect(redirectFor("/vi/index.html")).toEqual({ status: 301, location: "/vi" });
    expect(redirectFor("/en/features/quick-search/")).toEqual({ status: 301, location: "/en/features/quick-search" });
    expect(redirectFor("/privacy/")).toEqual({ status: 302, location: "/vi/privacy" });
    expect(block("= /404")?.body).toMatch(/return 404;/);
  });

  it("fx-1 (neg): a path that decodes to a backslash or another odd character never becomes a Location", () => {
    // nginx matches the decoded path: `/%5Cevil.example/` arrives as `/\evil.example/`, and a browser reads a
    // `Location: /\evil.example` as `//evil.example`, another site.
    for (const uri of ["/\\evil.example/", "/\\evil.example/index.html", "/vi/\\x/", "/vi/a b/"]) {
      expect(redirectFor(uri), uri).toBeUndefined();
    }
    for (const b of regexBlocks) {
      const location = /return 30[12] (\S+?)(?:\$is_args\$args)?;/.exec(b.body)?.[1] ?? "";
      expect(location, `location ${b.head}`).toMatch(/^\/(?!\/)/);
    }
  });

  it("fx-2 (neg): each page answers at one URL only; `<page>/index` is no second one", () => {
    expect(block("/")?.body).toContain("try_files $uri $uri/index.html =404;");
    expect(block("/")?.body).not.toContain("$uri.html");
  });

  it("fx-37: the root and the old policy paths redirect relative, and the health file and image keep their contract", () => {
    expect(block("= /")?.body).toMatch(/return 302 \/vi;/);
    expect(block("~ ^/(privacy|terms|security)/?$")?.body).toMatch(/return 302 \/vi\/\$1;/);
    expect(block("= /api/health")?.body).toContain("try_files /api/health =404;");
    const dockerfile = readFileSync(path.join(web, "Dockerfile"), "utf8");
    expect(dockerfile).toMatch(/^EXPOSE 8080$/m);
    expect(dockerfile).toMatch(/^HEALTHCHECK [^\n]*\n\s+CMD \["wget", "-qO-", "http:\/\/127\.0\.0\.1:8080\/api\/health"\]$/m);
  });

  it("HTML is revalidated after a deploy, hashed assets kept a year, and no access log is written", () => {
    expect(block("/")?.body).toContain('add_header Cache-Control "no-cache" always;');
    const assets = block("/_astro/")?.body ?? "";
    expect(assets).toContain('add_header Cache-Control "public, max-age=31536000, immutable" always;');
    expect(assets).not.toMatch(/expires/);
    expect(conf).toMatch(/^\s*access_log off;/m);
    // A missing health file is unhealthy, never a 200 (r1-web-infra-tests-6).
    expect(block("= /healthz")?.body).toContain("try_files /api/health =404;");
  });

  it("the image runs nginx unprivileged, with the site read-only to it and the build stages run once", () => {
    const dockerfile = readFileSync(path.join(web, "Dockerfile"), "utf8");
    expect(dockerfile).toMatch(/sed -i '\/\^user \/d;/);
    expect(dockerfile).not.toMatch(/--chown=nginx/);
    expect(dockerfile).toMatch(/^USER nginx$/m);
    expect(dockerfile.match(/FROM --platform=\$BUILDPLATFORM node/g)?.length).toBe(2);
    expect(dockerfile).toContain("COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf");
  });

  it("review F2: building the image runs nginx's own check of its configuration", () => {
    const dockerfile = readFileSync(path.join(web, "Dockerfile"), "utf8");
    const copied = dockerfile.indexOf("COPY nginx/default.conf /etc/nginx/conf.d/default.conf");
    // Review F4: the check runs as root and leaves its pid file and temp folders behind, which nginx, running as the
    // nginx user without a tmpfs over /tmp, could not open again; the same step removes them.
    const tested = dockerfile.search(
      /^RUN nginx -t && rm -rf \/tmp\/nginx\.pid \/tmp\/client_temp \/tmp\/proxy_temp \/tmp\/fastcgi_temp \/tmp\/uwsgi_temp \/tmp\/scgi_temp$/m,
    );
    expect(copied).toBeGreaterThan(0);
    expect(tested).toBeGreaterThan(copied);
    expect(tested).toBeLessThan(dockerfile.search(/^USER nginx$/m));
  });

  it("fx-4: the image is built only from a tree whose pages pass the claim and CSP check", () => {
    const dockerfile = readFileSync(path.join(web, "Dockerfile"), "utf8");
    expect(dockerfile).toMatch(/^RUN pnpm build && pnpm check:claims$/m);
  });

  it("fx-6 (neg): no build file pins a version of its own; package.json's is the only one", () => {
    const dockerfile = readFileSync(path.join(web, "Dockerfile"), "utf8");
    const compose = readFileSync(path.join(web, "compose.yaml"), "utf8");
    expect(dockerfile).not.toMatch(/APP_VERSION=\d/);
    expect(compose).not.toMatch(/APP_VERSION:-\d/);
  });
});
