import React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  InteractivePlaygroundIsland,
  PLAYGROUND_PRESETS,
  evaluatePlaygroundContrast,
  playgroundVisibleItemIds,
} from "@/components/InteractivePlaygroundIsland";
import { VIETNAMESE_LETTERS } from "./helpers";

afterEach(cleanup);

/** WCAG 2.x contrast, written out here on its own so a wrong formula in the island cannot pass (R8.a). */
function wcagContrast(fill: { r: number; g: number; b: number; a: number }, backdrop: [number, number, number]): number {
  const linear = (channel: number) => {
    const s = channel / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const mix = [fill.r, fill.g, fill.b].map((c, i) => c * fill.a + backdrop[i]! * (1 - fill.a)) as [number, number, number];
  const luminance = ([r, g, b]: [number, number, number]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  const bar = luminance(mix);
  const icon = luminance([248, 250, 252]);
  return Number(((Math.max(bar, icon) + 0.05) / (Math.min(bar, icon) + 0.05)).toFixed(2));
}

const BACKDROPS = { dark: [14, 18, 28], bright: [242, 245, 250] } as const;

describe("the playground's contrast readout (R8.a, r1-web-islands-11)", () => {
  it("R8.a: every look's readout is the WCAG ratio of the fill it draws over the backdrop", () => {
    for (const preset of PLAYGROUND_PRESETS) {
      for (const backdrop of ["dark", "bright"] as const) {
        const { ratio, warnsLowContrast } = evaluatePlaygroundContrast(preset.id, backdrop);
        const expected = wcagContrast(preset.fill, [...BACKDROPS[backdrop]]);
        expect(ratio, `${preset.id} on ${backdrop}`).toBe(expected);
        expect(warnsLowContrast).toBe(expected < 3);
      }
    }
  });

  it("the macOS Look changes with the backdrop instead of a fixed 7.2:1", () => {
    expect(evaluatePlaygroundContrast("macOSLook", "bright").ratio).toBe(4.19);
    expect(evaluatePlaygroundContrast("macOSLook", "dark").ratio).toBeGreaterThan(15);
    expect(evaluatePlaygroundContrast("frostedPills", "bright").warnsLowContrast).toBe(true);
    expect(evaluatePlaygroundContrast("frostedPills", "bright", true).warnsLowContrast).toBe(false);
    expect(evaluatePlaygroundContrast("nope" as never, "dark").ratio).toBe(
      evaluatePlaygroundContrast("macOSLook", "dark").ratio,
    );
  });
});

describe("profiles follow the zone model (r1-web-islands-12)", () => {
  const ids = (profile: Parameters<typeof playgroundVisibleItemIds>[0]["profile"], zoneState: Parameters<typeof playgroundVisibleItemIds>[0]["zoneState"], displayWidth: 1512 | 2560 = 1512) =>
    playgroundVisibleItemIds({ profile, zoneState, displayWidth });

  it("Everyday shows what the zones show; a wide display keeps Hidden while collapsed", () => {
    expect(ids("Everyday", "hidden")).toEqual(["wifi", "battery", "docker", "vpn", "1password"]);
    expect(ids("Everyday", "collapsed")).toEqual(["wifi", "battery"]);
    expect(ids("Everyday", "collapsed", 2560)).toEqual(["wifi", "battery", "docker", "vpn", "1password"]);
    expect(ids("Everyday", "always-hidden")).toContain("timemachine");
  });

  it("(neg) Focus Mode narrows the bar and never shows an Always Hidden item", () => {
    expect(ids("Focus Mode", "hidden")).toEqual(["wifi", "battery"]);
    expect(ids("Focus Mode", "always-hidden")).toEqual(["wifi", "battery"]);
    expect(ids("Focus Mode", "hidden").length).toBeLessThan(ids("Everyday", "hidden").length);
  });

  it("Coding keeps its items on the bar; Clean Setup leaves everything in Always Hidden", () => {
    expect(ids("Coding", "collapsed")).toEqual(["wifi", "battery", "docker", "vpn"]);
    expect(ids("Clean Setup", "hidden")).toEqual([]);
    expect(ids("Clean Setup", "always-hidden")).toHaveLength(6);
  });
});

describe("the playground island", () => {
  it("r1-web-islands-7: Escape closes Quick Search and returns focus to its button; ⌘⇧Space reopens it", () => {
    render(<InteractivePlaygroundIsland locale="en" />);
    const toggle = screen.getByTestId("pg-quick-search-toggle");
    const search = screen.getByRole("combobox", { name: "Search menu bar items" });
    act(() => search.focus());
    fireEvent.keyDown(search, { key: "Escape" });
    expect(screen.queryByTestId("pg-quick-search-panel")).toBeNull();
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.keyDown(toggle, { key: " ", code: "Space", metaKey: true, shiftKey: true });
    expect(screen.getByRole("combobox", { name: "Search menu bar items" })).toHaveFocus();
    fireEvent.keyDown(toggle, { key: " ", code: "Space", metaKey: true });
    expect(screen.getByTestId("pg-quick-search-panel")).toBeInTheDocument();
    fireEvent.keyDown(toggle, { key: " ", code: "Space", metaKey: true, shiftKey: true });
    expect(screen.queryByTestId("pg-quick-search-panel")).toBeNull();

    fireEvent.click(screen.getByTestId("pg-quick-search-reopen"));
    fireEvent.click(screen.getByTestId("pg-quick-search-esc"));
    expect(toggle).toHaveFocus();
    fireEvent.click(toggle);
    fireEvent.click(toggle);
    expect(screen.queryByTestId("pg-quick-search-panel")).toBeNull();
  });

  it("r1-web-islands-14: actions are announced, the search has a name, and nothing is English on the vi page", () => {
    render(<InteractivePlaygroundIsland locale="vi" />);
    const status = screen.getByTestId("pg-feedback-status");
    const search = screen.getByRole("combobox", { name: "Tìm mục trên thanh menu" });
    fireEvent.change(search, { target: { value: "khong co gi" } });
    expect(screen.getByTestId("pg-search-empty")).toHaveTextContent("Không có mục nào khớp");
    expect(screen.getByTestId("pg-search-inspector")).toHaveTextContent("Chưa chọn mục nào");
    fireEvent.keyDown(search, { key: "ArrowDown" });

    fireEvent.change(search, { target: { value: "dieu huong" } });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "ArrowUp" });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(status).toHaveTextContent("Mở menu → Điều hướng Wi-Fi & Mạng nội bộ");
    fireEvent.keyDown(search, { key: "Enter", altKey: true });
    expect(status.textContent).toMatch(/^Chuột phải →/);
    fireEvent.keyDown(search, { key: "Tab" });

    fireEvent.click(screen.getByTestId("pg-status-icon-button"));
    expect(status).toHaveTextContent("Đã thu gọn");
    fireEvent.click(screen.getByTestId("pg-status-icon-button"));
    expect(status).toHaveTextContent("Đã mở vùng Ẩn");
  });

  it("fx-10: the search is a combobox over a listbox: the selected option and the result count reach assistive tech", () => {
    render(<InteractivePlaygroundIsland locale="en" />);
    const search = screen.getByRole("combobox", { name: "Search menu bar items" });
    const list = screen.getByRole("listbox", { name: "Search results" });
    expect(search).toHaveAttribute("aria-controls", list.id);
    const count = screen.getByTestId("pg-search-count");
    expect(count).toHaveAttribute("role", "status");
    expect(count).toHaveTextContent("");

    fireEvent.change(search, { target: { value: "wi" } });
    expect(count).toHaveTextContent(/^\d+ results$/);
    const options = () => within(screen.getByRole("listbox")).getAllByRole("option");
    const selected = () => options().filter((option) => option.getAttribute("aria-selected") === "true");
    expect(selected()).toHaveLength(1);
    expect(search).toHaveAttribute("aria-activedescendant", selected()[0]!.id);

    fireEvent.change(search, { target: { value: "" } });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    expect(selected()).toHaveLength(1);
    expect(search).toHaveAttribute("aria-activedescendant", selected()[0]!.id);
    expect(selected()[0]!.id).toBe("pg-search-option-battery");

    fireEvent.change(search, { target: { value: "zzzz" } });
    expect(count).toHaveTextContent("No matching items");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(search).not.toHaveAttribute("aria-activedescendant");
    expect(search).toHaveAttribute("aria-expanded", "false");
  });

  it("the shelf, looks, icon styles, displays and backdrops drive the simulated bar", () => {
    render(<InteractivePlaygroundIsland locale="en" />);
    const bar = screen.getByTestId("pg-simulated-menubar");
    fireEvent.click(screen.getByTestId("pg-zone-secondary-bar"));
    const shelf = screen.getByTestId("pg-secondary-bar-panel");
    fireEvent.click(within(shelf).getByTestId("pg-shelf-filter-dev"));
    expect(within(shelf).queryByTestId("pg-shelf-item-1password")).toBeNull();
    fireEvent.click(within(shelf).getByTestId("pg-shelf-always-hidden"));
    fireEvent.click(within(shelf).getByTestId("pg-shelf-filter-all"));
    expect(within(shelf).getByTestId("pg-shelf-item-timemachine")).toBeInTheDocument();
    fireEvent.click(within(shelf).getByTestId("pg-shelf-item-docker"));
    expect(screen.getByTestId("pg-feedback-status")).toHaveTextContent("Open Menu → Docker Desktop Engine");

    fireEvent.click(screen.getByTestId("pg-preset-obsidianSplit"));
    expect(bar).toHaveAttribute("data-layout-mode", "splitBar");
    fireEvent.click(screen.getByTestId("pg-preset-notchStealth"));
    expect(bar).toHaveAttribute("data-notch-blackout", "true");
    fireEvent.click(screen.getByTestId("pg-notch-blackout"));
    expect(bar).toHaveAttribute("data-notch-blackout", "false");
    fireEvent.click(screen.getByTestId("pg-icon-style-bolt"));
    fireEvent.click(screen.getByTestId("pg-display-2560"));
    expect(screen.getByTestId("pg-notch-blackout")).toBeDisabled();
    expect(bar).toHaveTextContent("Hidden shown while it fits");
    fireEvent.click(screen.getByTestId("pg-display-1512"));
    fireEvent.click(screen.getByTestId("pg-backdrop-bright"));
    fireEvent.click(screen.getByTestId("pg-preset-frostedPills"));
    expect(screen.getByTestId("pg-contrast-warning")).toHaveTextContent("white icons are hard to read");
    fireEvent.click(screen.getByTestId("pg-backdrop-dark"));
    fireEvent.click(screen.getByTestId("pg-profile-Focus Mode"));
    expect(bar).toHaveAttribute("data-profile", "Focus Mode");
    fireEvent.click(screen.getByTestId("pg-zone-always-hidden"));
    expect(bar).not.toHaveTextContent("TM");
  });

  it("the inspector's buttons open the item's menu or right-click it; every control group answers", () => {
    render(<InteractivePlaygroundIsland locale="vi" />);
    const status = screen.getByTestId("pg-feedback-status");
    fireEvent.click(screen.getByTestId("pg-search-row-docker"));
    fireEvent.click(screen.getByTestId("pg-inspector-open"));
    expect(status).toHaveTextContent("Mở menu → Docker Desktop Engine");
    fireEvent.click(screen.getByTestId("pg-inspector-right-click"));
    expect(status).toHaveTextContent("Chuột phải → Docker Desktop Engine");
    expect(screen.getByTestId("pg-search-inspector")).toHaveTextContent("Ẩn");

    for (const id of ["pg-zone-collapsed", "pg-zone-hidden", "pg-profile-Coding", "pg-profile-Clean Setup", "pg-profile-Everyday", "pg-icon-style-sparkles", "pg-icon-style-chevron", "pg-icon-style-nookbar"]) {
      fireEvent.click(screen.getByTestId(id));
      expect(screen.getByTestId(id)).toHaveAttribute("aria-pressed", "true");
    }
    fireEvent.click(screen.getByTestId("pg-backdrop-bright"));
    fireEvent.click(screen.getByTestId("pg-preset-frostedPills"));
    expect(screen.getByTestId("pg-contrast-warning")).toHaveTextContent("biểu tượng trắng khó đọc");
    expect(screen.getByTestId("pg-preset-macOSLook")).toHaveTextContent("Giao diện macOS");
  });

  it("r3-c2-c3-web-docs-and-mock-labels-3: Restore Apple's Spacing returns to macOS's own spacing, not 8 pt", () => {
    render(<InteractivePlaygroundIsland locale="en" />);
    const readout = screen.getByTestId("pg-spacing-readout");
    expect(readout).toHaveTextContent("Spacing: macOS default");
    fireEvent.change(screen.getByRole("slider", { name: "Item Spacing" }), { target: { value: "4" } });
    expect(readout).toHaveTextContent("Spacing: 4 pt");
    expect(screen.getByTestId("pg-simulated-menubar")).toHaveAttribute("data-spacing-pt", "4");
    fireEvent.click(screen.getByRole("button", { name: "Restore Apple's Spacing" }));
    expect(readout).toHaveTextContent("Spacing: macOS default");
  });

  it("R5.a (neg): the English playground shows no Vietnamese and no unmeasured figures", () => {
    render(<InteractivePlaygroundIsland locale="en" />);
    const text = screen.getByTestId("interactive-playground").textContent ?? "";
    expect(text).not.toMatch(VIETNAMESE_LETTERS);
    expect(text).not.toMatch(/120 ?Hz|1200\/700|12 ms|STYLE-0\d/);
  });
});
