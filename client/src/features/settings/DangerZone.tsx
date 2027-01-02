import { useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useAuth } from '@/context/AuthContext';
import api from '@/api/axios';

export function DangerZone() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { clearSession } = useAuth();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');

  const deleteAccount = useMutation({
    mutationFn: async () => {
      await api.delete('/users/me', {
        data: { confirm: 'DELETE' },
      });
    },

    onSuccess: () => {
      queryClient.clear();
      clearSession();

      toast.success('Your account was deleted.');
      navigate('/', { replace: true });
    },

    onError: () => {
      toast.error(
        'Unable to delete your account. Please try again.',
      );
    },
  });

  const handleDelete = () => {
    if (confirmation !== 'DELETE') return;

    deleteAccount.mutate();
  };

  const handleDialogChange = (open: boolean) => {
    setConfirmOpen(open);

    if (!open) {
      setConfirmation('');
    }
  };

  return (
    <>
      <Card className="border-danger/40">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-danger/10">
            <AlertTriangle
              className="size-5 text-danger"
              aria-hidden="true"
            />
          </div>

          <div>
            <h3 className="font-display text-lg text-danger">
              Danger zone
            </h3>
            <p className="text-sm text-muted">
              Permanently delete your account.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-danger/20 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-fg">
              Delete account
            </p>

            <p className="mt-1 text-sm text-muted">
              This action is permanent and cannot be undone.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-danger px-4 text-sm font-semibold text-danger transition hover:bg-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Delete account
          </button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={handleDialogChange}
        title="Delete your account?"
        description="This permanently deletes your account and associated data. This action cannot be undone."
        confirmLabel="Delete account"
        onConfirm={handleDelete}
        loading={deleteAccount.isPending}
        variant="danger"
        confirmDisabled={confirmation !== 'DELETE'}
      >
        <div className="mb-5 space-y-2">
          <label
            htmlFor="delete-confirmation"
            className="block text-sm font-medium text-fg"
          >
            Type DELETE to confirm
          </label>

          <input
            id="delete-confirmation"
            type="text"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder="DELETE"
            autoComplete="off"
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
          />
        </div>
      </ConfirmDialog>
    </>
  );
}