// Confetti burst drawn on a <canvas> (no library), ported from the prototype. Pure parts (making and moving the
// pieces) are separate from drawing and from the animation loop, so they can be tested without a real canvas or
// real frames.

export type ConfettiParticle = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  radius: number;
  color: string;
  /** 1 when born, the piece is gone at 0. */
  life: number;
};

// Prototype values, per frame at about 60 frames per second.
const GRAVITY = 0.25;
const DRAG = 0.98;
const LIFE_LOSS_PER_FRAME = 0.014;
const MIN_SPEED = 3;
const SPEED_RANGE = 8;
const UPWARD_KICK = 4;
const MIN_RADIUS = 3;
const RADIUS_RANGE = 5;

/** Pieces flying out in every direction from (x, y), slightly upwards; colors taken in turn. */
export function createConfettiBurst(
  x: number,
  y: number,
  count: number,
  colors: readonly string[],
  random: () => number = Math.random,
): ConfettiParticle[] {
  if (colors.length === 0) {
    return [];
  }
  return Array.from({ length: count }, (_, index) => {
    const angle = random() * Math.PI * 2;
    const speed = random() * SPEED_RANGE + MIN_SPEED;
    return {
      x,
      y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed - UPWARD_KICK,
      radius: random() * RADIUS_RANGE + MIN_RADIUS,
      color: colors[index % colors.length] ?? colors[0] ?? '',
      life: 1,
    };
  });
}

/** One frame later: gravity pulls down, air slows the sideways speed, life runs out. Dead pieces are dropped. */
export function stepConfetti(particles: readonly ConfettiParticle[]): ConfettiParticle[] {
  return particles
    .map((particle) => {
      const velocityY = particle.velocityY + GRAVITY;
      return {
        ...particle,
        x: particle.x + particle.velocityX,
        y: particle.y + velocityY,
        velocityX: particle.velocityX * DRAG,
        velocityY,
        life: particle.life - LIFE_LOSS_PER_FRAME,
      };
    })
    .filter((particle) => particle.life > 0);
}

/** Paints the pieces as fading dots (the canvas is cleared first). */
export function drawConfetti(
  context: CanvasRenderingContext2D,
  particles: readonly ConfettiParticle[],
  width: number,
  height: number,
): void {
  context.clearRect(0, 0, width, height);
  for (const particle of particles) {
    context.globalAlpha = Math.max(particle.life, 0);
    context.fillStyle = particle.color;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

export type FrameScheduler = {
  request: (callback: FrameRequestCallback) => number;
  cancel: (handle: number) => void;
};

const BROWSER_FRAMES: FrameScheduler = {
  request: (callback) => window.requestAnimationFrame(callback),
  cancel: (handle) => {
    window.cancelAnimationFrame(handle);
  },
};

/**
 * Runs the burst: one step and one paint per animation frame until every piece is gone, then clears the canvas and
 * calls `onDone`. Returns a function that stops it early (component unmount).
 */
export function runConfetti(
  context: CanvasRenderingContext2D,
  particles: readonly ConfettiParticle[],
  size: { width: number; height: number },
  onDone: () => void = () => undefined,
  frames: FrameScheduler = BROWSER_FRAMES,
): () => void {
  let current = particles;
  let handle = frames.request(tick);

  function tick() {
    current = stepConfetti(current);
    if (current.length === 0) {
      context.clearRect(0, 0, size.width, size.height);
      onDone();
      return;
    }
    drawConfetti(context, current, size.width, size.height);
    handle = frames.request(tick);
  }

  return () => {
    frames.cancel(handle);
  };
}

/** CSS color variables of the confetti (index.css, @theme static); a missing variable is skipped. */
export const CONFETTI_COLOR_VARIABLES = [
  '--color-accent-pink',
  '--color-accent-violet',
  '--color-accent-cyan',
  '--color-success',
  '--color-warning',
] as const;

/** The confetti colors from the design tokens, read from the page's CSS. */
export function readConfettiColors(element: Element): string[] {
  const style = window.getComputedStyle(element);
  return CONFETTI_COLOR_VARIABLES.map((name) => style.getPropertyValue(name).trim()).filter(
    (color) => color !== '',
  );
}
