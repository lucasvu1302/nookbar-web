import React from "react";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RemotionPreviewCard, phaseFramesFor } from "@/components/RemotionPreviewCard";
import { mockIntersectionObserver, mockMatchMedia, reducedMotion } from "./helpers";

const player = vi.hoisted(() => ({
  play: vi.fn(),
  pause: vi.fn(),
  seekTo: vi.fn(),
  listeners: new Map<string, (event: { detail: { frame: number } }) => void>(),
  mounts: [] as Record<string, unknown>[],
  latest: {} as Record<string, unknown>,
}));

// The Player's own behaviour is Remotion's; these tests check what the card asks of it (R8, r1-web-remotion-8).
vi.mock("@remotion/player", async () => {
  const ReactModule = await import("react");
  const Player = ReactModule.forwardRef<unknown, Record<string, unknown>>((props, ref) => {
    ReactModule.useImperativeHandle(ref, () => ({
      play: player.play,
      pause: player.pause,
      seekTo: player.seekTo,
      addEventListener: (name: string, listener: (event: { detail: { frame: number } }) => void) =>
        player.listeners.set(name, listener),
      removeEventListener: (name: string) => player.listeners.delete(name),
    }));
    ReactModule.useEffect(() => {
      player.mounts.push(props);
    }, []);
    ReactModule.useEffect(() => {
      player.latest = props;
    });
    return ReactModule.createElement("div", {
      "data-testid": "mock-player",
      "data-initial-frame": String(props.initialFrame),
      "data-shared-audio": String(props.numberOfSharedAudioTags),
    });
  });
  return { Player };
});

let media: ReturnType<typeof mockMatchMedia>;

beforeEach(() => {
  player.play.mockClear();
  player.pause.mockClear();
  player.seekTo.mockClear();
  player.listeners.clear();
  player.mounts.length = 0;
  media = mockMatchMedia(reducedMotion(false));
});

afterEach(() => {
  cleanup();
  media.restore();
});

describe("the Remotion card and its lazy Player (R3, R8)", () => {
  it("phase buttons cover every chapter: four on the 240-frame reel, three on a 180-frame scene", () => {
    expect(phaseFramesFor("hero")).toEqual([0, 60, 120, 180]);
    expect(phaseFramesFor("feature")).toEqual([0, 60, 120]);
  });

  it("mounts the Player, plays it, pauses it from the toggle and seeks it from a phase button", async () => {
    render(<RemotionPreviewCard sceneKind="quick-search" locale="en" title="Quick Search" priority interactive />);
    const mounted = await screen.findByTestId("mock-player");
    expect(mounted.getAttribute("data-shared-audio")).toBe("0");
    await waitFor(() => expect(player.play).toHaveBeenCalled());

    fireEvent.click(screen.getByTestId("remotion-play-toggle"));
    await waitFor(() => expect(player.pause).toHaveBeenCalled());
    expect(screen.getByTestId("remotion-play-toggle")).toHaveAccessibleName("Play");

    fireEvent.click(screen.getByTestId("remotion-phase-60"));
    await waitFor(() => expect(player.seekTo).toHaveBeenLastCalledWith(60));
    fireEvent.change(screen.getByTestId("remotion-frame-scrubber"), { target: { value: "150" } });
    await waitFor(() => expect(player.seekTo).toHaveBeenLastCalledWith(150));

    act(() => player.listeners.get("frameupdate")?.({ detail: { frame: 77 } }));
    expect(screen.getByTestId("remotion-frame-readout")).toHaveTextContent("77 / 179");
  });

  it("the hero reel has a phase button for its fourth chapter", () => {
    render(<RemotionPreviewCard variant="hero" sceneKind="notch-displays" locale="vi" title="Tổng quan" interactive />);
    expect(screen.getByTestId("remotion-phase-180")).toHaveAccessibleName("Phần 04");
    expect(screen.getByTestId("remotion-frame-readout")).toHaveTextContent("/ 239");
  });

  it("R12: the stage is one image named by the card's title", () => {
    render(<RemotionPreviewCard sceneKind="smart-rules" locale="en" title="Smart Rules" badge="Rules" />);
    expect(screen.getByRole("img", { name: "Smart Rules" })).toBeInTheDocument();
  });

  it("r1-web-remotion-12: only an interactive card listens to every frame", async () => {
    render(<RemotionPreviewCard sceneKind="secondary-bar" locale="en" title="Bar" priority />);
    await screen.findByTestId("mock-player");
    expect(player.listeners.has("frameupdate")).toBe(false);
  });

  it("a Play the visitor pressed pauses off screen and resumes on return", async () => {
    const observer = mockIntersectionObserver();
    try {
      render(<RemotionPreviewCard sceneKind="profiles-focus" locale="en" title="Profiles" interactive />);
      act(() => observer.setIntersecting(true));
      await screen.findByTestId("mock-player");
      fireEvent.click(screen.getByTestId("remotion-play-toggle"));
      fireEvent.click(screen.getByTestId("remotion-play-toggle"));
      player.play.mockClear();
      player.pause.mockClear();
      act(() => observer.setIntersecting(false));
      await waitFor(() => expect(player.pause).toHaveBeenCalled());
      act(() => observer.setIntersecting(true));
      await waitFor(() => expect(player.play).toHaveBeenCalled());
    } finally {
      observer.restore();
    }
  });

  it("r1-web-remotion-2: the poster is the 960x540 composition scaled to the card", () => {
    const width = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(480);
    try {
      media.restore();
      media = mockMatchMedia(reducedMotion(true));
      render(<RemotionPreviewCard sceneKind="notch-displays" locale="en" title="Notch" />);
      const poster = screen.getByTestId("remotion-poster");
      expect(poster.style.transform).toBe("scale(0.5)");
      expect(poster.style.visibility).toBe("");
    } finally {
      width.mockRestore();
    }
  });

  it("the poster follows the card's width as it is resized", () => {
    let width = 960;
    const widthSpy = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => width);
    const resize = { callback: null as null | (() => void), disconnected: false };
    const original = (globalThis as { ResizeObserver?: unknown }).ResizeObserver;
    (globalThis as { ResizeObserver?: unknown }).ResizeObserver = class {
      constructor(callback: () => void) {
        resize.callback = callback;
      }
      observe() {}
      disconnect() {
        resize.disconnected = true;
      }
    };
    try {
      media.restore();
      media = mockMatchMedia(reducedMotion(true));
      const { unmount } = render(<RemotionPreviewCard sceneKind="notch-displays" locale="en" title="Notch" />);
      expect(screen.getByTestId("remotion-poster").style.transform).toBe("scale(1)");
      width = 240;
      act(() => resize.callback?.());
      expect(screen.getByTestId("remotion-poster").style.transform).toBe("scale(0.25)");
      unmount();
      expect(resize.disconnected).toBe(true);
    } finally {
      (globalThis as { ResizeObserver?: unknown }).ResizeObserver = original;
      widthSpy.mockRestore();
    }
  });

  it("before the card is measured the poster stays hidden rather than clipped", () => {
    render(<RemotionPreviewCard sceneKind="notch-displays" locale="en" title="Notch" />);
    expect(screen.getByTestId("remotion-poster").style.visibility).toBe("hidden");
  });
});

describe("what the card asks of the Player (fx-35)", () => {
  it("a feature scene mounts 180 frames at 30 fps, looped, without Remotion's controls, from the poster's frame on", async () => {
    render(<RemotionPreviewCard sceneKind="quick-search" locale="en" title="Quick Search" priority interactive />);
    await screen.findByTestId("mock-player");
    // The mock records its props in an effect, which can run a moment after its element shows.
    await waitFor(() => expect(player.mounts).toHaveLength(1));
    const props = player.mounts.at(-1)!;
    expect(props).toMatchObject({
      durationInFrames: 180,
      fps: 30,
      compositionWidth: 960,
      compositionHeight: 540,
      loop: true,
      controls: false,
      playbackRate: 1,
      numberOfSharedAudioTags: 0,
    });
    expect(props.initialFrame).toEqual(expect.any(Number));
    expect(props.initialFrame as number).toBeGreaterThanOrEqual(36);
    expect(props.initialFrame as number).toBeLessThan(180);
  });

  it("the hero reel mounts its 240 frames", async () => {
    render(<RemotionPreviewCard sceneKind="quick-search" locale="en" title="Overview" variant="hero" priority interactive />);
    await screen.findByTestId("mock-player");
    await waitFor(() =>
      expect(player.mounts.at(-1)).toMatchObject({ durationInFrames: 240, fps: 30, loop: true, controls: false }),
    );
  });

  it("a speed button is pressed alone and reaches the Player's playback rate", async () => {
    render(<RemotionPreviewCard sceneKind="quick-search" locale="en" title="Quick Search" priority interactive />);
    await screen.findByTestId("mock-player");
    const fast = screen.getByTestId("remotion-speed-1.5");
    fireEvent.click(fast);
    expect(fast).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("remotion-speed-1")).toHaveAttribute("aria-pressed", "false");
    await waitFor(() => expect(player.latest.playbackRate).toBe(1.5));
  });
});

describe("before the island hydrates (fx-17)", () => {
  it("(neg) the server's HTML offers no controls that cannot work yet; they appear once React runs", () => {
    const element = <RemotionPreviewCard sceneKind="quick-search" locale="en" title="Quick Search" interactive />;
    const html = renderToString(element);
    expect(html).toMatch(/data-testid="remotion-interactive-bar"[^>]*style="visibility:hidden"/);
    render(element);
    expect(screen.getByTestId("remotion-interactive-bar").style.visibility).toBe("");
  });
});
