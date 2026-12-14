import { ArrowTile, ButtonLink } from '@/components/ui/Button';
import { usePageTitle } from '@/hooks/usePageTitle';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <section className="theme-dark noise relative grid min-h-dvh place-items-center overflow-hidden bg-night px-6 pt-24 text-center text-white">
      <div className="relative flex flex-col items-center">
        <p className="text-smoke display text-[clamp(9rem,38vw,26rem)] leading-[0.8]">404</p>
        <h1 className="mt-4 display text-4xl sm:text-5xl">You skipped a beat</h1>
        <p className="mt-3 max-w-sm text-sm text-white/60">
          This page doesn’t exist (or moved). Let’s get you back to training.
        </p>
        <div className="mt-8 flex items-center">
          <ButtonLink to="/exercises" variant="inverse" size="lg">
            Explore exercises
          </ButtonLink>
          <ArrowTile className="size-13" />
        </div>
      </div>
    </section>
  );
}
