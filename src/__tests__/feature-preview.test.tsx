import React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FeatureIcon } from "@/components/FeatureIcon";
import { FeatureVisualPreview } from "@/components/FeatureVisualPreview";
import { FEATURE_SLUGS, getProductConfig } from "@/data";
import { VIETNAMESE_LETTERS } from "./helpers";

afterEach(cleanup);

describe("the feature cards' mock previews (r1-web-islands-8, r3-c2-c3-web-docs-and-mock-labels-1, -3, -8)", () => {
  it("are hidden from assistive tech, so a card's link is named by its title alone", () => {
    for (const slug of FEATURE_SLUGS) {
      const { container } = render(<FeatureVisualPreview slug={slug} locale="en" />);
      expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
      expect(container.firstElementChild).toHaveAttribute("data-visual-preview", slug);
      cleanup();
    }
  });

  it("R5.a (neg): show no Vietnamese on an English page and the app's Vietnamese names on a Vietnamese one", () => {
    for (const slug of FEATURE_SLUGS) {
      const { container } = render(<FeatureVisualPreview slug={slug} locale="en" compact />);
      expect(container.textContent ?? "", slug).not.toMatch(VIETNAMESE_LETTERS);
      cleanup();
    }
    const { container } = render(<FeatureVisualPreview slug="retina-zone-wells" />);
    expect(container.textContent).toContain("Thanh trực tiếp");
    expect(container.textContent).toContain("Kho cất");
  });

  it("claim nothing the app does not do: no 8 pt reset, no event tag, no wing jargon, no counts nobody measured", () => {
    const text = FEATURE_SLUGS.map((slug) => {
      const { container } = render(<FeatureVisualPreview slug={slug} locale="en" />);
      const out = container.textContent ?? "";
      cleanup();
      return out;
    }).join("\n");
    expect(text).not.toMatch(/8 ?pt Reset|0x4E4F4F4B|SWB Wing|1200\/700|16 UUIDs|50 Profiles|16 Triggers|\(200\)|HMAC|120 ?Hz/);
    expect(text).toContain("Restore Apple's");
    expect(text).toContain("48 pt clearance (optional)");
  });

  it("the English Quick Search mock's query matches its first result", () => {
    const { container } = render(<FeatureVisualPreview slug="quick-search" locale="en" />);
    expect(container.textContent).toContain("wi-fi");
    expect(container.textContent).toContain("Wi-Fi & VPN");
  });

  it("every feature's icon renders, with a fallback for an unknown name", () => {
    for (const feature of getProductConfig("en").features) {
      const { container } = render(<FeatureIcon name={feature.iconName} size="sm" />);
      expect(container.querySelector("svg")).not.toBeNull();
      cleanup();
    }
    const { container } = render(<FeatureIcon name="NoSuchIcon" size="lg" />);
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
