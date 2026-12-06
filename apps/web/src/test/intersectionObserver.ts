import { onTestFinished, vi } from 'vitest';

type ObserverCallback = (
  entries: IntersectionObserverEntry[],
  observer: FakeIntersectionObserver,
) => void;

const liveObservers = new Set<FakeIntersectionObserver>();

class FakeIntersectionObserver {
  readonly root = null;
  readonly rootMargin = '0px';
  readonly thresholds: readonly number[] = [0];
  readonly observedElements = new Set<Element>();
  private readonly callback: ObserverCallback;

  constructor(callback: ObserverCallback) {
    this.callback = callback;
    liveObservers.add(this);
  }

  observe(element: Element): void {
    this.observedElements.add(element);
  }

  unobserve(element: Element): void {
    this.observedElements.delete(element);
  }

  disconnect(): void {
    this.observedElements.clear();
    liveObservers.delete(this);
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  report(element: Element): void {
    const rect = element.getBoundingClientRect();
    const entry: IntersectionObserverEntry = {
      target: element,
      isIntersecting: true,
      intersectionRatio: 1,
      boundingClientRect: rect,
      intersectionRect: rect,
      rootBounds: null,
      time: performance.now(),
    };
    this.callback([entry], this);
  }
}

export type IntersectionObserverControl = {
  /**
   * Tells every observer watching `element` that it is now fully on screen (what scrolling to it does in a
   * browser). Throws while nothing watches it yet, so call it inside waitFor(): Motion only starts watching once
   * its lazily loaded features have arrived.
   */
  scrollIntoView: (element: Element) => void;
};

/**
 * jsdom has no IntersectionObserver, and Motion's whileInView creates one as soon as it mounts. This stand-in never
 * reports anything by itself; the test decides when an element is on screen. Removed when the test ends.
 */
export function stubIntersectionObserver(): IntersectionObserverControl {
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  onTestFinished(() => {
    liveObservers.clear();
    vi.unstubAllGlobals();
  });

  return {
    scrollIntoView: (element) => {
      const watchers = [...liveObservers].filter((observer) =>
        observer.observedElements.has(element),
      );
      if (watchers.length === 0) {
        throw new Error('No IntersectionObserver is watching this element yet.');
      }
      for (const observer of watchers) {
        observer.report(element);
      }
    },
  };
}
