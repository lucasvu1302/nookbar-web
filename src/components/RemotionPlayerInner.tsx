import React, { useEffect, useMemo, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { Locale, ShowcaseSceneKind } from "../data/schema";
import {
  NookBarHeroVisual,
  NookBarSceneVisual,
  REMOTION_DURATION_FRAMES,
  REMOTION_FPS,
  REMOTION_HERO_DURATION_FRAMES,
  REMOTION_HEIGHT,
  REMOTION_WIDTH,
  type NookBarMotionInputProps,
  type StageDisplayMode,
  type StageSurfaceLook,
} from "../remotion/NookBarMotionScene";

export type { StageDisplayMode, StageSurfaceLook };

export interface RemotionPlayerInnerProps {
  readonly variant: "hero" | "feature";
  readonly sceneKind: ShowcaseSceneKind;
  readonly locale: Locale;
  readonly displayMode?: StageDisplayMode;
  readonly surfaceLook?: StageSurfaceLook;
  readonly notchBlackout?: boolean;
  /** The frame the Player starts on; read once, when it mounts. */
  readonly initialFrame: number;
  readonly isPlaying: boolean;
  readonly playbackRate: number;
  readonly seekRequest: { readonly frame: number; readonly seq: number } | null;
  readonly onFrameUpdate?: (frame: number) => void;
}

/** The composition the Player and Remotion Studio render: one entry for the hero reel and the 16 scenes. */
export const RemotionCompositionEntry: React.FC<Record<string, unknown>> = (
  rawProps,
) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = rawProps as unknown as NookBarMotionInputProps;

  if (props.variant === "hero") {
    return (
      <AbsoluteFill>
        <NookBarHeroVisual
          locale={props.locale}
          frame={frame}
          fps={fps}
          displayMode={props.displayMode}
          surfaceLook={props.surfaceLook}
          notchBlackout={props.notchBlackout}
        />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      <NookBarSceneVisual
        sceneKind={props.sceneKind}
        locale={props.locale}
        frame={frame}
        fps={fps}
        displayMode={props.displayMode}
        surfaceLook={props.surfaceLook}
        notchBlackout={props.notchBlackout}
      />
    </AbsoluteFill>
  );
};

export const RemotionPlayerInner: React.FC<RemotionPlayerInnerProps> = ({
  variant,
  sceneKind,
  locale,
  displayMode = "notch",
  surfaceLook = "macos",
  notchBlackout = false,
  initialFrame,
  isPlaying,
  playbackRate,
  seekRequest,
  onFrameUpdate,
}) => {
  const playerRef = useRef<PlayerRef>(null);
  // The Player reads its first frame once; later frames reach it through seekTo (r1-web-islands-16).
  const [startFrame] = useState(initialFrame);

  const inputProps = useMemo(
    () => ({
      variant,
      sceneKind,
      locale,
      displayMode,
      surfaceLook,
      notchBlackout,
    }),
    [variant, sceneKind, locale, displayMode, surfaceLook, notchBlackout],
  );

  const durationInFrames =
    variant === "hero"
      ? REMOTION_HERO_DURATION_FRAMES
      : REMOTION_DURATION_FRAMES;

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) {
      player.play();
    } else {
      player.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !seekRequest) return;
    player.seekTo(seekRequest.frame);
  }, [seekRequest]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !onFrameUpdate) return undefined;
    const handler = (event: { detail: { frame: number } }) => {
      onFrameUpdate(event.detail.frame);
    };
    player.addEventListener("frameupdate", handler);
    return () => {
      player.removeEventListener("frameupdate", handler);
    };
  }, [onFrameUpdate]);

  return (
    <Player
      ref={playerRef}
      component={RemotionCompositionEntry}
      inputProps={inputProps}
      durationInFrames={durationInFrames}
      fps={REMOTION_FPS}
      compositionWidth={REMOTION_WIDTH}
      compositionHeight={REMOTION_HEIGHT}
      initialFrame={startFrame}
      playbackRate={playbackRate}
      style={{ width: "100%", height: "100%" }}
      autoPlay={isPlaying}
      loop
      controls={false}
      numberOfSharedAudioTags={0}
      acknowledgeRemotionLicense
    />
  );
};
