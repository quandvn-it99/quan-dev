/**
 * Background of every page (prototype): three soft color glows plus three slowly floating blobs, fixed behind the
 * content. The blobs are radial gradients that only move (transform). From 768px (`md:`) they are also blurred like
 * the prototype; on phones there is no `filter: blur`, which would be redrawn on every frame (DECISIONS "Nền toàn
 * trang bằng radial-gradient"). With reduced motion they stand still.
 * Decoration only: hidden from screen readers and from the mouse.
 */
export function PageBackground() {
  return (
    <div
      aria-hidden="true"
      className="bg-page-glow pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="from-accent-pink/18 absolute -top-20 -left-15 size-85 bg-radial-[closest-side] to-transparent motion-safe:animate-float md:blur-[60px]" />
      <div className="from-accent-cyan/18 absolute -right-10 -bottom-20 size-75 bg-radial-[closest-side] to-transparent motion-safe:animate-float motion-safe:[animation-delay:-4s] md:blur-[60px]" />
      <div className="absolute top-2/5 left-[45%] size-55 bg-radial-[closest-side] from-accent-violet/18 to-transparent motion-safe:animate-float motion-safe:[animation-delay:-8s] md:blur-[60px]" />
    </div>
  );
}
