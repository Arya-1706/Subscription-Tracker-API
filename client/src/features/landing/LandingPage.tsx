import { lazy, Suspense } from 'react';

import { Skeleton } from '@/components/ui/Skeleton';

import { Navbar } from './Navbar';
import { Hero } from './Hero';
import { Problem } from './Problem';
import { HowItWorks } from './HowItWorks';
import { UseCases } from './UseCases';
import { Features } from './Features';
import { Trust } from './Trust';
import { Faq } from './Faq';
import { CtaBand } from './CtaBand';
import { Footer } from './Footer';

const HeroWindows = lazy(() => import('./HeroWindows'));

export function LandingPage() {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <Navbar />

      <main>
        <Hero>
          <Suspense
            fallback={
              <Skeleton className="aspect-[16/11] w-full rounded-2xl sm:rounded-3xl" />
            }
          >
            <HeroWindows />
          </Suspense>
        </Hero>

        <Problem />
        <HowItWorks />
        <UseCases />
        <Features />
        <Trust />
        <Faq />
        <CtaBand />
      </main>

      <Footer />
    </div>
  );
}