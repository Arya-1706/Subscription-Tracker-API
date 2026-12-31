import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 py-20 sm:py-28">
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 size-[500px] -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" />

      <div className="mx-auto max-w-5xl text-center">
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm text-muted">
          <Sparkles className="size-4 text-brand" />
          Take control of your subscriptions
        </div>

        <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-tight tracking-tight text-fg sm:text-5xl lg:text-7xl">
          Never pay for a forgotten subscription{' '}
          <span className="text-brand">again.</span>
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-muted sm:text-lg">
          Track everything you subscribe to, see what it really costs,
          and get a reminder before it renews or a free trial ends.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/demo"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-7 font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Try the demo — no sign-up
            <ArrowRight className="size-4" />
          </Link>

          <a
            href="/api/v1/auth/google"
            className="inline-flex h-12 items-center justify-center rounded-xl border border-line bg-surface px-7 font-semibold text-fg transition hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Continue with Google
          </a>
        </div>

        <p className="mt-5 text-sm text-muted">
          Free. No card. The demo needs no account.
        </p>
      </div>
    </section>
  );
}