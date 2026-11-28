import React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RemotionPreviewCard } from "@/components/RemotionPreviewCard";
import { mockMatchMedia, reducedMotion } from "./helpers";

// This file runs in its own module registry, so the count below starts at zero: it counts downloads of the Player chunk.
const loads = vi.hoisted(() => ({ inner: 0 }));

vi.mock("@/components/RemotionPlayerInner", async (importOriginal) => {
  loads.inner += 1;
  return await importOriginal();
});

vi.mock("@remotion/player", async () => {
  const ReactModule = await import("react");
  const Player = ReactModule.forwardRef<unknown, Record<string, unknown>>((_props, ref) => {
    ReactModule.useImperativeHandle(ref, () => ({
      play: vi.fn(),
      pause: vi.fn(),
      seekTo: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    return ReactModule.createElement("div", { "data-testid": "mock-player" });
  });
  return { Player };
});

let media: ReturnType<typeof mockMatchMedia>;

beforeEach(() => {
  media = mockMatchMedia(reducedMotion(true));
});

afterEach(() => {
  cleanup();
  media.restore();
});

describe("a visitor who asked for reduced motion", () => {
  it("R10, R3.b: sees the still frame 36, and the Player is fetched only when they press Play", async () => {
    render(<RemotionPreviewCard sceneKind="quick-search" locale="en" title="Quick Search" priority interactive />);
    expect(screen.getByTestId("remotion-poster-lock")).toHaveAttribute("data-player", "poster");
    expect(screen.getByTestId("remotion-frame-readout")).toHaveTextContent("36 / 179");
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });
    expect(loads.inner).toBe(0);
    expect(screen.queryByTestId("mock-player")).toBeNull();

    fireEvent.click(screen.getByTestId("remotion-play-toggle"));
    expect(await screen.findByTestId("mock-player")).toBeInTheDocument();
    expect(loads.inner).toBe(1);
  });

  it("R5.b (neg): hydrating the server's HTML raises no mismatch", async () => {
    const element = (
      <RemotionPreviewCard sceneKind="notch-displays" locale="en" title="Notch" priority interactive />
    );
    // The server cannot see the visitor's setting: it renders as if no preference were set.
    media.restore();
    media = mockMatchMedia(reducedMotion(false));
    const html = renderToString(element);
    media.restore();
    media = mockMatchMedia(reducedMotion(true));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);
    const recoverable = vi.fn();
    await act(async () => {
      hydrateRoot(container, element, { onRecoverableError: recoverable });
    });
    expect(recoverable).not.toHaveBeenCalled();
    // After hydration the real setting applies: the toggle offers Play.
    expect(container.querySelector('[data-testid="remotion-play-toggle"]')?.textContent).toBe("Play");
    container.remove();
  });
});
