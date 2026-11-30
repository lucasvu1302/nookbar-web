import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");
const script = path.join(root, "scripts/release-ghcr.sh");
const packageVersion = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version as string;

// fx-39: the script reads GHCR_REPO, PLATFORMS and PUBLIC_SITE_URL; a value the caller exported must not change what
// these tests expect.
const { GHCR_REPO: _repo, PLATFORMS: _platforms, PUBLIC_SITE_URL: _site, ...callerEnv } = process.env;

function release(...args: string[]) {
  const run = spawnSync("bash", [script, ...args], { cwd: root, encoding: "utf8", env: callerEnv });
  return { status: run.status, out: run.stdout, err: run.stderr };
}

const tagsOf = (out: string) => [...out.matchAll(/^ {2}- (\S+)$/gm)].map((m) => m[1]!);

describe("the GHCR release script (R13)", () => {
  it("defaults to package.json's version, builds this machine's platform only, and never moves :latest unasked", () => {
    const { status, out } = release("--dry-run");
    expect(status).toBe(0);
    expect(out).toContain(`Version:      ${packageVersion}`);
    expect(out).toContain("Platforms:    this machine's platform only (docker build, not pushed)");
    expect(tagsOf(out).some((tag) => tag.endsWith(":latest"))).toBe(false);
    expect(out).toMatch(/Dry-run command:\n docker build /);
    expect(out).not.toMatch(/MB RAM/);
  });

  it("--latest adds :latest; --push builds every platform with buildx", () => {
    const { status, out } = release("v0.2.0", "--latest", "--push", "--dry-run", "--repo", "ghcr.io/x/web", "--platform", "linux/arm64", "--site-url", "https://s.example");
    expect(status).toBe(0);
    const tags = tagsOf(out);
    expect(tags.slice(0, 4)).toEqual(["ghcr.io/x/web:0.2.0", "ghcr.io/x/web:v0.2.0", "ghcr.io/x/web:0.2", "ghcr.io/x/web:latest"]);
    expect(out).toContain("Platforms:    linux/arm64 (docker buildx, pushed)");
    expect(out).toMatch(/docker buildx build --platform linux\/arm64 .*PUBLIC_SITE_URL=https:\/\/s\.example.* --push \./);
  });

  it("a prerelease gets neither MAJOR.MINOR nor :latest, under the repository's own owner by default", () => {
    const { status, out } = release("0.3.0-rc.1", "--dry-run");
    expect(status).toBe(0);
    // The image sits next to its repository, lucasvu1302/nookbar-web (SPEC-NOOKBAR-2026-11-30-003 R1.a).
    expect(tagsOf(out).filter((tag) => !tag.includes(":sha-"))).toEqual([
      "ghcr.io/lucasvu1302/nookbar-web:0.3.0-rc.1",
      "ghcr.io/lucasvu1302/nookbar-web:v0.3.0-rc.1",
    ]);
  });

  it("R1.b (neg): no file names the image or its source under the Lucasvu-Labs organization", () => {
    for (const file of ["scripts/release-ghcr.sh", "Makefile", "compose.yaml", "Dockerfile"]) {
      expect(fs.readFileSync(path.join(root, file), "utf8"), file).not.toMatch(/lucasvu-labs\/nookbar-web/i);
    }
    expect(fs.readFileSync(path.join(root, "Dockerfile"), "utf8")).toContain(
      'org.opencontainers.image.source="https://github.com/lucasvu1302/nookbar-web"',
    );
  });

  it("(neg) refuses --latest on a prerelease, a version that is not SemVer, extra arguments and unknown options", () => {
    expect(release("0.3.0-rc.1", "--latest", "--dry-run")).toMatchObject({ status: 1 });
    expect(release("1.2", "--dry-run").err).toContain("Invalid SemVer version");
    expect(release("1.2.3", "4.5.6", "--dry-run").err).toContain("Unexpected extra argument");
    expect(release("--bogus").err).toContain("Unknown option");
    expect(release("--help")).toMatchObject({ status: 0 });
  });
});
