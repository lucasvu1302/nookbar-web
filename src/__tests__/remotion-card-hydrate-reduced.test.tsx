import React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RemotionPreviewCard } from "@/components/RemotionPreviewCard";
import { mockMatchMedia, reducedMotion } from "./helpers";

// This file runs in its own module registry, so the count below starts at zero: it counts downloads of the Player
// chunk while a server-rendered card hydrates (fx-9).
const loads = vi.hoisted(() => ({ inner: 0 }));

vi.mock("@/components/RemotionPlayerInner", async (importOriginal) => {
  loads.inner += 1;
  return await importOriginal();
});

vi.mock("@remotion/player", () => ({ Player: () => null }));

let media: ReturnType<typeof mockMatchMedia> | undefined;

afterEach(() => {
  media?.restore();
});

describe("a reduced-motion visitor's priority card (R10, fx-9)", () => {
  it("(neg) fetches no Player while the server's HTML hydrates", async () => {
    const element = <RemotionPreviewCard sceneKind="quick-search" locale="en" title="Quick Search" priority interactive />;
    // The server renders as if motion were allowed; the visitor asked for less.
    media = mockMatchMedia(reducedMotion(false));
    const html = renderToString(element);
    media.restore();
    media = mockMatchMedia(reducedMotion(true));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);
    try {
      await act(async () => {
        hydrateRoot(container, element);
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
      expect(loads.inner).toBe(0);
      expect(container.querySelector('[data-testid="remotion-poster-lock"]')?.getAttribute("data-player")).toBe("poster");
    } finally {
      container.remove();
    }
  });
});
