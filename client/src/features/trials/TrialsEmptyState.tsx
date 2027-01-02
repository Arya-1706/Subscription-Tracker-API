import { CalendarCheck, Plus } from 'lucide-react';

import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface TrialsEmptyStateProps {
  onAddTrial: () => void;
}

export function TrialsEmptyState({
  onAddTrial,
}: TrialsEmptyStateProps) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <CalendarCheck
          className="size-7"
          aria-hidden="true"
        />
      </div>

      <h3 className="mt-5 font-display text-xl text-fg">
        No active free trials
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-muted">
        Keep track of your free trials, see when they end, and
        avoid unexpected subscription charges.
      </p>

      <Button
        className="mt-6"
        onClick={onAddTrial}
      >
        <Plus className="mr-2 size-4 shrink-0" />
        Add a free trial
      </Button>
    </Card>
  );
}