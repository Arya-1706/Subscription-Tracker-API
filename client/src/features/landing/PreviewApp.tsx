import { useMemo } from 'react';

import { OverviewView } from '@/features/dashboard/OverviewView';
import { demoSubscriptions } from '@/demo/demoData';
import { buildOverviewData } from '@/lib/overview';

export function PreviewApp() {
  const data = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    return buildOverviewData(demoSubscriptions(), 'INR', now);
  }, []);

  return (
    <div className="w-[1100px] bg-bg p-6 text-fg">
      <header className="mb-5">
        <h1 className="font-display text-3xl font-semibold">
          Overview
        </h1>

        <p className="mt-1 text-sm text-muted">
          Here's what's happening with your subscriptions.
        </p>
      </header>

      <OverviewView
        data={data}
        preview
        links={{
          calendar: '#',
          subscriptions: '#',
          trials: '#',
        }}
      />
    </div>
  );
}