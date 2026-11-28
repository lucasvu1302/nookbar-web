export interface CardTiltAngles {
  readonly tiltXDeg: number;
  readonly tiltYDeg: number;
  readonly spotX: number;
  readonly spotY: number;
}

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
let reducedMotionSource: typeof window.matchMedia | null = null;
let reducedMotionQuery: MediaQueryList | null = null;

/**
 * Whether the visitor asked for reduced motion. One live MediaQueryList answers every call, so pointer handlers do not
 * build a new query on each event (r1-web-islands-9); a different matchMedia (a test's) gets its own query.
 */
export function isReducedMotionPreferred(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  if (reducedMotionSource !== window.matchMedia || reducedMotionQuery === null) {
    reducedMotionSource = window.matchMedia;
    reducedMotionQuery = window.matchMedia(REDUCED_MOTION);
  }
  return reducedMotionQuery.matches;
}

export function computeCardTilt(
  clientX: number,
  clientY: number,
  rect: Pick<DOMRect, "left" | "top" | "width" | "height">,
  maxDeg = 3.5,
): CardTiltAngles {
  const spotX = clientX - rect.left;
  const spotY = clientY - rect.top;

  if (rect.width <= 0 || rect.height <= 0) {
    return { tiltXDeg: 0, tiltYDeg: 0, spotX, spotY };
  }

  const nx = Math.max(-1, Math.min(1, (spotX / rect.width - 0.5) * 2));
  const ny = Math.max(-1, Math.min(1, (spotY / rect.height - 0.5) * 2));

  const tiltXDeg = Number((-ny * maxDeg).toFixed(2)) || 0;
  const tiltYDeg = Number((nx * maxDeg).toFixed(2)) || 0;

  return {
    tiltXDeg,
    tiltYDeg,
    spotX,
    spotY,
  };
}

export function applySpotlightCardTilt(
  card: HTMLElement,
  clientX: number,
  clientY: number,
  maxDeg = 3.5,
): CardTiltAngles {
  const angles = computeCardTilt(
    clientX,
    clientY,
    card.getBoundingClientRect(),
    maxDeg,
  );
  card.style.setProperty("--spot-x", `${Math.round(angles.spotX)}px`);
  card.style.setProperty("--spot-y", `${Math.round(angles.spotY)}px`);

  if (isReducedMotionPreferred()) {
    card.style.setProperty("--tilt-x", "0deg");
    card.style.setProperty("--tilt-y", "0deg");
    return { ...angles, tiltXDeg: 0, tiltYDeg: 0 };
  }

  card.style.setProperty("--tilt-x", `${angles.tiltXDeg}deg`);
  card.style.setProperty("--tilt-y", `${angles.tiltYDeg}deg`);
  return angles;
}

export function resetSpotlightCardTilt(card: HTMLElement): void {
  card.style.setProperty("--tilt-x", "0deg");
  card.style.setProperty("--tilt-y", "0deg");
}

/**
 * The spotlight and tilt of every static `.swb-spotlight-card` on a page, through two delegated listeners. The page
 * that has such cards starts it from its own script, so no island carries another section's behaviour
 * (r1-web-islands-10). Returns the function that removes the listeners.
 */
export function initSpotlightCards(root: Document = document): () => void {
  const handleMouseMove = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const card = target.closest(".swb-spotlight-card");
    if (!(card instanceof HTMLElement)) return;
    applySpotlightCardTilt(card, event.clientX, event.clientY, 3.5);
  };

  const handleMouseOut = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const card = target.closest(".swb-spotlight-card");
    if (!(card instanceof HTMLElement)) return;
    const related = event.relatedTarget;
    if (related instanceof Node && card.contains(related)) {
      return;
    }
    resetSpotlightCardTilt(card);
  };

  root.addEventListener("mousemove", handleMouseMove, { passive: true });
  root.addEventListener("mouseout", handleMouseOut, { passive: true });
  return () => {
    root.removeEventListener("mousemove", handleMouseMove);
    root.removeEventListener("mouseout", handleMouseOut);
  };
}
