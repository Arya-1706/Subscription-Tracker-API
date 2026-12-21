import { Link } from 'react-router-dom';
import { useMode } from '../../app/mode';

export function DemoBanner() {
  const { mode } = useMode();

  if (mode !== 'demo') return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-b border-line bg-surface-2 px-4 py-2 text-center text-sm">
      <span className="font-medium text-fg">
        Demo mode:
      </span>

      <span className="text-muted">
        Sample data, nothing is saved.
      </span>

      <Link
        to="/sign-up"
        className="font-semibold text-primary underline underline-offset-2"
      >
        Create your free account
      </Link>
    </div>
  );
}