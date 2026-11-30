import React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FEATURE_SLUGS, type FeatureSlug } from "@/data";
import {
  NookBarHeroVisual,
  NookBarSceneVisual,
  REMOTION_DURATION_FRAMES,
  REMOTION_FPS,
  REMOTION_HERO_CHAPTER_FRAMES,
  REMOTION_HERO_DURATION_FRAMES,
  heroSceneFrame,
} from "@/remotion/NookBarMotionScene";
import { RemotionCompositionEntry } from "@/components/RemotionPlayerInner";
import { VIETNAMESE_LETTERS } from "./helpers";
import { checkPage } from "@/lib/claims";
import { allowedNumbers } from "@/data/facts";
import type * as RemotionModule from "remotion";

const remotion = vi.hoisted(() => ({ frame: 0 }));

vi.mock("remotion", async (importOriginal) => ({
  ...(await importOriginal<typeof RemotionModule>()),
  useCurrentFrame: () => remotion.frame,
  useVideoConfig: () => ({ fps: 30, width: 960, height: 540, durationInFrames: 240, id: "test" }),
}));

vi.mock("@remotion/player", () => ({ Player: () => null }));

afterEach(cleanup);

/**
 * The two tests that render every scene and hero frame take about 0.5 s and 0.9 s on the owner's Mac; on a busy GitHub
 * runner the second one ran past vitest's default timeout of 5 s (CI run 46354147110), so both carry a timeout of their
 * own (SPEC-NOOKBAR-2026-11-30-002).
 */
const FRAME_LOOP_TIMEOUT_MS = 30_000;

/** One English phrase each scene's own stage shows, so a shared placeholder stage would fail. */
const STAGE_MARKERS_EN: Readonly<Record<FeatureSlug, string>> = {
  "zones-spanning": "Menu bar zones",
  "retina-zone-wells": "Live Bar",
  "notch-displays": "notch clearance",
  "secondary-bar": "0.18 s resize",
  "quick-search": "Wi-Fi & VPN Controls",
  "global-shortcuts": "Automation › Shortcuts",
  "menu-bar-style": "6 looks",
  "spacers-groups-widgets": "8–80 pt spacers",
  "profiles-focus": "Look & Profiles · Profiles",
  "smart-rules": "Automation › Rules",
  "pointer-gestures": "Pointer reveal",
  "permissions-onboarding": "380 pt helper panel",
  "automation-links": "Links, AppleScript and Shortcuts",
  "spacing-backup": "2–16 pt spacing",
  "crash-safe-scanner": "4 apps at once",
  "diagnostics-performance": "System › Diagnostics",
};

function stageOf(slug: FeatureSlug, frame: number, locale: "vi" | "en" = "en"): Element {
  const { container } = render(
    <NookBarSceneVisual sceneKind={slug} locale={locale} frame={frame} fps={REMOTION_FPS} />,
  );
  const stage = container.querySelector(`[data-stage="${slug}"]`);
  expect(stage).not.toBeNull();
  return stage!;
}

describe("the 16 Remotion scenes", () => {
  it("each scene draws a stage of its own: its marker, and no two stages alike", () => {
    const stages = new Map<FeatureSlug, string>();
    for (const slug of FEATURE_SLUGS) {
      const stage = stageOf(slug, 15);
      expect(stage.textContent).toContain(STAGE_MARKERS_EN[slug]);
      stages.set(slug, stage.innerHTML);
      cleanup();
    }
    expect(new Set(stages.values()).size).toBe(FEATURE_SLUGS.length);
  });

  it("every scene moves: its picture differs between frames 15, 95 and 155", () => {
    for (const slug of FEATURE_SLUGS) {
      const pictures = [15, 95, 155].map((frame) => {
        const { container } = render(
          <NookBarSceneVisual sceneKind={slug} locale="en" frame={frame} fps={REMOTION_FPS} />,
        );
        // The frame number and the clock change on every frame; only the drawing counts.
        const html = container.innerHTML.replace(/data-frame="\d+"/g, "").replace(/09:\d\d/g, "");
        cleanup();
        return html;
      });
      expect(new Set(pictures).size, slug).toBeGreaterThan(1);
    }
  });

  it("R5.a (neg): an English page shows no Vietnamese in any scene or hero frame", () => {
    for (const slug of FEATURE_SLUGS) {
      for (let frame = 0; frame < REMOTION_DURATION_FRAMES; frame += 15) {
        const { container } = render(
          <NookBarSceneVisual sceneKind={slug} locale="en" frame={frame} fps={REMOTION_FPS} />,
        );
        expect(container.textContent ?? "", `${slug} @${frame}`).not.toMatch(VIETNAMESE_LETTERS);
        cleanup();
      }
    }
    for (let frame = 0; frame < REMOTION_HERO_DURATION_FRAMES; frame += 10) {
      const { container } = render(<NookBarHeroVisual locale="en" frame={frame} fps={REMOTION_FPS} />);
      expect(container.textContent ?? "", `hero @${frame}`).not.toMatch(VIETNAMESE_LETTERS);
      cleanup();
    }
  }, FRAME_LOOP_TIMEOUT_MS);

  it("fx-22, fx-33 (neg): every frame of every scene and of the hero passes the claim rules, live readouts aside", () => {
    const problems: string[] = [];
    for (const locale of ["en", "vi"] as const) {
      for (const slug of FEATURE_SLUGS) {
        for (let frame = 0; frame < REMOTION_DURATION_FRAMES; frame += 15) {
          const { container } = render(
            <NookBarSceneVisual sceneKind={slug} locale={locale} frame={frame} fps={REMOTION_FPS} />,
          );
          const page = `/${locale}/features/${slug}`;
          for (const v of checkPage(page, `<html lang="${locale}"><body>${container.innerHTML}</body></html>`, allowedNumbers())) {
            problems.push(`${slug} @${frame} (${locale}): ${v.rule}: ${v.excerpt}`);
          }
          cleanup();
        }
      }
      for (let frame = 0; frame < REMOTION_HERO_DURATION_FRAMES; frame += 10) {
        const { container } = render(<NookBarHeroVisual locale={locale} frame={frame} fps={REMOTION_FPS} />);
        for (const v of checkPage(`/${locale}/hero`, `<html lang="${locale}"><body>${container.innerHTML}</body></html>`, allowedNumbers())) {
          problems.push(`hero @${frame} (${locale}): ${v.rule}: ${v.excerpt}`);
        }
        cleanup();
      }
    }
    expect([...new Set(problems)]).toEqual([]);
  }, FRAME_LOOP_TIMEOUT_MS);

  it("R5: a Vietnamese page shows the app's Vietnamese names", () => {
    expect(stageOf("retina-zone-wells", 15, "vi").textContent).toContain("Thanh trực tiếp");
    cleanup();
    expect(stageOf("quick-search", 15, "vi").textContent).toContain("Mở menu");
    cleanup();
    expect(stageOf("global-shortcuts", 15, "vi").textContent).toContain("Diện mạo & Hồ sơ");
  });

  it("r1-web-remotion-13: the in-bar countdown runs down once and rests at 0 while the zone folds", () => {
    const readout = (frame: number) => stageOf("zones-spanning", frame).textContent ?? "";
    expect(readout(36)).toContain("5 s left");
    cleanup();
    expect(readout(80)).toContain("3 s left");
    cleanup();
    expect(readout(140)).toContain("0 s left");
  });

  it("Black Out Notch layers on any look, and only on the notched display", () => {
    const { container, rerender } = render(
      <NookBarSceneVisual sceneKind="zones-spanning" locale="en" frame={20} fps={30} surfaceLook="split" notchBlackout />,
    );
    const scene = () => container.querySelector("[data-scene]")!;
    expect(scene().getAttribute("data-surface-look")).toBe("split");
    expect(scene().getAttribute("data-notch-blackout")).toBe("true");
    rerender(
      <NookBarSceneVisual sceneKind="zones-spanning" locale="en" frame={20} fps={30} surfaceLook="pills" notchBlackout displayMode="external" />,
    );
    expect(scene().getAttribute("data-notch-blackout")).toBe("false");
    expect(container.textContent).toContain("External display · 2560 pt");
  });
});

describe("the hero reel (r1-web-remotion-9)", () => {
  it("each chapter plays its whole scene, first frame to last", () => {
    expect(REMOTION_HERO_CHAPTER_FRAMES).toBe(60);
    expect(heroSceneFrame(0)).toBe(0);
    expect(heroSceneFrame(59)).toBe(REMOTION_DURATION_FRAMES - 1);
    expect(heroSceneFrame(60)).toBe(0);
    expect(heroSceneFrame(239)).toBe(REMOTION_DURATION_FRAMES - 1);
  });

  it("walks the four chapters, and the last one reaches the sixth look", () => {
    const chapters = [0, 60, 120, 180].map((frame) => {
      const { container } = render(<NookBarHeroVisual locale="en" frame={frame} fps={30} />);
      const chapter = container.querySelector("[data-hero-chapter]")!.getAttribute("data-hero-chapter");
      cleanup();
      return chapter;
    });
    expect(chapters).toEqual(["0", "1", "2", "3"]);

    const { container } = render(<NookBarHeroVisual locale="en" frame={235} fps={30} />);
    const sunset = [...container.querySelectorAll("div")].find((el) => el.textContent === "Warm Sunset");
    expect(sunset?.parentElement?.getAttribute("style")).toContain("1.5px solid");
    expect(container.textContent).toContain("4/4 · Six menu bar looks");
  });
});

describe("the composition entry Studio and the Player render", () => {
  it("draws the hero reel or the asked scene at Remotion's current frame", () => {
    remotion.frame = 130;
    const { container, rerender } = render(
      <RemotionCompositionEntry variant="hero" sceneKind="notch-displays" locale="en" />,
    );
    expect(container.querySelector("[data-hero-chapter]")?.getAttribute("data-hero-chapter")).toBe("2");
    rerender(<RemotionCompositionEntry variant="feature" sceneKind="smart-rules" locale="vi" />);
    expect(container.querySelector("[data-scene]")?.getAttribute("data-scene")).toBe("smart-rules");
    expect(container.querySelector("[data-scene]")?.getAttribute("data-frame")).toBe("130");
  });
});
