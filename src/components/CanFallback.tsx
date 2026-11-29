// Lightweight flat can for phones without WebGL or users who prefer reduced motion.
export function CanFallback() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny static asset, no optimisation needed
    <img
      src="/can-front.jpg"
      alt="The Zodiac Punch can: one design for all 12 signs"
      className="mx-auto h-full max-h-[460px] w-auto rounded-[28px] object-contain"
    />
  );
}
