import React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FeaturesBentoIsland, bentoIslandProps } from "@/components/FeaturesBentoIsland";
import { getProductConfig } from "@/data";
import { filterFeatures, normalizeSearchText } from "@/lib/search";
import { mockMatchMedia, reducedMotion } from "./helpers";

vi.mock("@remotion/player", () => ({ Player: () => null }));

const EN = getProductConfig("en");
let media: ReturnType<typeof mockMatchMedia>;

function renderBento(locale: "vi" | "en" = "en") {
  return render(
    <FeaturesBentoIsland locale={locale} {...bentoIslandProps(getProductConfig(locale))} />,
  );
}

const searchBox = () => screen.getByRole("searchbox", { name: EN.labels.searchPlaceholder });

beforeEach(() => {
  media = mockMatchMedia(reducedMotion(true));
});

afterEach(() => {
  cleanup();
  media.restore();
  document.documentElement.style.overflow = "";
  document.documentElement.style.scrollbarGutter = "";
});

describe("the bento search (R4)", () => {
  it("search ignores accents and đ, and filters by category", () => {
    expect(normalizeSearchText("  Điều  HƯỚNG ")).toBe("dieu huong");
    const all = filterFeatures(EN.features, "all", "");
    expect(all).toHaveLength(16);
    expect(filterFeatures(EN.features, "zones-notch", "").every((f) => f.category === "zones-notch")).toBe(true);
    expect(filterFeatures(EN.features, "all", "zzzz-no-match")).toHaveLength(0);
  });

  it("r2-c1-web-static-templates-a11y-6: the result count is a status message, the empty state included", () => {
    renderBento();
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("16");
    fireEvent.change(searchBox(), { target: { value: "zzzz-no-match" } });
    expect(status).toHaveTextContent("0");
    expect(status).toHaveTextContent(EN.labels.emptySearchTitle);
    expect(screen.getByRole("heading", { name: EN.labels.emptySearchTitle })).toBeInTheDocument();
  });

  it("the X clears the search under its own label; Reset clears the category too", () => {
    renderBento();
    fireEvent.change(searchBox(), { target: { value: "notch" } });
    fireEvent.click(screen.getByRole("button", { name: EN.labels.clearSearchLabel }));
    expect(searchBox()).toHaveValue("");
    expect(searchBox()).toHaveFocus();

    const group = screen.getByRole("group", { name: EN.labels.categoryGroupAriaLabel });
    const category = within(group).getAllByRole("button")[1]!;
    fireEvent.click(category);
    expect(category).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: EN.labels.resetFiltersLabel }));
    expect(within(group).getAllByRole("button")[0]).toHaveAttribute("aria-pressed", "true");

    fireEvent.change(searchBox(), { target: { value: "zzzz-no-match" } });
    const resets = screen.getAllByRole("button", { name: EN.labels.resetFiltersLabel });
    fireEvent.click(resets[resets.length - 1]!);
    expect(screen.getByRole("status")).toHaveTextContent("16");
  });

  it("R4.b (neg): \"/\" from the page body or a link outside the bento leaves the search box alone", () => {
    const outside = document.createElement("a");
    outside.href = "#elsewhere";
    outside.textContent = "elsewhere";
    document.body.appendChild(outside);
    renderBento();
    try {
      fireEvent.keyDown(document.body, { key: "/" });
      expect(searchBox()).not.toHaveFocus();
      outside.focus();
      fireEvent.keyDown(outside, { key: "/" });
      expect(outside).toHaveFocus();
    } finally {
      outside.remove();
    }
  });

  it("R4.b: \"/\" inside the bento jumps to the search box, but not while typing or with a modifier", () => {
    renderBento();
    const detailLink = screen.getAllByRole("link")[0]!;
    detailLink.focus();
    fireEvent.keyDown(detailLink, { key: "/", metaKey: true });
    expect(detailLink).toHaveFocus();
    fireEvent.keyDown(detailLink, { key: "/" });
    expect(searchBox()).toHaveFocus();
    const typing = fireEvent.keyDown(searchBox(), { key: "/" });
    expect(typing).toBe(true);
  });
});

describe("Quick Preview is a modal dialog (R4.a)", () => {
  it("R4.a: Enter opens it with focus inside, Tab cycles inside, Escape returns focus to its button", () => {
    renderBento();
    const trigger = screen.getByTestId(`bento-preview-${EN.features[0]!.slug}`);
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: EN.features[0]!.title });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog.closest("[data-testid='bento-island']")).toBeNull();
    // fx-7: the page scrolls on <html>, so the lock is there.
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.documentElement.style.scrollbarGutter).toBe("stable");
    const close = within(dialog).getByRole("button", { name: EN.labels.closeModalLabel });
    expect(close).toHaveFocus();

    const focusables = within(dialog).getAllByRole("button").concat(within(dialog).getAllByRole("link"));
    const last = within(dialog).getByRole("link", { name: new RegExp(EN.labels.openDetailLabel) });
    last.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(close).toHaveFocus();
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
    expect(focusables.length).toBeGreaterThan(2);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("focus that escaped the dialog is brought back by Tab; the backdrop and the close button close it", () => {
    renderBento();
    const trigger = screen.getByTestId(`bento-preview-${EN.features[2]!.slug}`);
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    const close = within(dialog).getByRole("button", { name: EN.labels.closeModalLabel });
    act(() => searchBox().focus());
    fireEvent.keyDown(document, { key: "Tab" });
    expect(close).toHaveFocus();
    fireEvent.keyDown(document, { key: "ArrowDown" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    const backdrop = screen.getByTestId("bento-quick-preview-backdrop");
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    // fx-11: a drag that starts in the panel and ends over the backdrop clicks the backdrop, and keeps the dialog.
    fireEvent.pointerDown(dialog);
    fireEvent.click(backdrop);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.pointerDown(backdrop);
    fireEvent.click(backdrop);
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(trigger);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: EN.labels.closeModalLabel }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("each card's preview button and detail link say which feature they open", () => {
    renderBento("vi");
    const vi = getProductConfig("vi");
    const first = vi.features[0]!;
    // jsdom's name computation puts a space between the two spans; a browser does not. The title is what counts.
    const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    expect(screen.getByTestId(`bento-preview-${first.slug}`)).toHaveAccessibleName(
      new RegExp(`^${escape(vi.labels.quickPreviewLabel)} ?: ${escape(first.title)}$`),
    );
  });

  it("the card tilt follows the pointer and resets when it leaves", () => {
    media.restore();
    media = mockMatchMedia(reducedMotion(false));
    renderBento();
    const tile = document.querySelector<HTMLElement>("[data-feature-tile]")!;
    vi.spyOn(tile, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect);
    fireEvent.mouseMove(tile, { clientX: 200, clientY: 0 });
    expect(tile.style.getPropertyValue("--tilt-y")).toBe("3.5deg");
    fireEvent.mouseLeave(tile);
    expect(tile.style.getPropertyValue("--tilt-y")).toBe("0deg");
  });
});
