import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const webRoot = path.resolve(import.meta.dirname, "../..");
const workspaceRoot = path.resolve(webRoot, "..");
const appDependabotPath = path.join(workspaceRoot, "app/.github/dependabot.yml");

function readWeb(relPath: string): string {
  return readFileSync(path.join(webRoot, relPath), "utf8");
}

function splitDependabotEcosystems(yamlText: string): Array<{ name: string; block: string }> {
  const sections = yamlText.split(/^\s*-\s+package-ecosystem:\s*/m).slice(1);
  return sections.map((section) => {
    const firstLineEnd = section.indexOf("\n");
    const rawName = firstLineEnd === -1 ? section : section.slice(0, firstLineEnd);
    const name = rawName.trim().replace(/^["']|["']$/g, "");
    return { name, block: section };
  });
}

describe("R1: web packages, Node 26 runtime, TypeScript 6 config, and Lucide 1.0 icons", () => {
  it("R1.a: package.json declares devEngines.runtime for Node 26+ and latest compatible package versions", () => {
    const pkg = JSON.parse(readWeb("package.json")) as {
      devEngines?: {
        packageManager?: { name: string; version: string; onFail: string };
        runtime?: { name: string; version: string; onFail: string };
      };
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };

    expect(pkg.devEngines?.packageManager).toEqual({
      name: "pnpm",
      version: ">=12.0.0",
      onFail: "error",
    });
    expect(pkg.devEngines?.runtime).toEqual({
      name: "node",
      version: ">=26.0.0",
      onFail: "error",
    });

    expect(pkg.dependencies["lucide-react"]).toBe("^1.84.0");
    expect(pkg.devDependencies["@types/node"]).toBe("^26.6.11");
    expect(pkg.devDependencies["vitest"]).toBe("5.1.2");
    expect(pkg.devDependencies["@vitest/coverage-v8"]).toBe("5.1.2");
    expect(pkg.devDependencies["@testing-library/jest-dom"]).toBe("^8.0.0");
    expect(pkg.devDependencies["eslint"]).toBe("^10.16.0");
    expect(pkg.devDependencies["eslint-plugin-astro"]).toBe("^3.2.3");
    expect(pkg.devDependencies["jsdom"]).toBe("^31.0.1");
    expect(pkg.devDependencies["typescript"]).toBe("^6.0.3");

    const lockfile = readWeb("pnpm-lock.yaml");
    expect(lockfile).toMatch(/packageManagerDependencies:\s*\n\s+pnpm:\s*\n\s+specifier:\s*'>=12\.0\.0'\s*\n\s+version:\s*12\.23\.0/);
  });

  it("R1.b (neg): typescript stays below 7.0.0 and tsconfig drops deprecated baseUrl", () => {
    const pkg = JSON.parse(readWeb("package.json")) as {
      devDependencies: Record<string, string>;
    };
    const tsSpec = pkg.devDependencies["typescript"] ?? "";
    expect(tsSpec).toMatch(/^\^6\./);
    expect(tsSpec).not.toMatch(/7\./);

    const tsconfig = JSON.parse(readWeb("tsconfig.json")) as {
      compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> };
    };
    expect(tsconfig.compilerOptions?.baseUrl).toBeUndefined();
    expect(tsconfig.compilerOptions?.paths).toEqual({ "@/*": ["./src/*"] });
  });

  it("R1.a (neg): components migrate from removed AlertTriangle to TriangleAlert", () => {
    const iconFiles = [
      "src/components/HeroNotchBeforeAfter.tsx",
      "src/components/InteractivePlaygroundIsland.tsx",
      "src/components/GsapScrollStoryStage.tsx",
    ];
    for (const rel of iconFiles) {
      const src = readWeb(rel);
      expect(src, rel).not.toContain("AlertTriangle");
      expect(src, rel).toContain("TriangleAlert");
    }
  });
});

describe("R2: Dockerfile and CI workflow use Node 26, pnpm 12.23.0, and SHA-pinned GitHub Actions", () => {
  it("R2.a: Dockerfile uses node:26-alpine and pnpm@12.23.0 in both build stages", () => {
    const dockerfile = readWeb("Dockerfile");
    expect(dockerfile.match(/^FROM --platform=\$BUILDPLATFORM node:26-alpine AS (deps|builder)$/gm)?.length).toBe(2);
    expect(dockerfile.match(/^RUN npm install -g pnpm@12\.23\.0$/gm)?.length).toBe(2);
    expect(dockerfile).toContain("FROM nginx:1.31-alpine-slim AS runner");
  });

  it("R2.a & R2.b (neg): CI pins every GitHub Action to a 40-char SHA, uses Node 26, and installs pnpm@12.23.0", () => {
    const ci = readWeb(".github/workflows/ci.yml");
    const usesRefs = [...ci.matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)].map((m) => m[1] ?? "");
    expect(usesRefs.length).toBeGreaterThanOrEqual(3);
    for (const ref of usesRefs) {
      expect(ref, `unpinned action ${ref}`).toMatch(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/);
    }
    expect(ci).not.toMatch(/uses:\s*\S+@v\d+/);
    expect(ci).toContain('node-version: "26"');
    expect(ci).toContain("run: npm install -g pnpm@12.23.0");
    expect(ci.match(/persist-credentials:\s*false/g)?.length).toBe(2);
  });
});

describe("R3: web documentation reflects Node.js 26, pnpm 12.23.0, Vitest 5.1.2, and nginx 1.31", () => {
  it("R3.a: CONTRIBUTING.md and README.md list current tool and runtime versions", () => {
    const contributing = readWeb("CONTRIBUTING.md");
    expect(contributing).toContain("Node.js 26");
    expect(contributing).toContain("pnpm@12.23.0");

    const readme = readWeb("README.md");
    expect(readme).toContain("Vitest 5.1.2");
    expect(readme).toContain("nginx 1.31 (alpine-slim)");
  });
});

describe("R4: Dependabot config across web and app enforces cooldown, PR limits, and active security updates", () => {
  it("R4.a & R4.b (neg): web/.github/dependabot.yml sets cooldown, PR limits, typescript <7 guard, and omits target-branch", () => {
    const webDependabot = readWeb(".github/dependabot.yml");
    expect(webDependabot).not.toMatch(/^\s*target-branch\s*:/m);

    const ecosystems = splitDependabotEcosystems(webDependabot);
    expect(ecosystems.map((e) => e.name)).toEqual(["npm", "docker", "github-actions"]);

    for (const eco of ecosystems) {
      expect(eco.block, `${eco.name} cooldown`).toMatch(/cooldown:\s*\n\s+default-days:\s*3/);
    }

    const npm = ecosystems.find((e) => e.name === "npm")!;
    expect(npm.block).toMatch(/open-pull-requests-limit:\s*10/);
    expect(npm.block).toMatch(/dependency-name:\s*["']?typescript["']?[\s\S]*?versions:\s*\n\s*-\s*["']>= 7\.0\.0["']/);

    const docker = ecosystems.find((e) => e.name === "docker")!;
    expect(docker.block).toMatch(/open-pull-requests-limit:\s*5/);
    expect(docker.block).toMatch(/dependency-name:\s*["']?node["']?[\s\S]*?version-update:semver-major/);

    const actions = ecosystems.find((e) => e.name === "github-actions")!;
    expect(actions.block).toMatch(/open-pull-requests-limit:\s*5/);
  });

  it.skipIf(!existsSync(appDependabotPath))(
    "R4.a & R4.b (neg): app/.github/dependabot.yml sets cooldown, PR limit, and omits target-branch",
    () => {
      const appDependabot = readFileSync(appDependabotPath, "utf8");
      expect(appDependabot).not.toMatch(/^\s*target-branch\s*:/m);

      const ecosystems = splitDependabotEcosystems(appDependabot);
      expect(ecosystems.map((e) => e.name)).toEqual(["github-actions"]);
      expect(ecosystems[0]?.block).toMatch(/cooldown:\s*\n\s+default-days:\s*3/);
      expect(ecosystems[0]?.block).toMatch(/open-pull-requests-limit:\s*5/);
    },
  );
});
