import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import { ModeProvider, type Mode } from '../../app/mode';
import { DataProvider } from '../../features/subscriptions/data/DataProvider';
import { AddSubscriptionProvider } from '../../features/subscriptions/AddSubscriptionProvider';

import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { DemoBanner } from './DemoBanner';
import { OfflineBanner } from './OfflineBanner';
import { FloatingAddButton } from '../../features/subscriptions/AddButtons';

interface AppShellProps {
  mode: Mode;
}

export function AppShell({ mode }: AppShellProps) {
  return (
    <ModeProvider mode={mode}>
      <DataProvider>
        <AddSubscriptionProvider>
          <Frame />
        </AddSubscriptionProvider>
      </DataProvider>
    </ModeProvider>
  );
}

function Frame() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[13rem_1fr]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-fg focus:shadow-lg"
      >
        Skip to content
      </a>

      <Sidebar />

      <div className="flex min-w-0 flex-col">
        <DemoBanner />
        <OfflineBanner />

        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="min-w-0 flex-1 p-4 pb-36 outline-none lg:p-8"
        >
          <Outlet />
        </main>
      </div>

      <FloatingAddButton />
      <MobileNav />
    </div>
  );
}