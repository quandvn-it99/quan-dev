import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setPrefersReducedMotion } from '../../test/reducedMotion';
import { ConfettiBurst } from './ConfettiBurst';

// Canvas calls of the burst, recorded (jsdom has no 2D canvas).
function stubCanvasContext() {
  const context = {
    globalAlpha: 1,
    fillStyle: '',
    scale: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
  };
  const getContext = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation(() => context as unknown as CanvasRenderingContext2D);
  return { context, getContext };
}

// Animation frames run by hand instead of by the browser.
function stubAnimationFrames() {
  const waiting = new Map<number, FrameRequestCallback>();
  let nextHandle = 1;
  const request = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    const handle = nextHandle++;
    waiting.set(handle, callback);
    return handle;
  });
  const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((handle) => {
    waiting.delete(handle);
  });
  return {
    request,
    cancel,
    /** Plays every waiting frame until none is left (or the limit, against an endless loop). */
    runAll(limit = 500) {
      for (let count = 0; count < limit && waiting.size > 0; count++) {
        const [handle, callback] = [...waiting.entries()][0] ?? [];
        if (handle === undefined || callback === undefined) {
          return;
        }
        waiting.delete(handle);
        act(() => {
          callback(0);
        });
      }
    },
  };
}

function setConfettiColors() {
  document.documentElement.style.setProperty('--color-accent-pink', '#ff5ec4');
  document.documentElement.style.setProperty('--color-accent-cyan', '#22d3ee');
}

afterEach(() => {
  document.documentElement.style.removeProperty('--color-accent-pink');
  document.documentElement.style.removeProperty('--color-accent-cyan');
});

describe('ConfettiBurst', () => {
  it('shows nothing and draws nothing with reduced motion', () => {
    const { getContext } = stubCanvasContext();
    const frames = stubAnimationFrames();

    const { container } = render(<ConfettiBurst />);

    expect(container.querySelector('canvas')).toBeNull();
    expect(getContext).not.toHaveBeenCalled();
    expect(frames.request).not.toHaveBeenCalled();
  });

  it('draws a burst on a hidden full-window canvas, then removes the canvas when the last piece is gone', () => {
    setPrefersReducedMotion(false);
    setConfettiColors();
    const { context, getContext } = stubCanvasContext();
    const frames = stubAnimationFrames();

    const { container } = render(<ConfettiBurst />);

    const canvas = container.querySelector('canvas');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(getContext).toHaveBeenCalledWith('2d');
    expect(frames.request).toHaveBeenCalledTimes(1);

    frames.runAll();

    expect(context.arc).toHaveBeenCalled();
    expect(context.fill).toHaveBeenCalled();
    expect(['#ff5ec4', '#22d3ee']).toContain(context.fillStyle);
    expect(container.querySelector('canvas')).toBeNull();
  });

  it('stops the animation when it leaves the page early', () => {
    setPrefersReducedMotion(false);
    setConfettiColors();
    stubCanvasContext();
    const frames = stubAnimationFrames();

    const { unmount } = render(<ConfettiBurst />);
    unmount();

    expect(frames.cancel).toHaveBeenCalledTimes(1);
  });
});
