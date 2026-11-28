import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const src = path.resolve(__dirname, "..");
const css = fs.readFileSync(path.join(src, "styles/global.css"), "utf8");
const theme = fs.readFileSync(path.resolve(src, "../node_modules/tailwindcss/theme.css"), "utf8");

/** The value of a CSS custom property declared in global.css's light theme. */
function token(name: string): string {
  const match = new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css);
  if (!match) throw new Error(`no ${name} in global.css`);
  return match[1]!;
}

type Rgb = readonly [number, number, number];
const rgb = (hex: string): Rgb => {
  const full = hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join("")}` : hex;
  return [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16)) as unknown as Rgb;
};
/** `top` at `alpha` over `below`, as the browser composites it. */
const mix = (top: Rgb, alpha: number, below: Rgb): Rgb =>
  top.map((c, i) => c * alpha + below[i]! * (1 - alpha)) as unknown as Rgb;

/** Tailwind 4 writes its palette in OKLCH; this is the CSS Color 4 conversion to sRGB, clipped to the gamut. */
function oklch(lightness: number, chroma: number, hue: number): Rgb {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return linear.map((c) => {
    const v = Math.min(1, Math.max(0, c));
    return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
  }) as unknown as Rgb;
}

/** A Tailwind palette colour such as "zinc-300", read from the installed theme. */
function palette(name: string): Rgb {
  const value = new RegExp(`--color-${name}:\\s*([^;]+);`).exec(theme)?.[1]?.trim();
  if (!value) throw new Error(`no --color-${name} in tailwindcss/theme.css`);
  if (value.startsWith("#")) return rgb(value);
  const parts = /oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)/.exec(value);
  if (!parts) throw new Error(`unreadable --color-${name}: ${value}`);
  return oklch(Number(parts[1]) / 100, Number(parts[2]), Number(parts[3]));
}

function contrast(fg: Rgb, bg: Rgb): number {
  const lum = ([r, g, b]: Rgb) => {
    const lin = (c: number) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  };
  const [l1, l2] = [lum(fg), lum(bg)];
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const WHITE = rgb("#ffffff");
const BLACK = rgb("#000000");
const BUTTON = rgb("#0071e3");
const over = (top: Rgb, alphas: readonly number[], bases: readonly Rgb[]): Rgb[] =>
  bases.flatMap((base) => alphas.map((alpha) => mix(top, alpha, base)));

// The light canvas, cards and the accent-tinted cards.
const LIGHT: Rgb[] = [WHITE, rgb("#f5f5f7"), rgb("#f2f2f7")];
const ACCENT_TINT = over(BUTTON, [0.08], [rgb("#f5f5f7")]);
const SELECTION = over(BUTTON, [0.18], LIGHT);
// The dark mock surfaces: the menu bars, panels and stages, plain or under a light white or black wash.
const DARK_BASES: Rgb[] = [
  ...[
    "#000000", "#09090b", "#0a1020", "#0b0d14", "#0b0e17", "#0b101d", "#0b1222", "#0c1324",
    "#111114", "#14151c", "#16171f", "#18181b", "#1d1d1f",
  ].map(rgb),
  palette("zinc-900"),
  palette("zinc-950"),
];
const DARK_PANELS: Rgb[] = [
  ...DARK_BASES,
  ...over(WHITE, [0.03, 0.05, 0.06, 0.07, 0.08, 0.1], DARK_BASES),
  ...over(BLACK, [0.25, 0.35, 0.45], DARK_BASES),
];
// Chips on the dark surfaces: a stronger white wash, or the button blue at a quarter.
const ACCENT_WASH = over(BUTTON, [0.2, 0.25, 0.28], DARK_BASES);
const DARK_CHIPS: Rgb[] = [...over(WHITE, [0.12, 0.15, 0.16, 0.18, 0.2, 0.25], DARK_BASES), ...ACCENT_WASH];
// The button blue and its hover, as solid fills.
const BUTTONS: Rgb[] = [BUTTON, rgb("#005bb5")];
// The playground's bright wallpaper under its dark glass strip and its dark reopen button (fx-13).
const BRIGHT = [rgb("#e6effb"), rgb("#d7e4f5")];
const BRIGHT_STRIP = over(palette("zinc-950"), [0.65], BRIGHT);
const BRIGHT_BUTTON = over(palette("zinc-900"), [0.8], BRIGHT);
const AMBER_CHIPS = [...over(palette("amber-500"), [0.2], DARK_BASES), ...over(palette("amber-400"), [0.15], DARK_BASES)];
const AMBER_DARK = over(palette("amber-950"), [0.55, 0.6], DARK_BASES);

interface Entry {
  readonly on: readonly Rgb[];
  /** 4.5:1 for text; 3:1 for an icon that carries no text. */
  readonly min?: number;
}

/**
 * Every text colour class used in the templates and islands, palette and alpha classes and state variants included,
 * with the surfaces it is drawn on (R6.a, fx-34). A class that is not here fails the test until its surfaces are
 * added and pass. Responsive prefixes (sm:, md:) change no colour and are read as the bare class.
 */
const CATALOG: Readonly<Record<string, Entry>> = {
  "text-[#1d1d1f]": { on: [...LIGHT, ...ACCENT_TINT] },
  "hover:text-[#1d1d1f]": { on: LIGHT },
  "text-[#1d1d1f]/90": { on: LIGHT },
  "text-[#515154]": { on: [...LIGHT, ...ACCENT_TINT] },
  "text-(--swb-text-primary)": { on: LIGHT },
  "focus:text-(--swb-text-primary)": { on: LIGHT },
  "text-(--swb-text-muted)": { on: LIGHT },
  "placeholder:text-(--swb-text-muted)": { on: LIGHT },
  "text-(--swb-text-accent)": { on: [...LIGHT, ...ACCENT_TINT] },
  "hover:text-(--swb-text-accent)": { on: [...LIGHT, ...ACCENT_TINT] },
  "selection:text-(--swb-text-primary)": { on: SELECTION },
  "text-[#090B10]": { on: [WHITE] },
  "text-white": { on: [...DARK_PANELS, ...DARK_CHIPS, ...BUTTONS, ...BRIGHT_BUTTON] },
  "hover:text-white": { on: [...DARK_CHIPS, ...BUTTONS] },
  "group-open:text-white": { on: BUTTONS },
  "text-white/90": { on: DARK_PANELS },
  "text-white/85": { on: DARK_PANELS },
  "text-white/65": { on: DARK_PANELS },
  "text-white/60": { on: DARK_PANELS },
  "text-zinc-100": { on: DARK_PANELS },
  "text-zinc-200": { on: [...DARK_PANELS, ...over(WHITE, [0.15], DARK_BASES), ...BRIGHT_STRIP] },
  "text-zinc-300": { on: DARK_PANELS },
  "text-zinc-400": { on: DARK_PANELS },
  "placeholder:text-zinc-400": { on: DARK_PANELS },
  "text-[#7CC0FF]": { on: DARK_PANELS },
  "text-[#9BD0FF]": { on: [...DARK_PANELS, ...ACCENT_WASH] },
  "text-[#8BC8FF]": { on: [...DARK_PANELS, ...ACCENT_WASH] },
  "text-[#3898FF]": { on: DARK_BASES.filter((base) => contrast(base, BLACK) < 1.5) },
  "text-amber-100": { on: AMBER_DARK },
  "text-amber-200": { on: AMBER_CHIPS },
  "text-amber-300": { on: DARK_PANELS },
  "text-amber-400": { on: [...AMBER_DARK, ...DARK_BASES], min: 3 },
  "text-amber-950": { on: [palette("amber-50")] },
  "text-amber-700": { on: [palette("amber-50")], min: 3 },
  "text-blue-100": { on: DARK_PANELS },
  "text-emerald-300": { on: DARK_PANELS },
  "text-rose-300": { on: [...DARK_PANELS, ...over(WHITE, [0.1], DARK_BASES)] },
};

const PALETTE_NAMES =
  "zinc|slate|gray|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
/** Any text colour utility: a hex, a token, white or black, a palette step, with an alpha and state variants. */
const TEXT_CLASS = new RegExp(
  String.raw`(?<![\w-])((?:[a-z0-9-]+:)*)text-(\[#[0-9A-Fa-f]{3,8}\]|\(--[a-z-]+\)|white|black|(?:${PALETTE_NAMES})-\d{2,3})(\/\[?[\d.]+\]?)?(?![\w-])`,
  "g",
);
const RESPONSIVE = /^(?:(?:sm|md|lg|xl|2xl|max-sm|max-md|max-lg):)+/;

/** The colour and opacity of a text class, its variant aside. */
function colorOf(cls: string): { readonly color: Rgb; readonly alpha: number } {
  const match = /text-(\[#[0-9A-Fa-f]{3,8}\]|\(--[a-z-]+\)|white|black|[a-z]+-\d{2,3})(?:\/\[?([\d.]+)\]?)?$/.exec(cls);
  if (!match) throw new Error(`unreadable ${cls}`);
  const [, name, opacity] = match;
  const alpha = opacity === undefined ? 1 : Number(opacity) > 1 ? Number(opacity) / 100 : Number(opacity);
  if (name!.startsWith("[#")) return { color: rgb(name!.slice(1, -1)), alpha };
  if (name!.startsWith("(--")) return { color: rgb(token(name!.slice(1, -1))), alpha };
  if (name === "white") return { color: WHITE, alpha };
  if (name === "black") return { color: BLACK, alpha };
  return { color: palette(name!), alpha };
}

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : sourceFiles(full);
    return /\.(astro|tsx)$/.test(entry.name) ? [full] : [];
  });
}

/** The catalog's verdict on one file's text: classes it does not know, and pairs under their threshold. */
function problemsIn(text: string): string[] {
  const problems: string[] = [];
  const classes = new Set([...text.matchAll(TEXT_CLASS)].map((m) => m[0].replace(RESPONSIVE, "")));
  for (const cls of classes) {
    const entry = CATALOG[cls];
    if (!entry) {
      problems.push(`${cls} is not in the contrast catalog`);
      continue;
    }
    const { color, alpha } = colorOf(cls);
    for (const bg of entry.on) {
      const ratio = contrast(mix(color, alpha, bg), bg);
      if (ratio < (entry.min ?? 4.5)) {
        problems.push(`${cls} on rgb(${bg.map(Math.round).join(",")}) is ${ratio.toFixed(2)}:1`);
      }
    }
  }
  return problems;
}

/**
 * A class list that paints its own solid background is checked pair by pair (fx-34): its text on its background, and
 * its hover text (or its text) on its hover background. The radar ping's dot holds no text: its text colour only
 * colours the ring it sends out.
 */
function ownPairsIn(text: string): string[] {
  const problems: string[] = [];
  for (const literal of text.matchAll(/["'`]([^"'`]*\bbg-\[#[^"'`]*)["'`]/g)) {
    const tokens = literal[1]!.split(/\s+/).map((t) => t.replace(RESPONSIVE, ""));
    if (tokens.includes("swb-radar-ping")) continue;
    const find = (pattern: RegExp) => tokens.find((t) => pattern.test(t));
    const text = find(/^text-(?:\[#|\(--|white$|black$|[a-z]+-\d)/);
    const hoverText = find(/^hover:text-(?:\[#|\(--|white$|black$|[a-z]+-\d)/);
    const bg = find(/^bg-\[#[0-9A-Fa-f]{3,8}\]$/);
    const hoverBg = find(/^hover:bg-\[#[0-9A-Fa-f]{3,8}\]$/);
    const check = (cls: string | undefined, background: string | undefined) => {
      if (!cls || !background) return;
      const { color, alpha } = colorOf(cls.replace(/^hover:/, ""));
      const surface = rgb(/#[0-9A-Fa-f]{3,8}/.exec(background)![0]);
      const ratio = contrast(mix(color, alpha, surface), surface);
      if (ratio < (CATALOG[cls]?.min ?? 4.5)) problems.push(`${cls} on ${background} is ${ratio.toFixed(2)}:1`);
    };
    check(text, bg);
    check(hoverText ?? text, hoverBg);
  }
  return problems;
}

describe("text colours meet WCAG AA on their surfaces (R6)", () => {
  it("fx-34: a class list's own text and background, and its hover pair, pass too", () => {
    const problems = sourceFiles(src).flatMap((file) =>
      ownPairsIn(fs.readFileSync(file, "utf8")).map((problem) => `${path.relative(src, file)}: ${problem}`),
    );
    expect(problems).toEqual([]);
    expect(ownPairsIn('className="bg-[#0071E3] text-white hover:bg-[#3898FF]"')).toEqual([
      "text-white on hover:bg-[#3898FF] is 2.96:1",
    ]);
    expect(ownPairsIn('className="swb-radar-ping rounded-full bg-[#3898FF] text-[#3898FF]"')).toEqual([]);
    expect(ownPairsIn('className="rounded-full bg-[#3898FF] text-[#3898FF]"')).toEqual(["text-[#3898FF] on bg-[#3898FF] is 1.00:1"]);
  });

  it("R6.a: every text colour class in the templates and islands passes on each surface it sits on", () => {
    const problems = sourceFiles(src).flatMap((file) =>
      problemsIn(fs.readFileSync(file, "utf8")).map((problem) => `${path.relative(src, file)}: ${problem}`),
    );
    expect(problems).toEqual([]);
  });

  it("R6.a (neg): the old grey, the button blue as text, and unknown palette and alpha classes are caught", () => {
    expect(problemsIn('<p class="text-[#86868b]">')).toEqual(["text-[#86868b] is not in the contrast catalog"]);
    expect(problemsIn('<p class="text-zinc-600 md:text-white/40">')).toEqual([
      "text-zinc-600 is not in the contrast catalog",
      "text-white/40 is not in the contrast catalog",
    ]);
    expect(contrast(rgb("#86868b"), rgb("#f5f5f7"))).toBeLessThan(4.5);
    expect(contrast(rgb("#0071e3"), rgb("#f5f5f7"))).toBeLessThan(4.5);
    expect(contrast(rgb(token("--swb-text-muted")), rgb("#f5f5f7"))).toBeGreaterThanOrEqual(4.5);
  });

  it("fx-34 (neg): an alpha class is composited over its surface, and white on the light-blue hover is caught", () => {
    // #1d1d1f at 60 % on the canvas is about 4.3:1, under 4.5; at full strength it passes.
    expect(contrast(mix(rgb("#1d1d1f"), 0.6, rgb("#f5f5f7")), rgb("#f5f5f7"))).toBeLessThan(4.5);
    expect(contrast(WHITE, rgb("#3898ff"))).toBeLessThan(4.5);
    expect(contrast(WHITE, rgb("#005bb5"))).toBeGreaterThanOrEqual(4.5);
    // The palette is read from Tailwind's own theme: zinc-500 is the OKLCH grey a browser draws.
    expect(palette("zinc-500").map(Math.round)).toEqual([113, 113, 123]);
  });

  it("fx-8: every stop of the hero's accent gradient keeps 3:1 for large text on the light canvas", () => {
    const gradient = /\.swb-text-gradient-cobalt\s*\{[^}]*linear-gradient\(([^)]*)\)/.exec(css)?.[1] ?? "";
    const stops = [...gradient.matchAll(/#[0-9a-fA-F]{6}/g)].map((m) => m[0]);
    expect(stops.length).toBeGreaterThanOrEqual(2);
    for (const stop of stops) {
      for (const canvas of LIGHT) expect(contrast(rgb(stop), canvas), stop).toBeGreaterThanOrEqual(3);
    }
  });

  it("R6: no focus outline is removed outright, and the stylesheet keeps scroll padding for the sticky header", () => {
    // Whether a focused control clears the header is checked only in a real browser, which this suite is not.
    const offenders = sourceFiles(src).filter((file) => /\boutline-none\b/.test(fs.readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
    expect(css).toMatch(/scroll-padding-top:\s*8rem/);
    expect(css).toMatch(/scroll-padding-top:\s*5\.5rem/);
  });
});

/** Endless motion a shorthand check cannot see: a longhand count, or Tailwind's looping and arbitrary animate classes. */
const ENDLESS_IN_CSS = /animation-iteration-count:\s*infinite/g;
const ENDLESS_IN_SOURCE = /\banimate-(?:pulse|spin|bounce|ping|\[[^\]\s"'`]*\])/g;

describe("motion stops on its own (R4, fx-40)", () => {
  /** Every animation shorthand in the stylesheet and in the components' inline styles. */
  const shorthands = [
    ...[...css.matchAll(/(?<![\w-])animation:\s*([^;]+);/g)].map((m) => m[1]!),
    ...sourceFiles(src).flatMap((file) =>
      [...fs.readFileSync(file, "utf8").matchAll(/animation:\s*["'`]([^"'`]+)["'`]/g)].map((m) => m[1]!),
    ),
  ];

  /** Seconds a shorthand runs in all: its duration times its iteration count (1 when none is given). */
  function runsFor(shorthand: string): number {
    const time = /(?<![\w.-])(\d*\.?\d+)(ms|s)\b/.exec(shorthand);
    if (!time) return 0;
    const seconds = Number(time[1]) / (time[2] === "ms" ? 1000 : 1);
    const rest = shorthand.slice(time.index + time[0].length);
    const count = /(?<![\w.-])(\d*\.?\d+)(?![\w.%-])/.exec(rest.replace(/cubic-bezier\([^)]*\)|steps\([^)]*\)/g, " "));
    return seconds * (count ? Number(count[1]) : 1);
  }

  it("no animation repeats forever, and each one runs 5 s at most", () => {
    expect(shorthands.length).toBeGreaterThan(10);
    const offenders = shorthands.filter((s) => /\binfinite\b/.test(s) || runsFor(s) > 5);
    expect(offenders).toEqual([]);
    const classes = sourceFiles(src).flatMap((file) =>
      [...fs.readFileSync(file, "utf8").matchAll(ENDLESS_IN_SOURCE)].map((m) => m[0]),
    );
    expect(classes).toEqual([]);
    expect(css.match(ENDLESS_IN_CSS) ?? []).toEqual([]);
  });

  it("review F3 (neg): a longhand endless count and an arbitrary animate class are caught too", () => {
    expect("a { animation-iteration-count: infinite; }".match(ENDLESS_IN_CSS)).not.toBeNull();
    expect('<i class="animate-[spin_1s_linear_infinite]">'.match(ENDLESS_IN_SOURCE)).not.toBeNull();
    expect('<i class="animate-ping">'.match(ENDLESS_IN_SOURCE)).not.toBeNull();
    expect("a { animation-iteration-count: 1 !important; }".match(ENDLESS_IN_CSS)).toBeNull();
  });

  it("(neg) an endless or a long loop is caught", () => {
    expect(runsFor("swbX 1.1s steps(2, start) infinite")).toBe(1.1);
    expect(/\binfinite\b/.test("swbX 1.1s steps(2, start) infinite")).toBe(true);
    expect(runsFor("swbAurora 14s ease-in-out 0.5")).toBe(7);
    expect(runsFor("swbHeroEnter 620ms cubic-bezier(0.16, 1, 0.3, 1) backwards")).toBeCloseTo(0.62);
  });
});
