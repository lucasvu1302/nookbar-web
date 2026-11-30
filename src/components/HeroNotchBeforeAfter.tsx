import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check, Pause, Play, Sparkles, TriangleAlert, Wifi } from "lucide-react";
import { NookBarStatusGlyph } from "./NookBarBrandMark";
import type { Locale } from "../data/schema";
import { computeCardTilt, isReducedMotionPreferred } from "../lib/motion3d";
import { useReducedMotion } from "../lib/useReducedMotion";

export interface HeroNotchBeforeAfterProps {
  readonly locale: Locale;
  /** The page language's label for the button that stops the automatic before/after loop. */
  readonly pauseLabel: string;
  /** The page language's label for the button that starts it again. */
  readonly playLabel: string;
}

const CROWDED_ICONS: readonly {
  readonly id: string;
  readonly label: string;
  readonly mobileVisible?: boolean;
}[] = [
  { id: "slack", label: "Slack", mobileVisible: true },
  { id: "figma", label: "Figma" },
  { id: "docker", label: "Docker", mobileVisible: true },
  { id: "tailscale", label: "VPN" },
  { id: "1p", label: "1P", mobileVisible: true },
  { id: "raycast", label: "Ray" },
  { id: "zoom", label: "Zoom" },
  { id: "stats", label: "CPU" },
];

/** The same eight items, tucked: six named and the two left. */
const SHELF_PREVIEW_CHIPS = [
  "Slack",
  "Figma",
  "Docker",
  "Tailscale",
  "1Password",
  "Raycast",
  "+2",
] as const;

const LOOP_MS = 3200;

/**
 * The home hero's before/after bar. It flips by itself every 3.2 s only while nobody uses it: the loop has a pause
 * button, stops for good once the visitor points at, focuses or operates the showcase, waits while it is off screen,
 * and never runs for a visitor who asked for reduced motion. Every control stays mounted in both states, so focus is
 * never dropped when the state flips (R4, r1-web-islands-4).
 */
export const HeroNotchBeforeAfter: React.FC<HeroNotchBeforeAfterProps> = ({
  locale,
  pauseLabel,
  playLabel,
}) => {
  const isVi = locale === "vi";
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tiltShellRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState<number>(100);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [inView, setInView] = useState<boolean>(true);
  const reducedMotion = useReducedMotion();

  const isAfter = progress >= 50;
  const t = progress / 100;
  const looping = autoPlay && inView && !reducedMotion;

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry) setInView(entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!looping) return undefined;
    const id = window.setInterval(() => {
      setProgress((prev) => (prev >= 50 ? 0 : 100));
    }, LOOP_MS);
    return () => window.clearInterval(id);
  }, [looping]);

  // The tilt writes the shell's style and data attributes directly: no React render per pointer event (r1-web-islands-9).
  const handleHeroMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const shell = tiltShellRef.current;
    if (!shell) return;
    if (isReducedMotionPreferred()) {
      shell.dataset.tiltX = "0";
      shell.dataset.tiltY = "0";
      return;
    }
    const angles = computeCardTilt(
      event.clientX,
      event.clientY,
      shell.getBoundingClientRect(),
      4,
    );
    shell.dataset.tiltX = String(angles.tiltXDeg);
    shell.dataset.tiltY = String(angles.tiltYDeg);
    gsap.to(shell, {
      rotateX: angles.tiltXDeg,
      rotateY: angles.tiltYDeg,
      transformPerspective: 1500,
      duration: 0.32,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleHeroMouseLeave = () => {
    const shell = tiltShellRef.current;
    if (!shell) return;
    shell.dataset.tiltX = "0";
    shell.dataset.tiltY = "0";
    if (!isReducedMotionPreferred()) {
      gsap.to(shell, {
        rotateX: 0,
        rotateY: 0,
        transformPerspective: 1500,
        duration: 0.48,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  };

  const stopLoop = () => setAutoPlay(false);

  const chooseBefore = () => {
    stopLoop();
    setProgress(0);
  };

  const chooseAfter = () => {
    stopLoop();
    setProgress(100);
  };

  const toggleState = () => {
    stopLoop();
    setProgress((prev) => (prev >= 50 ? 0 : 100));
  };

  return (
    <div
      ref={rootRef}
      data-testid="hero-notch-showcase"
      data-morph-state={isAfter ? "after" : "before"}
      data-looping={String(looping)}
      onFocus={stopLoop}
      onPointerEnter={stopLoop}
      className="swb-3d-perspective-stage mx-auto max-w-5xl text-left"
    >
      <div
        ref={tiltShellRef}
        data-testid="hero-3d-tilt-shell"
        data-tilt-x="0"
        data-tilt-y="0"
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className="swb-notch-shell overflow-hidden rounded-[28px] p-1.5 sm:p-2">
        {/* Space Black MacBook Pro screen */}
        <div className="swb-tahoe-dark-wallpaper relative flex min-h-[188px] flex-col justify-between overflow-hidden rounded-t-[20px] border border-white/12 sm:min-h-[208px]">
          {/* Ambient glow */}
          <div
            aria-hidden="true"
            style={{ opacity: 0.35 + t * 0.55 }}
            className="pointer-events-none absolute inset-x-12 -top-10 h-32 rounded-full bg-[#0071E3]/40 blur-3xl transition-opacity duration-300"
          />

          {/* Simulated menu bar with the notch */}
          <div className="relative flex min-h-[42px] items-center justify-between gap-2 px-2.5 pt-1 text-xs text-white sm:px-4">
            <div className="flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-[#0E111A]/90 px-3 py-1 font-semibold shadow-lg backdrop-blur-md sm:gap-3">
              <span aria-hidden="true" className="text-[13px]">●</span>
              <span className="font-bold">NookBar</span>
              <span className="hidden text-white/65 md:inline">
                {isVi ? "Tệp" : "File"}
              </span>
              <span className="hidden text-white/65 md:inline">
                {isVi ? "Xem" : "View"}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 z-20 flex -translate-x-1/2 items-start"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 19 19"
                fill="none"
                className="-mr-px"
              >
                <path d="M0 0H19V19C19 8.5 10.5 0 0 0Z" fill="#000000" />
              </svg>
              <div className="flex h-7 w-28 items-center justify-center gap-2 rounded-b-2xl bg-black px-3 shadow-[0_8px_24px_rgba(0,0,0,0.85)] sm:w-36">
                <span className="h-2.5 w-2.5 rounded-full border border-white/20 bg-[#0f2557] shadow-inner" />
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                    isAfter ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
              </div>
              <svg
                width="14"
                height="14"
                viewBox="0 0 19 19"
                fill="none"
                className="-ml-px"
              >
                <path d="M19 0H0V19C0 8.5 8.5 0 19 0Z" fill="#000000" />
              </svg>
            </div>

            {/* Right cluster: the crowded icons fold behind NookBar's icon */}
            <div className="relative z-10 flex min-w-0 items-center justify-end gap-1.5">
              <div
                aria-hidden={isAfter}
                style={{
                  opacity: Math.max(0, 1 - t * 1.15),
                  maxWidth: `${Math.round((1 - t) * 380)}px`,
                  transform: `translateX(${Math.round(t * 18)}px) scale(${(1 - t * 0.18).toFixed(3)})`,
                }}
                className="flex items-center gap-1 overflow-hidden transition-all duration-300 ease-out"
              >
                {CROWDED_ICONS.map((icon, idx) => (
                  <span
                    key={icon.id}
                    className={`${
                      icon.mobileVisible ? "inline-flex" : "hidden sm:inline-flex"
                    } shrink-0 items-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap ${
                      idx < 2
                        ? "border-amber-400/55 bg-amber-500/20 text-amber-200"
                        : "border-white/14 bg-white/10 text-zinc-200"
                    }`}
                  >
                    {icon.label}
                  </span>
                ))}
              </div>

              <div
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 shadow-lg backdrop-blur-md transition-all duration-300 sm:gap-2 sm:px-3 ${
                  isAfter
                    ? "border-[#7CC0FF]/45 bg-[#0E1320]/95"
                    : "border-white/15 bg-black/45"
                }`}
              >
                <button
                  type="button"
                  data-testid="hero-notch-toggle-icon"
                  aria-label={
                    isVi
                      ? "Biểu tượng NookBar: thu gọn hoặc mở lại các mục"
                      : "NookBar icon: fold or show the items"
                  }
                  onClick={toggleState}
                  className={`inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 font-mono text-[10px] font-bold transition ${
                    isAfter
                      ? "bg-[#0071E3] text-white shadow-[0_0_16px_rgba(0,113,227,0.65)]"
                      : "bg-white/15 text-zinc-200 hover:bg-white/25"
                  }`}
                >
                  <NookBarStatusGlyph
                    style="nookbar"
                    expanded={!isAfter}
                    size={12}
                  />
                </button>
                <Wifi
                  aria-hidden="true"
                  size={12}
                  className="hidden text-white/90 sm:inline"
                />
                <span className="font-mono text-[11px] font-semibold whitespace-nowrap">
                  09:41
                </span>
              </div>
            </div>
          </div>

          {/* State message; its button stays in place in both states */}
          <div className="relative z-10 mx-auto my-3 flex w-[94%] max-w-2xl flex-col items-center gap-2.5 px-2 pb-2">
            <div
              className={`flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-xl ${
                isAfter
                  ? "swb-shelf-enter border-[#7CC0FF]/30 bg-[#0B101D]/88 text-white"
                  : "border-amber-400/35 bg-amber-950/55 text-amber-100"
              }`}
            >
              <div className="flex items-center gap-2">
                {isAfter ? (
                  <span
                    aria-hidden="true"
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0071E3] text-white"
                  >
                    <Check size={12} strokeWidth={2.8} />
                  </span>
                ) : (
                  <TriangleAlert
                    aria-hidden="true"
                    size={14}
                    className="shrink-0 text-amber-400"
                  />
                )}
                <span className="font-semibold">
                  {isAfter
                    ? isVi
                      ? "Mục ẩn gấp gọn sau biểu tượng NookBar · tuỳ chọn chừa 48 pt cạnh tai thỏ"
                      : "Hidden items fold behind NookBar's icon · optional 48 pt notch clearance"
                    : isVi
                      ? "Trước khi thu gọn: biểu tượng chen quanh tai thỏ, phần tràn bị dời sang bên trái"
                      : "Before tidying: status icons crowd the notch, and the overflow moves to its left"}
                </span>
              </div>
              {isAfter ? (
                <div aria-hidden="true" className="flex flex-wrap items-center gap-1">
                  {SHELF_PREVIEW_CHIPS.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-md border border-white/12 bg-white/[0.07] px-2 py-0.5 font-mono text-[10px] font-medium text-[#9BD0FF]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              ) : null}
              <button
                type="button"
                data-testid="hero-notch-cleanup"
                onClick={toggleState}
                className={`shrink-0 rounded-full px-3 py-1 font-semibold whitespace-nowrap transition ${
                  isAfter
                    ? "border border-white/15 bg-white/10 text-white hover:bg-white/20"
                    : "bg-[#0071E3] text-white hover:bg-[#005BB5]"
                }`}
              >
                {isAfter
                  ? isVi
                    ? "Xem lại lúc chưa gọn"
                    : "Show the crowded bar"
                  : isVi
                    ? "Thu gọn ngay →"
                    : "Clean up now →"}
              </button>
            </div>
          </div>
        </div>

        {/* Before / after controls and the loop's pause button */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-b-[20px] border-t border-white/10 bg-[#0B0D14] px-3.5 py-2.5 text-xs text-zinc-300 sm:px-4">
          <div className="flex items-center gap-1.5">
            {/* fx-12: with reduced motion nothing loops, so there is nothing to pause or play. */}
            {!reducedMotion && (
              <button
                type="button"
                data-testid="hero-notch-pause"
                onClick={() => setAutoPlay((on) => !on)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-zinc-200 transition hover:bg-white/10 hover:text-white"
              >
                {autoPlay ? (
                  <Pause aria-hidden="true" size={13} />
                ) : (
                  <Play aria-hidden="true" size={13} />
                )}
                <span className="sr-only">{autoPlay ? pauseLabel : playLabel}</span>
              </button>
            )}
            <button
              type="button"
              data-testid="hero-notch-before"
              aria-pressed={!isAfter}
              onClick={chooseBefore}
              className={`inline-flex h-8 items-center justify-center rounded-full border px-3 text-[11.5px] font-semibold whitespace-nowrap transition ${
                !isAfter
                  ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                  : "border-white/12 bg-white/[0.05] text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {isVi ? "Trước" : "Before"}
            </button>
            <button
              type="button"
              data-testid="hero-notch-after"
              aria-pressed={isAfter}
              onClick={chooseAfter}
              className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-full border px-3.5 text-[11.5px] font-semibold whitespace-nowrap transition ${
                isAfter
                  ? "border-transparent bg-[#0071E3] text-white shadow-[0_0_20px_rgba(0,113,227,0.45)]"
                  : "border-white/12 bg-white/[0.05] text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Sparkles aria-hidden="true" size={12} />
              <span>{isVi ? "Sau" : "After"}</span>
            </button>
          </div>

          <div className="flex min-w-[170px] flex-1 items-center gap-2.5 sm:max-w-xs">
            <span
              aria-hidden="true"
              className="hidden font-mono text-[10.5px] whitespace-nowrap text-zinc-400 md:inline"
            >
              {isVi ? "Kéo thử Trước ↔ Sau" : "Scrub Before ↔ After"}
            </span>
            <input
              type="range"
              data-testid="hero-notch-scrubber"
              min={0}
              max={100}
              value={progress}
              aria-label={
                isVi
                  ? "Thanh gạt so sánh trước và sau khi thu gọn thanh menu"
                  : "Scrub before and after menu bar cleanup"
              }
              onChange={(event) => {
                stopLoop();
                setProgress(Number(event.target.value));
              }}
              className="h-1.5 w-full cursor-pointer accent-[#3898FF]"
            />
            <span
              aria-hidden="true"
              className="w-9 text-right font-mono text-[10.5px] font-semibold text-[#7CC0FF]"
            >
              {progress}%
            </span>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};
