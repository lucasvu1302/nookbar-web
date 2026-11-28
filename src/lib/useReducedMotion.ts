import { useSyncExternalStore } from "react";
import { isReducedMotionPreferred, REDUCED_MOTION } from "./motion3d";

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const serverReducedMotion = () => false;

/**
 * The visitor's reduced-motion setting, followed live. The server cannot read it, so hydration renders the server's
 * answer (motion allowed) and React re-renders with the real one right after: no hydration mismatch (R5.b).
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    isReducedMotionPreferred,
    serverReducedMotion,
  );
}
