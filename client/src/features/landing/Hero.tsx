import type { ReactNode } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface HeroProps {
  children: ReactNode;
}

export function Hero({ children }: HeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-backdrop px-5 py-10 sm:px-6 sm:py-14 lg:py-16">
      {/* Decorative background waves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 overflow-hidden"
      >
        <div className="absolute -bottom-24 -left-[10%] h-40 w-[65%] rotate-6 rounded-[50%] bg-primary/10" />
        <div className="absolute -bottom-28 -right-[10%] h-44 w-[70%] -rotate-6 rounded-[50%] bg-primary/10" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-8">
        {/* Left: Hero content */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm text-muted">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            Take control of your subscriptions
          </div>

          <h1 className="max-w-xl font-display text-4xl leading-[1.12] tracking-tight text-fg sm:text-5xl lg:text-[3.4rem]">
            Never pay for a forgotten subscription{' '}
            <span className="text-primary">again.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Track everything you subscribe to, understand your spending,
            and never miss a renewal.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Link
              to="/demo"
              className="inline-flex h-12 items-center gap-3 rounded-full bg-primary px-6 font-semibold text-on-primary shadow-card transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Try the demo
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <a
              href="/api/v1/auth/google"
              className="inline-flex h-12 items-center rounded-full border border-line bg-surface px-5 font-semibold text-fg transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Continue with Google
            </a>
          </div>

          <p className="mt-4 text-sm text-muted">
            Free. No card. The demo needs no account.
          </p>
        </div>

        {/* Right: Actual dashboard preview */}
        <div className="min-w-0 w-full">
          {children}
        </div>
      </div>
    </section>
  );
}