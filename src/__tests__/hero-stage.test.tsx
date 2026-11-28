import React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InteractiveHeroStage } from "@/components/InteractiveHeroStage";
import { getProductConfig } from "@/data";
import { mockMatchMedia, reducedMotion } from "./helpers";

vi.mock("@remotion/player", () => ({ Player: () => null }));

let media: ReturnType<typeof mockMatchMedia>;

function renderStage(locale: "vi" | "en") {
  const config = getProductConfig(locale);
  return render(
    <InteractiveHeroStage
      locale={locale}
      overviewCaption={config.labels.heroSubheadline}
      openDetailLabel={config.labels.openDetailLabel}
      features={config.features.map(({ slug, shortDescription }) => ({ slug, shortDescription }))}
    />,
  );
}

beforeEach(() => {
  media = mockMatchMedia(reducedMotion(true));
});

afterEach(() => {
  cleanup();
  media.restore();
});

describe("the home stage's scene tabs (R4, r1-web-islands-13)", () => {
  it("is one tab stop: the selected tab alone is tabbable and controls the stage panel", () => {
    renderStage("en");
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(17);
    expect(tabs.filter((tab) => tab.tabIndex === 0)).toHaveLength(1);
    const panel = screen.getByRole("tabpanel");
    expect(tabs[0]).toHaveAttribute("aria-controls", panel.id);
    expect(panel).toHaveAccessibleName("Overview");
  });

  it("arrow keys, Home and End move the selection and the focus", () => {
    renderStage("en");
    const tabs = () => screen.getAllByRole("tab");
    tabs()[0]!.focus();
    fireEvent.keyDown(tabs()[0]!, { key: "ArrowRight" });
    expect(tabs()[1]).toHaveFocus();
    expect(tabs()[1]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tabs()[1]!, { key: "End" });
    expect(tabs()[16]).toHaveFocus();
    fireEvent.keyDown(tabs()[16]!, { key: "ArrowRight" });
    expect(tabs()[0]).toHaveFocus();
    fireEvent.keyDown(tabs()[0]!, { key: "ArrowLeft" });
    expect(tabs()[16]).toHaveFocus();
    fireEvent.keyDown(tabs()[16]!, { key: "Home" });
    expect(tabs()[0]).toHaveFocus();
    fireEvent.keyDown(tabs()[0]!, { key: "a" });
    expect(tabs()[0]).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveAccessibleName("Overview");
  });

  it("fx-14 (neg): an arrow with ⌘, ⌥, ⌃ or ⇧ is left to the browser and changes no scene", () => {
    renderStage("en");
    const tabs = () => screen.getAllByRole("tab");
    tabs()[0]!.focus();
    for (const modifier of ["metaKey", "altKey", "ctrlKey", "shiftKey"] as const) {
      const notHandled = fireEvent.keyDown(tabs()[0]!, { key: "ArrowRight", [modifier]: true });
      expect(notHandled).toBe(true);
      expect(tabs()[0]).toHaveFocus();
      expect(tabs()[0]).toHaveAttribute("aria-selected", "true");
    }
  });

  it("fx-15: the stepper keeps the chosen tab in view and announces the scene it picked", () => {
    const scrolled: Element[] = [];
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this);
    };
    try {
      renderStage("en");
      const announcement = screen.getByTestId("hero-stage-announcement");
      expect(announcement).toHaveAttribute("aria-live", "polite");
      expect(announcement).toHaveTextContent("");
      fireEvent.click(screen.getByTestId("hero-step-next"));
      expect(announcement).toHaveTextContent("Smart Zones, 2 / 17");
      expect(scrolled.at(-1)).toBe(screen.getByTestId("hero-tab-zones-spanning"));
      // A tab that takes focus speaks for itself: the live region stays as it was.
      const tab = screen.getByTestId("hero-tab-zones-spanning");
      tab.focus();
      fireEvent.keyDown(tab, { key: "ArrowRight" });
      expect(announcement).toHaveTextContent("Smart Zones, 2 / 17");
      expect(scrolled.at(-1)).toBe(screen.getByTestId("hero-tab-retina-zone-wells"));
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it("the stepper and a click pick scenes; the caption links to the scene's page", () => {
    renderStage("en");
    fireEvent.click(screen.getByTestId("hero-step-prev"));
    expect(screen.getByRole("tabpanel")).toHaveAccessibleName("Diagnostics");
    fireEvent.click(screen.getByTestId("hero-step-next"));
    fireEvent.click(screen.getByTestId("hero-step-next"));
    expect(screen.getByRole("tabpanel")).toHaveAccessibleName("Smart Zones");
    fireEvent.click(screen.getByTestId("hero-tab-quick-search"));
    expect(screen.getByRole("link", { name: /Quick Search/ })).toHaveAttribute("href", "/en/features/quick-search");
    expect(screen.getByRole("img", { name: "Demo: Quick Search" })).toBeInTheDocument();
  });
});

describe("looks and displays (r3-c2-c3-web-docs-and-mock-labels-4, -5, -10)", () => {
  it("a look or display change keeps the same card, so its frame and pause survive", () => {
    renderStage("en");
    const card = screen.getByTestId("remotion-poster-lock");
    fireEvent.click(screen.getByTestId("hero-look-split"));
    fireEvent.click(screen.getByTestId("hero-display-2560"));
    expect(screen.getByTestId("remotion-poster-lock")).toBe(card);
    expect(screen.getByTestId("hero-look-split")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByTestId("hero-tab-smart-rules"));
    expect(screen.getByTestId("remotion-poster-lock")).not.toBe(card);
  });

  it("Black Out Notch is a toggle on top of the look, and only for the notched display", () => {
    renderStage("en");
    const blackout = screen.getByTestId("hero-blackout");
    fireEvent.click(screen.getByTestId("hero-look-pills"));
    fireEvent.click(blackout);
    expect(blackout).toHaveAttribute("aria-pressed", "true");
    const scene = () => document.querySelector("[data-scene]")!;
    expect(scene().getAttribute("data-surface-look")).toBe("pills");
    expect(scene().getAttribute("data-notch-blackout")).toBe("true");
    fireEvent.click(screen.getByTestId("hero-display-2560"));
    expect(blackout).toBeDisabled();
    expect(blackout).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(screen.getByTestId("hero-display-1512"));
    expect(blackout).toHaveAttribute("aria-pressed", "true");
  });

  it("names the looks and displays as the app does, in the page language, without hardware it never measured", () => {
    renderStage("vi");
    const looks = screen.getByRole("group", { name: "Kiểu thanh menu" });
    expect(within(looks).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Giao diện macOS",
      "Tách đôi thanh",
      "Viên nang mờ",
      "Phủ đen tai thỏ",
    ]);
    const displays = screen.getByRole("group", { name: "Màn hình" });
    expect(displays.textContent).toBe("MacBook 1512 ptMàn hình ngoài 2560 pt");
    expect(document.body.textContent).not.toMatch(/Studio Display|Liquid Glass|HMAC/);
  });
});
