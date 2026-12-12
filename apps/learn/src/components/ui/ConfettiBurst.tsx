import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createConfettiBurst, readConfettiColors, runConfetti } from '../../lib/confetti';

// Prototype: 100 pieces from the middle of the screen, a third of the way down.
const PIECE_COUNT = 100;

/**
 * Celebration when something is finished (flashcard session complete): one burst of confetti on a canvas over the
 * whole window, fired once when the component mounts. The canvas lets clicks through and is hidden from screen
 * readers (the finished screen already says it in words). Nothing at all with reduced motion.
 */
export function ConfettiBurst() {
  const shouldReduceMotion = useReducedMotion() === true;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (shouldReduceMotion || !canvas) {
      return;
    }
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    // Sharp on high-density screens: draw at device pixels, think in CSS pixels.
    const pixelRatio = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.scale(pixelRatio, pixelRatio);

    const particles = createConfettiBurst(
      width / 2,
      height / 3,
      PIECE_COUNT,
      readConfettiColors(document.documentElement),
    );
    return runConfetti(context, particles, { width, height }, () => {
      setIsDone(true);
    });
  }, [shouldReduceMotion]);

  if (shouldReduceMotion || isDone) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 size-full"
    />
  );
}
