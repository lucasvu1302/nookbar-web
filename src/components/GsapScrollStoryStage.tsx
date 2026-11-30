import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Check,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Wifi,
} from "lucide-react";
import type { Locale } from "../data/schema";
import { NookBarStatusGlyph } from "./NookBarBrandMark";

export type StoryBeatIndex = 0 | 1 | 2 | 3;

export interface StoryBeatState {
  readonly activeBeat: StoryBeatIndex;
  readonly clampedProgress: number;
  readonly lidRotateX: number;
  readonly lidScale: number;
  readonly clutterOpacity: number;
  readonly capsuleScale: number;
  readonly shelfLiftPx: number;
  readonly shelfOpacity: number;
  readonly searchLiftPx: number;
  readonly searchOpacity: number;
}

export interface GsapScrollStoryStageProps {
  readonly locale: Locale;
}

/** Space the sticky header takes above the pinned stage. */
export const STORY_PIN_OFFSET_PX = 84;
/** The shortest viewport the stage pins in; a shorter one scrolls it as a normal section (R11). */
export const STORY_PIN_MIN_HEIGHT_PX = 700;

/**
 * Whether the stage pins: on a wide, tall enough screen, for a visitor who did not ask for reduced motion, and only
 * when the whole stage fits under the header, so its scrubber never sits below the fold for the whole pin (R11).
 */
export function canPinStory(opts: {
  readonly wide: boolean;
  readonly reducedMotion: boolean;
  readonly viewportHeight: number;
  readonly stageHeight: number;
}): boolean {
  return (
    opts.wide &&
    !opts.reducedMotion &&
    opts.viewportHeight >= STORY_PIN_MIN_HEIGHT_PX &&
    opts.stageHeight > 0 &&
    opts.stageHeight <= opts.viewportHeight - STORY_PIN_OFFSET_PX
  );
}

const BEAT_ANCHOR_PROGRESS: readonly [number, number, number, number] = [
  0.08, 0.36, 0.62, 0.88,
];

const CLUTTER_CHIPS = [
  { id: "slack", label: "Slack", warn: true },
  { id: "figma", label: "Figma", warn: true },
  { id: "docker", label: "Docker", warn: true },
  { id: "vpn", label: "VPN", warn: false },
  { id: "1p", label: "1P", warn: false },
  { id: "ray", label: "Ray", warn: false },
  { id: "zoom", label: "Zoom", warn: false },
  { id: "cpu", label: "CPU", warn: false },
] as const;

const SHELF_GROUPS = [
  {
    groupVi: "Làm việc · 4",
    groupEn: "Work · 4",
    apps: ["Slack", "Figma", "Linear", "Notion"],
  },
  {
    groupVi: "Hạ tầng · 4",
    groupEn: "Dev · 4",
    apps: ["Docker", "Tailscale", "OrbStack", "Proxyman"],
  },
  {
    groupVi: "Hệ thống · 4",
    groupEn: "System · 4",
    apps: ["1Password", "CleanShot", "Raycast", "Stats"],
  },
] as const;

export function computeStoryBeatState(
  progress: number,
  reducedMotion = false,
): StoryBeatState {
  const clampedProgress = !Number.isFinite(progress)
    ? 0
    : Math.max(0, Math.min(1, progress));

  const activeBeat: StoryBeatIndex =
    clampedProgress < 0.25
      ? 0
      : clampedProgress < 0.5
        ? 1
        : clampedProgress < 0.75
          ? 2
          : 3;

  const hingeT = Math.min(1, clampedProgress / 0.25);
  const lidRotateX = reducedMotion
    ? 0
    : Number(((1 - hingeT) * 22).toFixed(2)) || 0;
  const lidScale = reducedMotion
    ? 1
    : Number((0.94 + hingeT * 0.06).toFixed(3));

  const clutterOpacity = Number(
    Math.max(0, 1 - clampedProgress * 4).toFixed(3),
  );
  const capsuleScale = Number(
    (0.92 + Math.min(1, clampedProgress * 4) * 0.08).toFixed(3),
  );

  const shelfRaw =
    clampedProgress < 0.45 || clampedProgress >= 0.78
      ? 0
      : clampedProgress < 0.53
        ? (clampedProgress - 0.45) / 0.08
        : clampedProgress <= 0.71
          ? 1
          : (0.78 - clampedProgress) / 0.07;
  const shelfOpacity = Number(Math.max(0, Math.min(1, shelfRaw)).toFixed(3));
  const shelfLiftPx = reducedMotion
    ? 0
    : Number((shelfOpacity * 34).toFixed(1)) || 0;

  const searchRaw =
    clampedProgress < 0.72
      ? 0
      : Math.min(1, (clampedProgress - 0.72) / 0.1);
  const searchOpacity = Number(searchRaw.toFixed(3));
  const searchLiftPx = reducedMotion
    ? 0
    : Number((searchOpacity * 42).toFixed(1)) || 0;

  return {
    activeBeat,
    clampedProgress,
    lidRotateX,
    lidScale,
    clutterOpacity,
    capsuleScale,
    shelfLiftPx,
    shelfOpacity,
    searchLiftPx,
    searchOpacity,
  };
}

export const GsapScrollStoryStage: React.FC<GsapScrollStoryStageProps> = ({
  locale,
}) => {
  const isVi = locale === "vi";
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinWrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [isPinned, setIsPinned] = useState<boolean>(false);
  // The server cannot read the visitor's setting: both renders start with motion allowed and the effect reads the
  // real value, so hydration never sees different text (R5.b, r1-web-islands-2).
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    let ctx: gsap.Context | null = null;
    const desktopMq =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(min-width: 1024px)")
        : null;
    const reducedMq =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    let pinned = false;

    const decide = () => {
      const stage = pinWrapRef.current;
      return canPinStory({
        wide: Boolean(desktopMq?.matches),
        reducedMotion: Boolean(reducedMq?.matches),
        viewportHeight: window.innerHeight,
        // Measured unpinned: a pinned stage keeps its own height inside the pin spacer.
        stageHeight: stage ? stage.offsetHeight : 0,
      });
    };

    const syncPinning = () => {
      triggerRef.current = null;
      ctx?.revert();
      ctx = null;

      setReducedMotion(Boolean(reducedMq?.matches));
      pinned = decide();
      setIsPinned(pinned);

      if (!pinned || !pinWrapRef.current) {
        return;
      }

      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        triggerRef.current = ScrollTrigger.create({
          trigger: pinWrapRef.current,
          start: `top top+=${STORY_PIN_OFFSET_PX}`,
          end: "+=185%",
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            setProgress(self.progress);
          },
        });
      }, sectionRef);
    };

    // A window resized across the fit line pins or unpins the stage; other resizes leave ScrollTrigger to refresh.
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (decide() !== pinned) syncPinning();
      });
    };

    syncPinning();
    desktopMq?.addEventListener("change", syncPinning);
    reducedMq?.addEventListener("change", syncPinning);
    window.addEventListener("resize", onResize);

    return () => {
      desktopMq?.removeEventListener("change", syncPinning);
      reducedMq?.removeEventListener("change", syncPinning);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
      triggerRef.current = null;
      ctx?.revert();
    };
  }, []);

  const beat = computeStoryBeatState(progress, reducedMotion);
  const pct = Math.round(beat.clampedProgress * 100);

  const selectProgress = (nextProgress: number) => {
    const clamped = Math.max(0, Math.min(1, nextProgress));
    setProgress(clamped);
    const trig = triggerRef.current;
    if (trig && trig.end > trig.start) {
      window.scrollTo({
        top: trig.start + clamped * (trig.end - trig.start),
        behavior: "instant",
      });
    }
  };

  const beatsMeta: readonly {
    readonly idx: StoryBeatIndex;
    readonly code: string;
    readonly mobileLabel: string;
    readonly shortLabel: string;
    readonly title: string;
    readonly summary: string;
    readonly metric: string;
  }[] = [
    {
      idx: 0,
      code: "01",
      mobileLabel: isVi ? "Tai thỏ chật" : "Notch Jam",
      shortLabel: isVi ? "Va chạm tai thỏ" : "Notch Collision",
      title: isVi
        ? "Mở nắp MacBook: biểu tượng dồn ứ quanh tai thỏ"
        : "Open the MacBook lid: status icons crowd around the notch",
      summary: isVi
        ? "Khi Slack, Docker, Figma và VPN chạy cùng lúc, chỗ bên phải tai thỏ hết dần: trên macOS 27, macOS dời các mục không còn vừa sang bên trái tai thỏ và vẽ dấu ». Không mục nào nằm dưới camera."
        : "With Slack, Docker, Figma, and VPN running together, the room right of the notch runs out: on macOS 27, macOS lays the items that no longer fit out on the notch's left and draws a ». No item sits under the camera.",
      metric: isVi ? "Tám biểu tượng chen chúc" : "Eight icons crowd the bar",
    },
    {
      idx: 1,
      code: "02",
      mobileLabel: isVi ? "Thu gọn" : "Fold",
      shortLabel: isVi ? "Viên nang Split Bar" : "Split Bar capsule",
      title: isVi
        ? "Thu gọn trong một bước, viên nang lướt 0.20 s"
        : "Folds in one step, with a 0.20 s capsule glide",
      summary: isVi
        ? "Vạch ngăn AppKit thu gọn các biểu tượng phụ trong một bước; với Split Bar, viên nang lướt theo, và khi bật Giữ các mục bên phải tai thỏ, 48 pt bên phải tai thỏ được chừa trống."
        : "Crash-safe AppKit dividers fold secondary icons in one step; with Split Bar the capsule glides along, and with Keep items right of the notch on, 48 pt right of the notch stays clear.",
      metric: "0.20 s · 48 pt",
    },
    {
      idx: 2,
      code: "03",
      mobileLabel: "Nook Shelf",
      shortLabel: isVi ? "Khay Nook Shelf 3D" : "3D Nook Shelf",
      title: isVi
        ? "Khay kính Retina tách lớp nổi trong không gian 3D"
        : "Detached Retina glass Nook Shelf hovering in 3D space",
      summary: isVi
        ? "Rê chuột hoặc nhấp để mở khay Nook Shelf bo góc 16 pt ngay dưới thanh menu, phân nhóm rõ ràng, và tự đóng 350 ms sau khi con trỏ rời khay."
        : "Hover or click to open the Nook Shelf with 16 pt corners right below the menu bar, with clear group dividers, closing 350 ms after the pointer leaves.",
      metric: isVi ? "16 pt · tự đóng 350 ms" : "16 pt · 350 ms auto-close",
    },
    {
      idx: 3,
      code: "04",
      mobileLabel: "⌘⇧Space",
      shortLabel: isVi ? "Tìm nhanh ⌘⇧Space" : "Quick Search 3D",
      title: isVi
        ? "Bảng hai ngăn 680 pt trong ngân sách 40 ms p95"
        : "A two-pane 680 pt palette within a 40 ms p95 budget",
      summary: isVi
        ? "Gọi bằng phím tắt Carbon không cần quyền Input Monitoring, gõ không dấu, rồi mở menu gốc của mục; mục không còn chỗ được nhấn qua NookBarScanner."
        : "Summon it with a Carbon hotkey that needs no Input Monitoring, type without accents, and open the item's own menu; an item with no room is pressed through NookBarScanner.",
      metric: isVi ? "≤ 40 ms p95 · AXPress" : "≤ 40 ms p95 · AXPress",
    },
  ];

  const currentMeta = beatsMeta[beat.activeBeat]!;

  return (
    <section
      ref={sectionRef}
      data-testid="gsap-scroll-story"
      data-active-beat={String(beat.activeBeat)}
      data-pinned={String(isPinned)}
      aria-label={
        isVi
          ? "Hành trình 4 nhịp thu gọn thanh menu trong không gian 3D"
          : "4-beat 3D menu bar cleanup scroll stage"
      }
      className="mt-24"
    >
      <div
        ref={pinWrapRef}
        className="swb-midnight-theater swb-story-theater rounded-[34px] px-4 py-7 text-white sm:px-8 sm:py-9 lg:px-10"
      >
        {/* Top Keynote Header + Step Counter */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7CC0FF]/30 bg-[#0071E3]/20 px-3.5 py-1 text-xs font-semibold text-[#9BD0FF]">
              <Sparkles size={13} className="shrink-0 text-[#7CC0FF]" />
              <span>
                {isVi
                  ? "Sân khấu không gian 3D · Cuộn để mở nắp MacBook qua 4 nhịp"
                  : "3D Spatial Stage · Scroll to open MacBook across 4 beats"}
              </span>
            </div>
            <h2 className="swb-story-title mt-3 text-2xl font-bold tracking-tight text-balance text-white sm:text-3xl lg:text-4xl">
              {currentMeta.title}
            </h2>
            <p className="swb-story-summary mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              {currentMeta.summary}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 self-start lg:self-end">
            <span className="rounded-full border border-white/14 bg-white/[0.06] px-3 py-1.5 font-mono text-xs font-semibold text-[#9BD0FF]">
              {currentMeta.metric}
            </span>
            <span className="rounded-full border border-[#7CC0FF]/35 bg-[#0071E3]/25 px-3 py-1.5 font-mono text-xs font-bold text-white">
              {`0${beat.activeBeat + 1} / 04`}
            </span>
          </div>
        </div>

        {/* 4 Equal-Height Chapter Beat Pills (0.00px height delta across 360/768/1440px) */}
        <div
          role="group"
          aria-label={
            isVi ? "Chọn nhịp trình diễn 3D" : "Select 3D story beat"
          }
          className="swb-story-beats mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4"
        >
          {beatsMeta.map((item) => {
            const active = beat.activeBeat === item.idx;
            return (
              <button
                key={item.idx}
                type="button"
                data-testid={`story-beat-${item.idx}`}
                aria-pressed={active}
                onClick={() => selectProgress(BEAT_ANCHOR_PROGRESS[item.idx]!)}
                className={`inline-flex h-11 min-w-0 items-center justify-between gap-1.5 rounded-2xl border px-2.5 text-left text-[11px] font-semibold whitespace-nowrap transition sm:gap-2 sm:px-3.5 sm:text-xs ${
                  active
                    ? "border-transparent bg-[#0071E3] text-white shadow-[0_12px_28px_-10px_rgba(0,113,227,0.75)]"
                    : "border-white/12 bg-white/[0.05] text-zinc-300 hover:border-white/25 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="min-w-0 truncate">
                  <span className="mr-1 font-mono opacity-80 sm:mr-1.5">
                    {item.code}
                  </span>
                  <span className="sm:hidden">{item.mobileLabel}</span>
                  <span className="hidden sm:inline">{item.shortLabel}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`hidden h-2 w-2 shrink-0 rounded-full sm:block ${
                    active ? "bg-white" : "bg-white/25"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Unclipped Outer 3D Hardware Perspective Wrapper (INV2: no overflow:hidden or backdrop-filter here) */}
        <div className="swb-3d-perspective-stage swb-story-lid-wrap mt-6 pt-1 pb-2">
          <div
            data-testid="story-macbook-3d-lid"
            style={{
              transformStyle: "preserve-3d",
              transformOrigin: "50% 100%",
              transform: `rotateX(${beat.lidRotateX}deg) scale(${beat.lidScale})`,
            }}
            className="relative mx-auto w-full max-w-4xl transition-transform duration-150 ease-out"
          >
            {/* Base Z=0 Space-Black MacBook Pro Lid & XDR Display */}
            <div className="swb-notch-shell rounded-[26px] p-1.5 sm:p-2">
              <div className="swb-tahoe-dark-wallpaper swb-story-screen relative flex min-h-[286px] flex-col justify-between overflow-hidden rounded-[20px] border border-white/14 sm:min-h-[296px]">
                {/* Top Simulated MacBook Pro Menu Bar + Curved Hardware Notch + 48pt Shield */}
                <div className="relative flex min-h-[40px] items-center justify-between gap-1.5 px-2.5 pt-1 text-[11px] text-white sm:min-h-[42px] sm:gap-2 sm:px-4 sm:text-xs">
                  <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#0E111A]/90 px-2 py-0.5 font-semibold shadow-md sm:gap-2 sm:px-3 sm:py-1">
                    <span aria-hidden="true" className="text-[12px] sm:text-[13px]">●</span>
                    <span className="font-bold">NookBar</span>
                    <span className="hidden text-white/60 sm:inline">
                      {isVi ? "Bố cục" : "Layout"}
                    </span>
                    <span className="hidden text-white/60 md:inline">
                      {isVi ? "Quy tắc" : "Rules"}
                    </span>
                  </div>

                  {/* Center Hardware Notch + Right-of-Notch 48 pt Safe Zone Wing */}
                  <div className="pointer-events-none absolute top-0 left-1/2 z-20 flex -translate-x-1/2 items-start">
                    <div className="flex h-6 w-20 items-center justify-center gap-1.5 rounded-b-2xl border-x border-b border-white/12 bg-black px-2 shadow-[0_8px_24px_rgba(0,0,0,0.9)] sm:h-7 sm:w-36 sm:gap-2 sm:px-3">
                      <span className="h-2 w-2 rounded-full border border-white/20 bg-[#0f2557] sm:h-2.5 sm:w-2.5" />
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-colors ${
                          beat.activeBeat === 0
                            ? "bg-amber-400"
                            : "bg-emerald-400"
                        }`}
                      />
                    </div>
                    {beat.activeBeat >= 1 && (
                      <span className="ml-1.5 hidden h-6 items-center rounded-b-lg border-x border-b border-[#7CC0FF]/45 bg-[#0071E3]/25 px-2 font-mono text-[10px] font-bold text-[#9BD0FF] md:inline-flex">
                        +48 pt
                      </span>
                    )}
                  </div>

                  {/* Right Menu Bar Cluster: Clutter Fades Into Cobalt Capsule */}
                  <div className="relative z-10 flex min-w-0 items-center justify-end gap-1.5">
                    <div
                      aria-hidden={beat.clutterOpacity === 0}
                      style={{
                        opacity: beat.clutterOpacity,
                        maxWidth: `${Math.round(beat.clutterOpacity * 340)}px`,
                      }}
                      className="flex items-center gap-1 overflow-hidden transition-all duration-150"
                    >
                      {CLUTTER_CHIPS.map((chip, idx) => (
                        <span
                          key={chip.id}
                          className={`${
                            idx < 2 ? "inline-flex" : "hidden sm:inline-flex"
                          } shrink-0 items-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap ${
                            chip.warn
                              ? "border-amber-400/55 bg-amber-500/20 text-amber-200"
                              : "border-white/14 bg-white/10 text-zinc-200"
                          }`}
                        >
                          {chip.label}
                        </span>
                      ))}
                    </div>

                    <div
                      style={{ transform: `scale(${beat.capsuleScale})` }}
                      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 shadow-lg transition sm:px-2.5 sm:py-1 ${
                        beat.activeBeat >= 1
                          ? "border-[#7CC0FF]/50 bg-[#0E1526]/95"
                          : "border-white/15 bg-black/50"
                      }`}
                    >
                      <span
                        className={`inline-flex h-5 items-center gap-1 rounded-full px-2 font-mono text-[10px] font-bold ${
                          beat.activeBeat >= 1
                            ? "bg-[#0071E3] text-white shadow-[0_0_16px_rgba(0,113,227,0.65)]"
                            : "bg-white/15 text-zinc-200"
                        }`}
                      >
                        <NookBarStatusGlyph
                          style="nookbar"
                          expanded={beat.activeBeat === 0}
                          size={11}
                        />
                      </span>
                      <Wifi size={12} className="hidden text-white/85 sm:inline" />
                      <span className="hidden font-mono text-[11px] font-semibold min-[390px]:inline">
                        09:41
                      </span>
                    </div>
                  </div>
                </div>

                {/* Ambient Desktop Stage Telemetry Backdrop (Beats 0 & 1) */}
                <div className="relative z-10 mx-auto my-auto flex w-[94%] max-w-2xl flex-col items-center justify-center py-5">
                  {beat.activeBeat === 0 && (
                    <div className="flex w-full flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-950/60 px-4 py-3 text-xs text-amber-100 shadow-2xl">
                      <div className="flex items-center gap-2.5">
                        <TriangleAlert
                          size={16}
                          className="shrink-0 text-amber-400"
                        />
                        <span className="font-semibold">
                          {isVi
                            ? "Tai thỏ chật: Slack, Figma và Docker bị dời sang bên trái phần camera"
                            : "Crowded notch: Slack, Figma, and Docker move left of the camera housing"}
                        </span>
                      </div>
                      <span className="rounded-full border border-amber-300/35 bg-amber-400/15 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-amber-200">
                        {isVi ? "MacBook Pro 1512 pt · tám biểu tượng" : "MacBook Pro 1512 pt · eight icons"}
                      </span>
                    </div>
                  )}

                  {beat.activeBeat === 1 && (
                    <div className="flex w-full flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#7CC0FF]/40 bg-[#0B1222]/90 px-4 py-3 text-xs text-white shadow-2xl">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0071E3] text-white">
                          <ShieldCheck size={14} />
                        </span>
                        <div>
                          <div className="font-bold text-white">
                            {isVi
                              ? "Đã gấp các mục sau biểu tượng NookBar · chừa 48 pt bên phải tai thỏ khi bật tuỳ chọn"
                              : "Items folded behind NookBar's icon · 48 pt right of the notch kept clear when that option is on"}
                          </div>
                          <div className="mt-0.5 text-[11px] text-zinc-300">
                            {isVi
                              ? "Gấp bằng các vạch ngăn là mục trạng thái của chính NookBar; không chèn mã vào ứng dụng khác."
                              : "Folded by NookBar's own status-item dividers; no code is injected into other apps."}
                          </div>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#0071E3]/25 px-2.5 py-1 font-mono text-[10.5px] font-bold text-[#9BD0FF]">
                        {isVi ? "Một bước" : "One step"}
                      </span>
                    </div>
                  )}

                  {beat.activeBeat >= 2 && (
                    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/45 px-3.5 py-1 text-[11px] text-zinc-400">
                      <Layers size={12} className="text-[#7CC0FF]" />
                      <span>
                        {isVi
                          ? "Lớp giao diện nổi tách hẳn lên phía trước màn hình XDR trong không gian Z-3D"
                          : "Interface layer elevated forward off the XDR glass in true 3D Z-space"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Bottom Subtle macOS Tahoe Status Strip */}
                <div className="flex items-center justify-between border-t border-white/8 bg-black/35 px-4 py-2 font-mono text-[10.5px] text-zinc-400">
                  <span>{isVi ? "macOS 26+ · đã kiểm trên macOS 27" : "macOS 26+ · tested on macOS 27"}</span>
                  <span className="text-[#7CC0FF]">
                    {`0${beat.activeBeat + 1} · ${currentMeta.shortLabel}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Anodized Space-Black Aluminum Lower Keyboard Deck Lip */}
            <div
              aria-hidden="true"
              className="mx-auto h-3 w-[96%] rounded-b-2xl border-x border-b border-white/15 bg-gradient-to-b from-[#262a36] to-[#0d1017] shadow-[0_22px_44px_-12px_rgba(0,0,0,0.85)]"
            >
              <div className="mx-auto h-1 w-24 rounded-b-full bg-black/65" />
            </div>

            {/* Floating 3D Z-Layer 2: Detached Retina Nook Shelf (Beat 2) */}
            {beat.shelfOpacity > 0 && (
              <div
                data-testid="story-3d-layer-shelf"
                style={{
                  opacity: beat.shelfOpacity,
                  transform: `translate3d(0, 0, ${beat.shelfLiftPx}px)`,
                }}
                className="pointer-events-none absolute inset-x-2.5 top-11 z-30 mx-auto max-w-2xl rounded-2xl border border-[#7CC0FF]/45 bg-[#0C1324]/96 p-2.5 text-xs text-white shadow-[0_30px_70px_rgba(0,0,0,0.78)] sm:inset-x-8 sm:top-14 sm:p-4"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 sm:pb-2.5">
                  <div className="flex min-w-0 items-center gap-2 font-bold text-white">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#0071E3] text-white">
                      <Check size={12} strokeWidth={2.8} />
                    </span>
                    <span className="truncate">
                      {isVi
                        ? "Nook Shelf · bo góc 16 pt"
                        : "Nook Shelf · 16 pt corners"}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-[#9BD0FF] sm:text-[10.5px]">
                    350 ms
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5 sm:mt-3 sm:grid-cols-3 sm:gap-2.5">
                  {SHELF_GROUPS.map((grp, gIdx) => (
                    <div
                      key={grp.groupEn}
                      className={`rounded-xl border border-white/10 bg-white/[0.04] p-2 sm:p-2.5 ${
                        gIdx === 2 ? "col-span-2 sm:col-span-1" : ""
                      }`}
                    >
                      <div className="font-mono text-[10px] font-semibold text-[#7CC0FF]">
                        {isVi ? grp.groupVi : grp.groupEn}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1 sm:mt-1.5">
                        {grp.apps.map((app) => (
                          <span
                            key={app}
                            className="rounded-md border border-white/12 bg-white/[0.07] px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-100 sm:text-[10px]"
                          >
                            {app}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Floating 3D Z-Layer 3: Two-Pane 680pt Quick Search Palette (Beat 3) */}
            {beat.searchOpacity > 0 && (
              <div
                data-testid="story-3d-layer-search"
                style={{
                  opacity: beat.searchOpacity,
                  transform: `translate3d(0, 0, ${beat.searchLiftPx}px)`,
                }}
                className="pointer-events-none absolute inset-x-3 top-12 z-30 mx-auto max-w-2xl rounded-2xl border border-[#7CC0FF]/55 bg-[#0A1020]/96 p-4 text-xs text-white shadow-[0_34px_80px_rgba(0,113,227,0.38)] sm:inset-x-8"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Search size={14} className="text-[#3898FF]" />
                    <span className="font-mono text-xs font-semibold text-white">
                      docker
                    </span>
                    <span className="h-3.5 w-0.5 bg-[#3898FF]" />
                  </div>
                  <kbd className="rounded-md border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#9BD0FF]">
                    ⌘⇧Space
                  </kbd>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-12">
                  <div className="space-y-1.5 sm:col-span-7">
                    <div className="flex items-center justify-between rounded-xl bg-[#0071E3] px-3 py-2 font-semibold text-white">
                      <span>Docker Desktop</span>
                      <span className="font-mono text-[10px] text-white/90">
                        {isVi ? "Mở menu ↵" : "Open menu ↵"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.03] px-3 py-1.5 text-zinc-300">
                      <span>OrbStack Containers</span>
                      <span className="font-mono text-[10px] text-zinc-400">
                        {isVi ? "Ẩn" : "Hidden"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-2.5 sm:col-span-5">
                    <div>
                      <div className="font-mono text-[10px] font-bold text-[#7CC0FF]">
                        {isVi ? "Ngăn thao tác nhanh" : "Live Inspector"}
                      </div>
                      <div className="mt-1 text-[11px] text-zinc-200">
                        {isVi
                          ? "Mở menu gốc của mục; mục không còn chỗ được nhấn qua NookBarScanner"
                          : "Opens the item's own menu; an item with no room is pressed through NookBarScanner"}
                      </div>
                    </div>
                    <div className="mt-2 font-mono text-[10px] text-emerald-300">
                      {isVi ? "✓ Carbon · không cần Input Monitoring" : "✓ Carbon · no Input Monitoring"}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Keynote Timeline Scrubber Bar */}
        <div className="swb-story-scrubber mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0B0E17]/90 px-4 py-2.5 text-xs text-zinc-300">
          <span className="font-medium text-zinc-300">
            {isPinned
              ? isVi
                ? "Cuộn trang hoặc kéo thanh tiến độ để xoay nắp MacBook 3D"
                : "Scroll the page or drag the timeline to scrub the 3D MacBook stage"
              : isVi
                ? "Chạm từng chương hoặc kéo thanh tiến độ để xem 4 nhịp thu gọn"
                : "Tap any chapter or drag the scrubber to inspect all 4 cleanup beats"}
          </span>

          <div className="flex min-w-[180px] flex-1 items-center gap-2.5 sm:max-w-xs">
            <input
              type="range"
              data-testid="story-progress-scrubber"
              min={0}
              max={100}
              value={pct}
              aria-label={
                isVi
                  ? "Thanh kéo tiến độ câu chuyện 4 nhịp 3D"
                  : "4-beat 3D story progress scrubber"
              }
              onChange={(event) =>
                selectProgress(Number(event.target.value) / 100)
              }
              className="h-1.5 w-full cursor-pointer accent-[#3898FF]"
            />
            <span data-claims-ignore className="w-10 text-right font-mono text-[11px] font-bold text-[#9BD0FF]">
              {pct}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
