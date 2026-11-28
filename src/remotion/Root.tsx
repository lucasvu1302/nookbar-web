import React from "react";
import { Composition } from "remotion";
import { RemotionCompositionEntry } from "../components/RemotionPlayerInner";
import { FEATURE_SLUGS } from "../data/schema";
import {
  REMOTION_DURATION_FRAMES,
  REMOTION_FPS,
  REMOTION_HERO_DURATION_FRAMES,
  REMOTION_HEIGHT,
  REMOTION_WIDTH,
  type NookBarMotionInputProps,
} from "./NookBarMotionScene";

/**
 * Remotion Studio's two compositions, drawn by the same entry the site's Player uses: the hero reel, and one showcase
 * composition whose `sceneKind` prop picks one of the 16 feature scenes. Every import here is relative, since Studio's
 * bundler does not read the `@/` alias of tsconfig (r1-web-remotion-3).
 */
export const RemotionRoot: React.FC = () => {
  const defaultProps: NookBarMotionInputProps = {
    variant: "feature",
    sceneKind: "notch-displays",
    locale: "vi",
  };

  return (
    <>
      <Composition
        id="NookBarHero"
        component={RemotionCompositionEntry}
        durationInFrames={REMOTION_HERO_DURATION_FRAMES}
        fps={REMOTION_FPS}
        width={REMOTION_WIDTH}
        height={REMOTION_HEIGHT}
        defaultProps={{ ...defaultProps, variant: "hero" }}
      />
      <Composition
        id="NookBarShowcase"
        component={RemotionCompositionEntry}
        durationInFrames={REMOTION_DURATION_FRAMES}
        fps={REMOTION_FPS}
        width={REMOTION_WIDTH}
        height={REMOTION_HEIGHT}
        defaultProps={{ ...defaultProps }}
        calculateMetadata={({ props }) => {
          const kind = (props as Partial<NookBarMotionInputProps>).sceneKind;
          if (!kind || !(FEATURE_SLUGS as readonly string[]).includes(kind)) {
            throw new Error(
              `sceneKind must be one of ${FEATURE_SLUGS.join(", ")}; got ${String(kind)}`,
            );
          }
          return {};
        }}
      />
    </>
  );
};
