import { lazy, Suspense } from 'react';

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

import { Skeleton } from '@/components/ui/Skeleton';

const DashboardPreview = lazy(() =>
  import('./DashboardPreview').then((module) => ({
    default: module.DashboardPreview,
  })),
);

export function LandingPage() {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <Navbar />

      <main>
        <Hero />

        <section
          aria-label="Product dashboard preview"
          className="px-6 pb-20"
        >
          <div className="mx-auto min-h-[520px] w-full max-w-6xl sm:aspect-[16/10] sm:min-h-0">
            <Suspense
              fallback={
                <Skeleton className="h-full w-full rounded-2xl" />
              }
            >
              <DashboardPreview />
            </Suspense>
          </div>
        </section>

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