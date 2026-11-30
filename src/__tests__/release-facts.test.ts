import { describe, expect, it } from "vitest";
import { NOOKBAR_RELEASE, RELEASE_CHIPS, type ReleaseFacts } from "@/data/facts";
import { assertReleaseFacts } from "@/data/validate";

describe("NookBar's release in the truth list (R1 of SPEC-NOOKBAR-2026-11-30-001)", () => {
  it("R1.a: links the latest release of the app's repository and names each chip's disk image as the app packs it", () => {
    expect(() => assertReleaseFacts(NOOKBAR_RELEASE)).not.toThrow();
    expect(NOOKBAR_RELEASE.repository).toBe("lucasvu1302/nookbar");
    expect(NOOKBAR_RELEASE.url).toBe("https://github.com/lucasvu1302/nookbar/releases/latest");
    expect(RELEASE_CHIPS.map((chip) => NOOKBAR_RELEASE.diskImages[chip])).toEqual([
      "NookBar_<version>_arm64.dmg",
      "NookBar_<version>_x86_64.dmg",
      "NookBar_<version>_universal.dmg",
    ]);
    expect(NOOKBAR_RELEASE.quarantineCommand).toBe("xattr -dr com.apple.quarantine /Applications/NookBar.app");
  });

  it("R1.b (neg): another repository or page, a zip instead of a disk image, or a fact without its source is refused", () => {
    const broken = (patch: Partial<ReleaseFacts>) => () => assertReleaseFacts({ ...NOOKBAR_RELEASE, ...patch });
    // The repository's former name only redirects (SPEC-FURL-2026-11-30-001, 2026-11-30).
    expect(broken({ url: "https://github.com/Lucasvu-Labs/nookbar/releases/latest" })).toThrow(/url/);
    expect(broken({ url: "http://github.com/lucasvu1302/nookbar/releases/latest" })).toThrow(/url/);
    expect(broken({ url: "https://github.com/lucasvu1302/nookbar/releases" })).toThrow(/url/);
    expect(broken({ repository: "nookbar" })).toThrow(/repository "nookbar" is not owner\/name/);
    expect(broken({ diskImages: { ...NOOKBAR_RELEASE.diskImages, arm64: "NookBar_<version>_arm64.zip" } })).toThrow(
      /arm64/,
    );
    expect(broken({ quarantineCommand: " " })).toThrow(/quarantineCommand/);
    expect(broken({ sources: { ...NOOKBAR_RELEASE.sources, signing: "" } })).toThrow(/signing/);
  });
});
