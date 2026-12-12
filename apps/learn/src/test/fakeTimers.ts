// Copied from apps/web/src/test/fakeTimers.ts (same helper, same reasons).
import { userEvent, type UserEvent } from '@testing-library/user-event';
import { onTestFinished, vi } from 'vitest';

/**
 * Fake timers plus a user-event instance that works with them, for tests that check a delay to the millisecond
 * (e.g. a status line emptied after 3 s). Call it at the start of the test instead of userEvent.setup(), then move
 * the clock with vi.advanceTimersByTime(ms) inside act(). Everything is undone when the test ends, pass or fail
 * (onTestFinished works like a finally block), so a failing test never leaves fake timers to the next one.
 *
 * The three parts:
 * - vi.useFakeTimers(): setTimeout only fires when the test moves the clock.
 * - userEvent.setup({ advanceTimers }): user-event's own short waits between steps move the fake clock.
 * - A global `jest` stand-in. After every user-event action, @testing-library/react waits for a setTimeout(0)
 *   ("Drain microtask queue" in asyncWrapper, node_modules/@testing-library/react/dist/pure.js) and only moves the
 *   clock itself when it finds Jest: `typeof jest !== 'undefined'` plus a faked setTimeout. Vitest has no `jest`,
 *   so without the stand-in that setTimeout(0) never fires and every click hangs until the test times out.
 *   It only advances by 0 ms, so the delays a test measures stay exact.
 *
 * Not vi.useFakeTimers({ shouldAdvanceTime: true }): it also avoids the hang, but lets real time leak into the
 * fake clock, so a check such as "still shown at 2999 ms, gone 1 ms later" could fail at random.
 *
 * Also removes every other vi.stubGlobal of the test when it ends (vi.unstubAllGlobals).
 */
export function setupFakeTimers(): UserEvent {
  vi.useFakeTimers();
  vi.stubGlobal('jest', { advanceTimersByTime: vi.advanceTimersByTime });
  onTestFinished(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
}
