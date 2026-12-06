/**
 * jsdom has no window.matchMedia. This stand-in answers the reduced-motion media queries only (every other query
 * never matches) and lets a test switch the setting, the way a visitor would in the system settings.
 *
 * How Motion uses it (motion-dom, initPrefersReducedMotion): the first useReducedMotion() of a test file calls
 * window.matchMedia('(prefers-reduced-motion)') once, keeps the answer in a module variable and updates that variable
 * on 'change' events. Each <Reveal> copies the variable into its state when it **mounts** and never re-reads it, so
 * setPrefersReducedMotion() must run before render(); an element already on screen keeps its mode.
 *
 * One list per query, kept for the whole test file: Motion adds its 'change' listener once per file and never removes
 * it, so dropping the list after a test would leave Motion stuck with the previous test's setting.
 */
let isReducedMotion = true;
const listsByQuery = new Map<string, FakeMediaQueryList>();

class FakeMediaQueryList extends EventTarget {
  readonly media: string;
  onchange: ((event: Event) => void) | null = null;

  constructor(media: string) {
    super();
    this.media = media;
  }

  get matches(): boolean {
    if (!this.media.includes('prefers-reduced-motion')) {
      return false;
    }
    // '(prefers-reduced-motion: no-preference)' is the opposite of '(prefers-reduced-motion)' / '…: reduce'.
    return this.media.includes('no-preference') ? !isReducedMotion : isReducedMotion;
  }

  // Old Safari API, still part of MediaQueryList.
  addListener(listener: (event: Event) => void): void {
    this.addEventListener('change', listener);
  }

  removeListener(listener: (event: Event) => void): void {
    this.removeEventListener('change', listener);
  }
}

/** Adds window.matchMedia to jsdom. Called once by src/test/setup.ts. */
export function installMatchMediaStub(): void {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => {
      let list = listsByQuery.get(query);
      if (list === undefined) {
        list = new FakeMediaQueryList(query);
        listsByQuery.set(query, list);
      }
      return list;
    },
  });
}

/**
 * Sets the visitor's reduced-motion preference and fires 'change' on every media query list, like the browser does.
 * src/test/setup.ts resets it to `true` before each test.
 */
export function setPrefersReducedMotion(isReduced: boolean): void {
  if (isReduced === isReducedMotion) {
    return;
  }
  isReducedMotion = isReduced;
  for (const list of listsByQuery.values()) {
    const event = new Event('change');
    list.dispatchEvent(event);
    list.onchange?.(event);
  }
}
