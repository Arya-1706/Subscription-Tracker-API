import { Inbox, RefreshCw, TriangleAlert } from 'lucide-react';

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Inbox size={22} aria-hidden="true" />
      </div>

      <h3 className="font-display text-lg font-semibold text-fg">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm text-muted">
        {description}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this information. Please try again.',
  requestId,
  onRetry,
}: {
  title?: string;
  description?: string;
  requestId?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-line bg-surface px-6 py-10 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
        <TriangleAlert size={22} aria-hidden="true" />
      </div>

      <h3 className="font-display text-lg font-semibold text-fg">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm text-muted">
        {description}
      </p>

      {requestId && (
        <p className="mt-3 text-xs text-muted">
          Reference: <span className="font-mono">{requestId}</span>
        </p>
      )}

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-fg transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RefreshCw size={15} aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}