import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import type { Locale, ShowcaseSceneKind } from "../data/schema";
import { isReducedMotionPreferred } from "../lib/motion3d";
import { useReducedMotion } from "../lib/useReducedMotion";
import { shouldAutoPlayMotion } from "../lib/search";
import {
  NookBarHeroVisual,
  NookBarSceneVisual,
  REMOTION_DURATION_FRAMES,
  REMOTION_FPS,
  REMOTION_HERO_CHAPTER_FRAMES,
  REMOTION_HERO_DURATION_FRAMES,
  REMOTION_HEIGHT,
  REMOTION_WIDTH,
  type StageDisplayMode,
  type StageSurfaceLook,
} from "../remotion/NookBarMotionScene";
import type { RemotionPlayerInnerProps } from "./RemotionPlayerInner";


const subscribeNothing = () => () => undefined;

/**
 * False in the server's HTML and while it hydrates, true once React runs in the browser. The controls wait for it:
 * before hydration they cannot work, and the poster is not measured yet (fx-17).
 */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

export interface RemotionPreviewCardProps {
  readonly variant?: "hero" | "feature";
  readonly sceneKind: ShowcaseSceneKind;
  readonly locale: Locale;
  /** The stage's accessible name (R12). */
  readonly title: string;
  readonly badge?: string;
  readonly displayMode?: StageDisplayMode;
  readonly surfaceLook?: StageSurfaceLook;
  readonly notchBlackout?: boolean;
  readonly priority?: boolean;
  readonly interactive?: boolean;
}

const SPEED_OPTIONS = [0.5, 1, 1.5] as const;
const STATIC_POSTER_FRAME = 36;

/** One phase button per hero chapter, three per feature scene: each starts a 60-frame phase of the composition. */
export function phaseFramesFor(variant: "hero" | "feature"): readonly number[] {
  const duration =
    variant === "hero" ? REMOTION_HERO_DURATION_FRAMES : REMOTION_DURATION_FRAMES;
  const count = Math.round(duration / REMOTION_HERO_CHAPTER_FRAMES);
  return Array.from({ length: count }, (_, idx) => idx * REMOTION_HERO_CHAPTER_FRAMES);
}

export const RemotionPreviewCard: React.FC<RemotionPreviewCardProps> = ({
  variant = "feature",
  sceneKind,
  locale,
  title,
  badge,
  displayMode = "notch",
  surfaceLook = "macos",
  notchBlackout = false,
  priority = false,
  interactive = false,
}) => {
  const durationInFrames =
    variant === "hero"
      ? REMOTION_HERO_DURATION_FRAMES
      : REMOTION_DURATION_FRAMES;
  const maxFrame = durationInFrames - 1;
  const phaseFrames = phaseFramesFor(variant);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isIntersecting, setIsIntersecting] = useState(priority);
  const prefersReducedMotion = useReducedMotion();
  const [userPlaybackOverride, setUserPlaybackOverride] = useState<
    boolean | null
  >(null);
  const [currentFrame, setCurrentFrame] = useState(STATIC_POSTER_FRAME);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [seekRequest, setSeekRequest] = useState<{
    readonly frame: number;
    readonly seq: number;
  } | null>(null);
  const [posterScale, setPosterScale] = useState<number | null>(null);
  const hydrated = useHydrated();
  const [InnerPlayer, setInnerPlayer] =
    useState<React.ComponentType<RemotionPlayerInnerProps> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsIntersecting(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsIntersecting(entry.isIntersecting);
        }
      },
      { rootMargin: "180px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // The poster is the 960x540 composition scaled to the card, as the Player scales it (r1-web-remotion-2).
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return undefined;
    const measure = () => {
      const width = node.clientWidth;
      if (width > 0) setPosterScale(width / REMOTION_WIDTH);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // A Play the visitor pressed still pauses while the card is off screen and resumes when it comes back.
  const isPlaying =
    userPlaybackOverride === null
      ? shouldAutoPlayMotion({ isIntersecting, prefersReducedMotion })
      : isIntersecting && userPlaybackOverride;
  // The Player is fetched only when it will show something the poster cannot: playback or the visitor's own choice.
  // A visitor who asked for reduced motion and never presses Play downloads none of it (R10).
  const wantsPlayer =
    isPlaying || userPlaybackOverride !== null || seekRequest !== null;

  useEffect(() => {
    let active = true;
    if (!wantsPlayer || InnerPlayer) return undefined;
    // fx-9: hydration renders the server's answer (motion allowed), so a priority card wants the Player for one
    // commit before the real setting arrives. Ask the setting itself before fetching anything.
    if (userPlaybackOverride === null && seekRequest === null && isReducedMotionPreferred()) return undefined;

    import("./RemotionPlayerInner")
      .then((mod) => {
        if (active) {
          setInnerPlayer(() => mod.RemotionPlayerInner);
        }
      })
      .catch(() => {
        // The poster and its ticker stay in place.
      });

    return () => {
      active = false;
    };
  }, [wantsPlayer, InnerPlayer, userPlaybackOverride, seekRequest]);

  useEffect(() => {
    if (!isPlaying || InnerPlayer) return undefined;
    const intervalMs = Math.max(
      16,
      Math.round(1000 / (REMOTION_FPS * playbackRate)),
    );
    const id = window.setInterval(() => {
      setCurrentFrame((prev) => (prev + 1) % durationInFrames);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, InnerPlayer, playbackRate, durationInFrames]);

  const seekToFrame = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(maxFrame, Math.round(target)));
      setUserPlaybackOverride(false);
      setCurrentFrame(clamped);
      setSeekRequest((prev) => ({
        frame: clamped,
        seq: (prev?.seq ?? 0) + 1,
      }));
    },
    [maxFrame],
  );

  const togglePlay = useCallback(() => {
    setUserPlaybackOverride(!isPlaying);
  }, [isPlaying]);

  const isVi = locale === "vi";
  const shouldMountInnerPlayer = InnerPlayer !== null && wantsPlayer;
  const playLabel = isPlaying
    ? isVi
      ? "Tạm dừng"
      : "Pause"
    : isVi
      ? "Phát"
      : "Play";

  return (
    <div>
      <div
        ref={containerRef}
        role="img"
        aria-label={title}
        data-testid="remotion-poster-lock"
        data-playing={String(isPlaying)}
        data-player={shouldMountInnerPlayer ? "mounted" : "poster"}
        className="swb-macos-stage relative aspect-video w-full overflow-hidden"
      >
        {badge && (
          <div className="pointer-events-none absolute left-3 top-9 z-20 hidden items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/92 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#1d1d1f] shadow-xs backdrop-blur-md sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0071E3]" />
            <span>{badge}</span>
          </div>
        )}

        {shouldMountInnerPlayer ? (
          <InnerPlayer
            variant={variant}
            sceneKind={sceneKind}
            locale={locale}
            displayMode={displayMode}
            surfaceLook={surfaceLook}
            notchBlackout={notchBlackout}
            initialFrame={currentFrame}
            isPlaying={isPlaying}
            playbackRate={playbackRate}
            seekRequest={seekRequest}
            // Only the interactive bar shows the frame, so only it re-renders the card on every frame (r1-web-remotion-12).
            onFrameUpdate={interactive ? setCurrentFrame : undefined}
          />
        ) : (
          <div
            data-testid="remotion-poster"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: REMOTION_WIDTH,
              height: REMOTION_HEIGHT,
              transformOrigin: "0 0",
              transform: posterScale === null ? undefined : `scale(${posterScale})`,
              visibility: posterScale === null ? "hidden" : undefined,
            }}
          >
            {variant === "hero" ? (
              <NookBarHeroVisual
                locale={locale}
                frame={currentFrame}
                fps={REMOTION_FPS}
                displayMode={displayMode}
                surfaceLook={surfaceLook}
                notchBlackout={notchBlackout}
              />
            ) : (
              <NookBarSceneVisual
                sceneKind={sceneKind}
                locale={locale}
                frame={currentFrame}
                fps={REMOTION_FPS}
                displayMode={displayMode}
                surfaceLook={surfaceLook}
                notchBlackout={notchBlackout}
              />
            )}
          </div>
        )}
      </div>

      {interactive && (
        <div
          data-testid="remotion-interactive-bar"
          className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0B0D14] px-3.5 py-2 text-[11px] text-zinc-300"
          style={hydrated ? undefined : { visibility: "hidden" }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="remotion-play-toggle"
              onClick={togglePlay}
              aria-label={playLabel}
              className="inline-flex h-6 items-center gap-1 rounded-full border border-white/14 bg-white/10 px-3 font-semibold text-white transition hover:border-[#3898FF]/60 hover:bg-[#0071E3]"
            >
              {isPlaying ? (
                <Pause aria-hidden="true" className="h-3.5 w-3.5" />
              ) : (
                <Play aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              <span>{playLabel}</span>
            </button>

            <span
              data-testid="remotion-frame-readout"
              className="font-mono text-[10.5px] text-zinc-400"
            >
              {currentFrame} / {maxFrame}
            </span>
          </div>

          <input
            type="range"
            data-testid="remotion-frame-scrubber"
            min={0}
            max={maxFrame}
            value={currentFrame}
            aria-label={isVi ? "Thanh trượt khung hình" : "Frame scrubber"}
            onChange={(event) => seekToFrame(Number(event.target.value))}
            className="h-1.5 min-w-[110px] flex-1 cursor-pointer accent-[#3898FF]"
          />

          <div className="flex items-center gap-1">
            {phaseFrames.map((phaseFrame, idx) => (
              <button
                key={phaseFrame}
                type="button"
                data-testid={`remotion-phase-${phaseFrame}`}
                aria-label={isVi ? `Phần 0${idx + 1}` : `Part 0${idx + 1}`}
                onClick={() => seekToFrame(phaseFrame)}
                className="inline-flex h-6 items-center justify-center rounded-md border border-white/12 bg-white/[0.06] px-2 font-mono text-[10px] font-medium text-zinc-300 transition hover:border-[#3898FF]/60 hover:text-white"
              >
                0{idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {SPEED_OPTIONS.map((rate) => {
              const active = playbackRate === rate;
              return (
                <button
                  key={rate}
                  type="button"
                  data-testid={`remotion-speed-${rate}`}
                  aria-pressed={active}
                  onClick={() => setPlaybackRate(rate)}
                  className={`inline-flex h-6 items-center justify-center rounded-md border px-2 font-mono text-[10.5px] transition ${
                    active
                      ? "border-transparent bg-[#0071E3] font-semibold text-white"
                      : "border-white/12 bg-white/[0.06] text-zinc-300 hover:text-white"
                  }`}
                >
                  {rate}x
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
