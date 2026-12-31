import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import { useMode } from '../../app/mode';
import { useDemoReset } from '../../features/subscriptions/data/DataProvider';

export function DemoBanner() {
  const { mode } = useMode();
  const resetDemo = useDemoReset();
  const queryClient = useQueryClient();

  if (mode !== 'demo') return null;

  const handleReset = () => {
    resetDemo();

    queryClient.invalidateQueries({
      queryKey: ['demo'],
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-b border-line bg-surface-2 px-4 py-2 text-center text-sm">
      <span className="font-medium text-fg">
        Demo mode:
      </span>

      <span className="text-muted">
        Sample data, nothing is saved.
      </span>

      <button
        type="button"
        onClick={handleReset}
        className="font-semibold text-primary underline underline-offset-2"
      >
        Reset demo
      </button>

      <span className="text-muted">·</span>

      <Link
        to="/sign-up"
        className="font-semibold text-primary underline underline-offset-2"
      >
        Create your free account
      </Link>
    </div>
  );
}