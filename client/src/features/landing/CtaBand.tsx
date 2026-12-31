import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/Button';

export function CtaBand() {
  return (
    <section className="px-6 py-20 sm:py-24">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-brand px-6 py-16 text-center sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-white/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 -left-20 size-72 rounded-full bg-black/10 blur-3xl" />

        <div className="relative mx-auto max-w-2xl">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-white/15 text-white">
            <Sparkles className="size-6" />
          </div>

          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to take control of your subscriptions?
          </h2>

          <p className="mt-4 leading-7 text-white/80">
            Start tracking your recurring expenses, stay ahead of renewals,
            and make every subscription count.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/demo">
              <Button
                variant="outline"
                className="h-12 border-white bg-white px-7 text-brand hover:bg-white/90"
              >
                Try the demo — no sign-up
                <ArrowRight className="size-4" />
              </Button>
            </Link>

            <a href="/api/v1/auth/google">
              <Button
                variant="ghost"
                className="h-12 border border-white/40 px-7 text-white hover:bg-white/10"
              >
                Continue with Google
              </Button>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}