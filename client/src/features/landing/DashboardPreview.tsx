import { useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { money } from '@/lib/format';
import { summarize } from '@/lib/calc';

import { demoSubscriptions } from '@/demo/demoData';
import ProjectionChart from '@/features/dashboard/ProjectionChart';

export function DashboardPreview() {
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>(
    'light',
  );

  const summary = useMemo(() => {
    const subscriptions = demoSubscriptions().map((sub) => ({
      ...sub,
      startDate: new Date(sub.startDate),
      renewalDate: new Date(sub.renewalDate),
    }));

    return summarize(subscriptions, 'INR');
  }, []);

  const stats = [
    {
      label: 'Active subscriptions',
      value: String(summary.activeCount),
    },
    {
      label: 'Monthly spending',
      value: money(summary.monthlyTotal, summary.currency),
    },
    {
      label: 'Yearly spending',
      value: money(summary.yearlyTotal, summary.currency),
    },
    {
      label: 'Active free trials',
      value: String(summary.trialCount),
    },
  ];

  const isDark = previewTheme === 'dark';

  return (
    <section
      aria-label="Dashboard preview"
      className={`mx-auto w-full max-w-6xl rounded-2xl border border-line p-4 transition-colors sm:p-6 ${
        isDark ? 'dark bg-bg text-fg' : 'bg-bg text-fg'
      }`}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-fg">
            Your subscription overview
          </p>
          <p className="mt-1 text-xs text-muted">
            A glimpse of your dashboard
          </p>
        </div>

        <div
          role="group"
          className="inline-flex items-center gap-1 rounded-full border border-line bg-surface p-1"
          aria-label="Dashboard preview theme"
        >
          <Button
            variant={!isDark ? 'primary' : 'ghost'}
            onClick={() => setPreviewTheme('light')}
            aria-pressed={!isDark}
            aria-label="Light preview theme"
            className="size-8 !h-8 !w-8 !p-0"
          >
            <Sun className="size-4" />
          </Button>

          <Button
            variant={isDark ? 'primary' : 'ghost'}
            onClick={() => setPreviewTheme('dark')}
            aria-pressed={isDark}
            aria-label="Dark preview theme"
            className="size-8 !h-8 !w-8 !p-0"
          >
            <Moon className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <p className="text-sm text-muted">{stat.label}</p>
            <p className="mt-3 text-2xl font-bold text-fg">
              {stat.value}
            </p>
          </Card>
        ))}
      </div>

      <Card className="mt-4">
        <ProjectionChart
          data={summary.projection}
          currency={summary.currency}
        />
      </Card>
    </section>
  );
}