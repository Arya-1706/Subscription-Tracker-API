import { Mail, ShieldCheck } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useProfile } from '../subscriptions/data/hooks';

const PROVIDER_LABELS: Record<string, string> = {
  email: 'Email and password',
  google: 'Google',
  github: 'GitHub',
};

export function SignInMethods() {
  const { user, isLoading, isError } = useProfile();

  if (isLoading) {
    return (
      <Card>
        <div className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>
      </Card>
    );
  }

  if (isError || !user) {
    return (
      <Card>
        <p className="text-sm text-danger" role="alert">
          Couldn't load your sign-in methods.
        </p>
      </Card>
    );
  }

  const providers = user.providers ?? [];

  return (
    <Card>
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-2">
          <ShieldCheck
            className="size-5 text-primary"
            aria-hidden="true"
          />
        </div>

        <div>
          <h3 className="font-display text-lg text-fg">
            Sign-in methods
          </h3>
          <p className="text-sm text-muted">
            Authentication methods connected to your account.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {providers.length > 0 ? (
          providers.map((provider) => (
            <div
              key={provider}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3 sm:p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Mail
                  className="size-5 shrink-0 text-muted"
                  aria-hidden="true"
                />

                <span className="text-sm font-medium text-fg">
                  {PROVIDER_LABELS[provider] ?? provider}
                </span>
              </div>

              <span className="shrink-0 rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-muted">
                Connected
              </span>
            </div>
          ))
        ) : (
          <p className="rounded-xl bg-surface-2 p-4 text-sm text-muted">
            No sign-in methods are currently listed.
          </p>
        )}
      </div>
    </Card>
  );
}