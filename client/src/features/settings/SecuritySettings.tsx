import { useState } from 'react';
import { LogOut, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';

import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

import { signOutAll } from '@/api/auth';
import { queryClient } from '@/lib/queryClient';
import { useAuth } from '@/context/AuthContext';

export function SecuritySettings() {
  const { logout } = useAuth();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOutAll = async () => {
    setIsSigningOut(true);

    try {
      await signOutAll();

      queryClient.clear();

      // Clear the current authentication state and redirect.
      await logout();

      toast.success('You have been signed out of all devices.');
    } catch {
      toast.error(
        'Unable to sign out of all devices. Please try again.',
      );
    } finally {
      setIsSigningOut(false);
      setConfirmOpen(false);
    }
  };

  return (
    <>
      <Card>
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-2">
            <ShieldAlert
              className="size-5 text-primary"
              aria-hidden="true"
            />
          </div>

          <div>
            <h3 className="font-display text-lg text-fg">
              Security
            </h3>
            <p className="text-sm text-muted">
              Manage your account sessions.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-fg">
              Sign out of all devices
            </p>

            <p className="mt-1 text-sm text-muted">
              End all active sessions associated with your account.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            disabled={isSigningOut}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-danger px-4 text-sm font-semibold text-danger transition hover:bg-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out all devices
          </button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Sign out of all devices?"
        description="This will end all active sessions, including this one. You will need to sign in again."
        confirmLabel="Sign out everywhere"
        onConfirm={handleSignOutAll}
        loading={isSigningOut}
        variant="danger"
      />
    </>
  );
}