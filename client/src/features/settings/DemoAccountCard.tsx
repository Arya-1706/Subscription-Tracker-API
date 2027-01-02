import { ArrowRight, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Card } from '@/components/ui/Card';

export function DemoAccountCard() {
  return (
    <Card>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <UserPlus
              className="size-5 text-primary"
              aria-hidden="true"
            />
          </div>

          <div>
            <h3 className="font-display text-lg text-fg">
              Enjoying the demo?
            </h3>

            <p className="mt-1 max-w-md text-sm text-muted">
              This is a demo account. Create a free account to keep
              your subscriptions and preferences.
            </p>
          </div>
        </div>

        <Link
          to="/sign-up"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Create free account
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}