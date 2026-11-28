import React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroNotchBeforeAfter } from "@/components/HeroNotchBeforeAfter";
import { initSpotlightCards } from "@/lib/motion3d";
import { mockIntersectionObserver, mockMatchMedia, reducedMotion } from "./helpers";

vi.mock("gsap", () => ({ default: { to: vi.fn() } }));

let media: ReturnType<typeof mockMatchMedia>;

const hero = (locale: "vi" | "en" = "en") => (
  <HeroNotchBeforeAfter locale={locale} pauseLabel="Pause animation" playLabel="Play animation" />
);
const state = () => screen.getByTestId("hero-notch-showcase").getAttribute("data-morph-state");

beforeEach(() => {
  vi.useFakeTimers();
  media = mockMatchMedia(reducedMotion(false));
});

afterEach(() => {
  cleanup();
  media.restore();
  vi.useRealTimers();
});

describe("the hero's before/after loop (R4, r1-web-islands-4)", () => {
  it("flips every 3.2 s while nobody uses it, and has a pause button", () => {
    render(hero());
    expect(state()).toBe("after");
    act(() => vi.advanceTimersByTime(3200));
    expect(state()).toBe("before");
    const pause = screen.getByTestId("hero-notch-pause");
    expect(pause).toHaveAccessibleName("Pause animation");
    fireEvent.click(pause);
    expect(pause).toHaveAccessibleName("Play animation");
    act(() => vi.advanceTimersByTime(10_000));
    expect(state()).toBe("before");
    fireEvent.click(pause);
    act(() => vi.advanceTimersByTime(3200));
    expect(state()).toBe("after");
  });

  it("stops for good once the visitor points at it or moves focus into it", () => {
    render(hero());
    fireEvent.pointerEnter(screen.getByTestId("hero-notch-showcase"));
    act(() => vi.advanceTimersByTime(10_000));
    expect(state()).toBe("after");
    cleanup();

    render(hero());
    act(() => screen.getByTestId("hero-notch-before").focus());
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByTestId("hero-notch-showcase")).toHaveAttribute("data-looping", "false");
  });

  it("keeps the focused button mounted when its action flips the state", () => {
    render(hero());
    const cleanupButton = screen.getByTestId("hero-notch-cleanup");
    act(() => cleanupButton.focus());
    fireEvent.click(cleanupButton);
    expect(state()).toBe("before");
    expect(screen.getByTestId("hero-notch-cleanup")).toBe(cleanupButton);
    expect(cleanupButton).toHaveFocus();
    expect(cleanupButton).toHaveTextContent("Clean up now");
    fireEvent.click(cleanupButton);
    expect(state()).toBe("after");
    expect(cleanupButton).toHaveFocus();
  });

  it("waits while off screen and never runs for reduced motion", () => {
    const observer = mockIntersectionObserver();
    try {
      render(hero());
      act(() => observer.setIntersecting(false));
      act(() => vi.advanceTimersByTime(10_000));
      expect(state()).toBe("after");
      act(() => observer.setIntersecting(true));
      act(() => vi.advanceTimersByTime(3200));
      expect(state()).toBe("before");
    } finally {
      observer.restore();
    }
    cleanup();
    media.restore();
    media = mockMatchMedia(reducedMotion(true));
    render(hero());
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByTestId("hero-notch-showcase")).toHaveAttribute("data-looping", "false");
  });

  it("the buttons, the icon and the scrubber set the state", () => {
    render(hero("vi"));
    fireEvent.click(screen.getByTestId("hero-notch-before"));
    expect(state()).toBe("before");
    fireEvent.click(screen.getByTestId("hero-notch-after"));
    expect(state()).toBe("after");
    fireEvent.click(screen.getByTestId("hero-notch-toggle-icon"));
    expect(state()).toBe("before");
    fireEvent.change(screen.getByTestId("hero-notch-scrubber"), { target: { value: "70" } });
    expect(state()).toBe("after");
    expect(screen.getByTestId("hero-notch-cleanup")).toHaveTextContent("Xem lại lúc chưa gọn");
  });

  it("r3-c2-c3-web-docs-and-mock-labels-2: says what it draws: no icon count, no 120 Hz, the clearance optional", () => {
    render(hero());
    const text = document.body.textContent ?? "";
    expect(text).toContain("optional 48 pt notch clearance");
    expect(text).not.toMatch(/16 (status )?icons|120 ?Hz|0\.20 ?s/i);
    expect(screen.getByTestId("hero-notch-toggle-icon").textContent).toBe("");
  });

  it("R5.b (neg): hydrates without a mismatch for a reduced-motion visitor", async () => {
    vi.useRealTimers();
    media.restore();
    media = mockMatchMedia(reducedMotion(false));
    const html = renderToString(hero());
    media.restore();
    media = mockMatchMedia(reducedMotion(true));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);
    const recoverable = vi.fn();
    // fx-31: React reports an attribute or style mismatch with console.error and keeps the server's DOM; only a
    // text mismatch reaches onRecoverableError. Both must stay silent.
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      await act(async () => {
        hydrateRoot(container, hero(), { onRecoverableError: recoverable });
      });
      expect(recoverable).not.toHaveBeenCalled();
      const mismatches = errors.mock.calls.map((call) => call.map(String).join(" "));
      expect(mismatches.filter((line) => /hydrat|did(?:n't| not) match|attributes of the server rendered HTML/i.test(line))).toEqual([]);
      // After hydration the visitor's setting holds: nothing loops.
      expect(container.querySelector("[data-looping]")?.getAttribute("data-looping")).toBe("false");
    } finally {
      errors.mockRestore();
      container.remove();
    }
  });

  it("fx-12 (neg): a reduced-motion visitor gets no pause button, since nothing loops", () => {
    media.restore();
    media = mockMatchMedia(reducedMotion(true));
    render(hero());
    expect(screen.queryByTestId("hero-notch-pause")).toBeNull();
    act(() => vi.advanceTimersByTime(10_000));
    expect(state()).toBe("after");
  });
});

describe("tilt without a render per pointer event (r1-web-islands-9, -10)", () => {
  it("writes the shell's tilt directly and resets it on leave; reduced motion keeps it flat", () => {
    render(hero());
    const shell = screen.getByTestId("hero-3d-tilt-shell");
    vi.spyOn(shell, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 100, height: 100 } as DOMRect);
    fireEvent.mouseMove(shell, { clientX: 100, clientY: 50 });
    expect(shell.dataset.tiltY).toBe("4");
    fireEvent.mouseLeave(shell);
    expect(shell.dataset.tiltY).toBe("0");
    media.restore();
    media = mockMatchMedia(reducedMotion(true));
    fireEvent.mouseMove(shell, { clientX: 100, clientY: 50 });
    expect(shell.dataset.tiltY).toBe("0");
    fireEvent.mouseLeave(shell);
  });

  it("the page's own script lights and tilts static cards, and stops when removed", () => {
    const card = document.createElement("article");
    card.className = "swb-spotlight-card";
    const inner = document.createElement("span");
    card.appendChild(inner);
    document.body.appendChild(card);
    vi.spyOn(card, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect);
    const stop = initSpotlightCards();
    try {
      fireEvent.mouseMove(inner, { clientX: 150, clientY: 25 });
      expect(card.style.getPropertyValue("--spot-x")).toBe("150px");
      fireEvent.mouseOut(inner, { relatedTarget: card });
      expect(card.style.getPropertyValue("--tilt-x")).not.toBe("0deg");
      fireEvent.mouseOut(card, { relatedTarget: document.body });
      expect(card.style.getPropertyValue("--tilt-x")).toBe("0deg");
      fireEvent.mouseMove(document.body, { clientX: 1, clientY: 1 });
    } finally {
      stop();
      card.remove();
    }
    fireEvent.mouseMove(inner, { clientX: 10, clientY: 10 });
    expect(card.style.getPropertyValue("--spot-x")).toBe("150px");
  });
});
