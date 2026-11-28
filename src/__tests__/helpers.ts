import { vi } from "vitest";

type Listener = (event: MediaQueryListEvent) => void;

/**
 * A matchMedia whose answers come from `matches` at every read, with change listeners the test can fire. Each call
 * builds a new function, so code that caches a MediaQueryList per matchMedia picks up the new answers.
 */
export function mockMatchMedia(matches: (query: string) => boolean): {
  readonly fire: (query: string) => void;
  readonly restore: () => void;
} {
  const original = window.matchMedia;
  const listeners = new Map<string, Set<Listener>>();
  window.matchMedia = vi.fn((query: string) => {
    const list = {
      get matches() {
        return matches(query);
      },
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: (_type: string, listener: Listener) => {
        if (!listeners.has(query)) listeners.set(query, new Set());
        listeners.get(query)!.add(listener);
      },
      removeEventListener: (_type: string, listener: Listener) => {
        listeners.get(query)?.delete(listener);
      },
      dispatchEvent: vi.fn(),
    };
    return list as unknown as MediaQueryList;
  }) as unknown as typeof window.matchMedia;
  return {
    fire(query: string) {
      for (const [key, set] of listeners) {
        if (!key.includes(query)) continue;
        for (const listener of [...set]) {
          listener({ matches: matches(key), media: key } as MediaQueryListEvent);
        }
      }
    },
    restore() {
      window.matchMedia = original;
    },
  };
}

export const reducedMotion = (on: boolean) => (query: string) =>
  query.includes("prefers-reduced-motion: reduce") ? on : false;

/** An IntersectionObserver the test drives; restore() puts back what was there (jsdom has none). */
export function mockIntersectionObserver(): {
  readonly setIntersecting: (value: boolean) => void;
  readonly restore: () => void;
} {
  const original = (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver;
  const callbacks = new Set<IntersectionObserverCallback>();
  class FakeObserver {
    private readonly callback: IntersectionObserverCallback;
    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback;
      callbacks.add(callback);
    }
    observe() {}
    unobserve() {}
    takeRecords() {
      return [];
    }
    disconnect() {
      callbacks.delete(this.callback);
    }
  }
  (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = FakeObserver;
  return {
    setIntersecting(value: boolean) {
      for (const callback of [...callbacks]) {
        callback(
          [{ isIntersecting: value } as IntersectionObserverEntry],
          {} as IntersectionObserver,
        );
      }
    },
    restore() {
      (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = original;
    },
  };
}

/** Text that only Vietnamese writes: letters with Vietnamese diacritics and đ (R5.a). */
export const VIETNAMESE_LETTERS =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
