import { describe, expect, it, vi } from 'vitest';
import {
  createConfettiBurst,
  drawConfetti,
  readConfettiColors,
  runConfetti,
  stepConfetti,
  type ConfettiParticle,
  type FrameScheduler,
} from './confetti';

const COLORS = ['pink', 'cyan'];

function createParticle(overrides: Partial<ConfettiParticle> = {}): ConfettiParticle {
  return {
    x: 0,
    y: 0,
    velocityX: 2,
    velocityY: -4,
    radius: 4,
    color: 'pink',
    life: 1,
    ...overrides,
  };
}

// Records the canvas calls the confetti makes (a real canvas does not exist in jsdom).
function createFakeContext() {
  const context = {
    globalAlpha: 1,
    fillStyle: '',
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
  };
  return { context, asContext: context as unknown as CanvasRenderingContext2D };
}

// Frames run by hand: runNext() plays the one waiting frame.
function createManualFrames() {
  let waiting: FrameRequestCallback | null = null;
  const frames: FrameScheduler = {
    request: vi.fn((callback: FrameRequestCallback) => {
      waiting = callback;
      return 1;
    }),
    cancel: vi.fn(() => {
      waiting = null;
    }),
  };
  return {
    frames,
    runNext() {
      const callback = waiting;
      waiting = null;
      callback?.(0);
    },
    hasWaitingFrame: () => waiting !== null,
  };
}

describe('createConfettiBurst', () => {
  it('makes the asked number of pieces at the start point, colors in turn, full life', () => {
    const particles = createConfettiBurst(100, 50, 4, COLORS, () => 0.5);

    expect(particles).toHaveLength(4);
    expect(particles.map((particle) => particle.color)).toEqual(['pink', 'cyan', 'pink', 'cyan']);
    expect(particles.every((particle) => particle.x === 100 && particle.y === 50)).toBe(true);
    expect(particles.every((particle) => particle.life === 1)).toBe(true);
  });

  it('kicks every piece upwards and keeps sizes between 3 and 8', () => {
    // random() = 0.75 → angle 270° (straight up), so the speed adds to the upward kick.
    const [particle] = createConfettiBurst(0, 0, 1, COLORS, () => 0.75);

    expect(particle?.velocityY).toBeLessThan(-4);
    expect(particle?.radius).toBeGreaterThanOrEqual(3);
    expect(particle?.radius).toBeLessThanOrEqual(8);
  });

  it('makes nothing without colors (no design tokens found)', () => {
    expect(createConfettiBurst(0, 0, 10, [])).toEqual([]);
  });
});

describe('stepConfetti', () => {
  it('moves each piece, pulls it down, slows it sideways and takes some life', () => {
    const [moved] = stepConfetti([createParticle()]);

    expect(moved?.x).toBe(2);
    expect(moved?.velocityY).toBeCloseTo(-3.75);
    expect(moved?.y).toBeCloseTo(-3.75);
    expect(moved?.velocityX).toBeCloseTo(1.96);
    expect(moved?.life).toBeCloseTo(0.986);
  });

  it('drops pieces whose life ran out', () => {
    expect(stepConfetti([createParticle({ life: 0.01 }), createParticle()])).toHaveLength(1);
  });

  it('does not change the pieces it gets', () => {
    const particle = createParticle();

    stepConfetti([particle]);

    expect(particle).toEqual(createParticle());
  });
});

describe('drawConfetti', () => {
  it('clears the canvas, then draws each piece as a dot faded by its life', () => {
    const fake = createFakeContext();

    drawConfetti(fake.asContext, [createParticle({ x: 5, y: 6, radius: 3, life: 0.5 })], 300, 200);

    expect(fake.context.clearRect).toHaveBeenCalledWith(0, 0, 300, 200);
    expect(fake.context.arc).toHaveBeenCalledWith(5, 6, 3, 0, Math.PI * 2);
    expect(fake.context.fill).toHaveBeenCalledTimes(1);
    expect(fake.context.fillStyle).toBe('pink');
    // Back to fully opaque after drawing.
    expect(fake.context.globalAlpha).toBe(1);
  });
});

describe('runConfetti', () => {
  it('draws one frame at a time until every piece is gone, then clears and calls onDone', () => {
    const fake = createFakeContext();
    const manual = createManualFrames();
    const onDone = vi.fn();
    // life 0.02: alive after one step (0.006), gone after the second.
    runConfetti(
      fake.asContext,
      [createParticle({ life: 0.02 })],
      { width: 10, height: 10 },
      onDone,
      manual.frames,
    );

    manual.runNext();
    expect(fake.context.fill).toHaveBeenCalledTimes(1);
    expect(onDone).not.toHaveBeenCalled();

    manual.runNext();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(fake.context.clearRect).toHaveBeenLastCalledWith(0, 0, 10, 10);
    expect(manual.hasWaitingFrame()).toBe(false);
  });

  it('stops when the returned function is called', () => {
    const fake = createFakeContext();
    const manual = createManualFrames();
    const onDone = vi.fn();
    const stop = runConfetti(
      fake.asContext,
      [createParticle()],
      { width: 10, height: 10 },
      onDone,
      manual.frames,
    );

    stop();

    expect(manual.frames.cancel).toHaveBeenCalledWith(1);
    expect(manual.hasWaitingFrame()).toBe(false);
    expect(onDone).not.toHaveBeenCalled();
  });
});

describe('readConfettiColors', () => {
  it('reads the color tokens from CSS and skips the missing ones', () => {
    const element = document.createElement('div');
    element.style.setProperty('--color-accent-pink', ' #ff5ec4 ');
    element.style.setProperty('--color-success', '#34d399');
    document.body.append(element);

    expect(readConfettiColors(element)).toEqual(['#ff5ec4', '#34d399']);

    element.remove();
  });
});
