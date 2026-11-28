import React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  GsapScrollStoryStage,
  STORY_PIN_MIN_HEIGHT_PX,
  STORY_PIN_OFFSET_PX,
  canPinStory,
  computeStoryBeatState,
} from "@/components/GsapScrollStoryStage";
import {
  applySpotlightCardTilt,
  computeCardTilt,
  isReducedMotionPreferred,
  resetSpotlightCardTilt,
} from "@/lib/motion3d";
import { VIETNAMESE_LETTERS, mockMatchMedia } from "./helpers";

let media: ReturnType<typeof mockMatchMedia>;
let wide = true;
let reduced = false;
const originalInnerHeight = window.innerHeight;

function setViewportHeight(height: number) {
  Object.defineProperty(window, "innerHeight", { configurable: true, writable: true, value: height });
}

beforeEach(() => {
  wide = true;
  reduced = false;
  media = mockMatchMedia((query) =>
    query.includes("prefers-reduced-motion: reduce") ? reduced : query.includes("min-width: 1024px") ? wide : false,
  );
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  media.restore();
  setViewportHeight(originalInnerHeight);
  vi.restoreAllMocks();
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});

describe("card tilt and the story's beats", () => {
  it("R3: tilt follows the pointer within ±max degrees, and reduced motion keeps cards flat", () => {
    expect(computeCardTilt(50, 50, { left: 0, top: 0, width: 0, height: 0 })).toEqual({
      tiltXDeg: 0,
      tiltYDeg: 0,
      spotX: 50,
      spotY: 50,
    });
    const corner = computeCardTilt(10, 10, { left: 10, top: 10, width: 200, height: 100 }, 4);
    expect([corner.tiltXDeg, corner.tiltYDeg]).toEqual([4, -4]);
    const center = computeCardTilt(110, 60, { left: 10, top: 10, width: 200, height: 100 }, 4);
    expect([center.tiltXDeg, center.tiltYDeg]).toEqual([0, 0]);

    const card = document.createElement("div");
    vi.spyOn(card, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 300, height: 200 } as DOMRect);
    expect(isReducedMotionPreferred()).toBe(false);
    const applied = applySpotlightCardTilt(card, 280, 20, 3.5);
    expect(applied.tiltXDeg).toBeGreaterThan(0);
    expect(card.style.getPropertyValue("--spot-x")).toBe("280px");
    resetSpotlightCardTilt(card);
    expect(card.style.getPropertyValue("--tilt-x")).toBe("0deg");

    media.restore();
    media = mockMatchMedia((query) => query.includes("reduce"));
    expect(isReducedMotionPreferred()).toBe(true);
    expect(applySpotlightCardTilt(card, 280, 20, 3.5).tiltXDeg).toBe(0);
    expect(card.style.getPropertyValue("--tilt-y")).toBe("0deg");
  });

  it("R2: the four beats, clamped progress, and no 3D motion for reduced motion", () => {
    expect(computeStoryBeatState(Number.NaN)).toMatchObject({ clampedProgress: 0, activeBeat: 0, lidRotateX: 22 });
    expect(computeStoryBeatState(-0.4).clampedProgress).toBe(0);
    expect(computeStoryBeatState(0.35)).toMatchObject({ activeBeat: 1, lidRotateX: 0, clutterOpacity: 0 });
    const shelf = computeStoryBeatState(0.62);
    expect(shelf.activeBeat).toBe(2);
    expect(shelf.shelfOpacity).toBeGreaterThan(0.8);
    expect(computeStoryBeatState(0.5).shelfOpacity).toBeGreaterThan(0);
    expect(computeStoryBeatState(0.75).shelfOpacity).toBeGreaterThan(0);
    expect(computeStoryBeatState(1.5)).toMatchObject({ clampedProgress: 1, activeBeat: 3, searchOpacity: 1 });
    expect(computeStoryBeatState(0.05, true)).toMatchObject({ lidRotateX: 0, lidScale: 1 });
    expect(computeStoryBeatState(0.9, true)).toMatchObject({ searchLiftPx: 0, shelfLiftPx: 0 });
  });
});

describe("pinning the stage (R11, r1-web-islands-5, -17)", () => {
  it("R11: pins only on a wide screen at least 700 px tall where the whole stage fits under the header", () => {
    const base = { wide: true, reducedMotion: false, viewportHeight: 800, stageHeight: 600 };
    expect(STORY_PIN_MIN_HEIGHT_PX).toBe(700);
    expect(canPinStory(base)).toBe(true);
    expect(canPinStory({ ...base, viewportHeight: 700, stageHeight: 700 - STORY_PIN_OFFSET_PX })).toBe(true);
    expect(canPinStory({ ...base, viewportHeight: 699, stageHeight: 500 })).toBe(false);
    expect(canPinStory({ ...base, stageHeight: 800 - STORY_PIN_OFFSET_PX + 1 })).toBe(false);
    expect(canPinStory({ ...base, stageHeight: 0 })).toBe(false);
    expect(canPinStory({ ...base, wide: false })).toBe(false);
    expect(canPinStory({ ...base, reducedMotion: true })).toBe(false);
  });

  it("pins with no inert scrub setting, follows scroll progress and lets beats and the scrubber scroll", () => {
    setViewportHeight(800);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(600);
    const create = vi.spyOn(ScrollTrigger, "create");
    const { unmount } = render(<GsapScrollStoryStage locale="en" />);
    const section = screen.getByTestId("gsap-scroll-story");
    expect(section).toHaveAttribute("data-pinned", "true");
    // fx-36: one live trigger while pinned, none left once the stage goes.
    expect(ScrollTrigger.getAll()).toHaveLength(1);
    const config = create.mock.calls.at(-1)![0]!;
    expect(config).toMatchObject({ pin: true, start: `top top+=${STORY_PIN_OFFSET_PX}` });
    expect(config).not.toHaveProperty("scrub");

    act(() => config.onUpdate?.({ progress: 0.62 } as ScrollTrigger));
    expect(section).toHaveAttribute("data-active-beat", "2");
    fireEvent.click(screen.getByTestId("story-beat-3"));
    expect(section).toHaveAttribute("data-active-beat", "3");
    fireEvent.change(screen.getByTestId("story-progress-scrubber"), { target: { value: "10" } });
    expect(section).toHaveAttribute("data-active-beat", "0");
    unmount();
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });

  it("(neg) does not pin a stage taller than the room under the header, and unpins when the window shrinks", async () => {
    setViewportHeight(800);
    const height = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(900);
    render(<GsapScrollStoryStage locale="en" />);
    const section = screen.getByTestId("gsap-scroll-story");
    expect(section).toHaveAttribute("data-pinned", "false");
    expect(ScrollTrigger.getAll()).toHaveLength(0);

    height.mockReturnValue(600);
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    expect(section).toHaveAttribute("data-pinned", "true");
    expect(ScrollTrigger.getAll()).toHaveLength(1);
    setViewportHeight(640);
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    expect(section).toHaveAttribute("data-pinned", "false");
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });

  it("re-decides when the width or the motion setting changes, and works unpinned on a phone", () => {
    setViewportHeight(800);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(600);
    render(<GsapScrollStoryStage locale="vi" />);
    const section = screen.getByTestId("gsap-scroll-story");
    expect(section).toHaveAttribute("data-pinned", "true");
    expect(ScrollTrigger.getAll()).toHaveLength(1);
    wide = false;
    act(() => media.fire("min-width: 1024px"));
    expect(section).toHaveAttribute("data-pinned", "false");
    expect(ScrollTrigger.getAll()).toHaveLength(0);
    fireEvent.click(screen.getByTestId("story-beat-1"));
    expect(section).toHaveAttribute("data-active-beat", "1");
    wide = true;
    reduced = true;
    act(() => media.fire("prefers-reduced-motion"));
    expect(section).toHaveAttribute("data-pinned", "false");
    expect(screen.getByTestId("story-macbook-3d-lid").style.transform).toContain("rotateX(0deg)");
  });
});

describe("what the stage says", () => {
  it("R5.a (neg): the English stage has no Vietnamese at any beat, and claims no count it does not draw", () => {
    render(<GsapScrollStoryStage locale="en" />);
    for (const beat of [0, 1, 2, 3]) {
      fireEvent.click(screen.getByTestId(`story-beat-${beat}`));
      const text = screen.getByTestId("gsap-scroll-story").textContent ?? "";
      expect(text).not.toMatch(VIETNAMESE_LETTERS);
      expect(text).not.toMatch(/\b16 (status )?icons|\b12 secondary|120 ?Hz|HIDE-01/i);
    }
  });

  it("R5.b (neg): hydrates without a mismatch for a reduced-motion visitor", async () => {
    const html = renderToString(<GsapScrollStoryStage locale="vi" />);
    reduced = true;
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);
    const recoverable = vi.fn();
    // fx-31: a style or attribute mismatch is reported with console.error only; it must stay silent too.
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      await act(async () => {
        hydrateRoot(container, <GsapScrollStoryStage locale="vi" />, { onRecoverableError: recoverable });
      });
      expect(recoverable).not.toHaveBeenCalled();
      const mismatches = errors.mock.calls.map((call) => call.map(String).join(" "));
      expect(mismatches.filter((line) => /hydrat|did(?:n't| not) match|attributes of the server rendered HTML/i.test(line))).toEqual([]);
    } finally {
      errors.mockRestore();
      container.remove();
    }
  });
});
