import { useState } from 'react';
import { UserRound, Save } from 'lucide-react';
import { toast } from 'sonner';

import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useProfile,
  useSubscriptionActions,
} from '../subscriptions/data/hooks';

export function ProfileSettings() {
  const { user, isLoading, isError } = useProfile();
  const { updateProfile } = useSubscriptionActions();

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [error, setError] = useState('');

  const name = nameDraft ?? user?.name ?? '';

  const saveProfile = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError('');

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('Name cannot be empty.');
      return;
    }

    try {
      await updateProfile.mutateAsync({
        name: trimmedName,
      });

      setNameDraft(null);
      toast.success('Profile updated successfully.');
    } catch {
      setError('Unable to update your profile. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <Card>
        <div className="space-y-4">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </Card>
    );
  }

  if (isError || !user) {
    return (
      <Card>
        <p className="text-sm text-danger" role="alert">
          Couldn't load your profile. Please try again.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-surface-2">
          <UserRound
            className="size-5 text-primary"
            aria-hidden="true"
          />
        </div>

        <div>
          <h3 className="font-display text-lg text-fg">
            Profile
          </h3>
          <p className="text-sm text-muted">
            Manage your personal information.
          </p>
        </div>
      </div>

      <form onSubmit={saveProfile} className="mt-5 space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="profile-name"
            className="block text-sm font-medium text-fg"
          >
            Full name
          </label>

          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(event) => setNameDraft(event.target.value)}
            maxLength={100}
            autoComplete="name"
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg outline-none transition placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="Enter your name"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="profile-email"
            className="block text-sm font-medium text-fg"
          >
            Email address
          </label>

          <input
            id="profile-email"
            type="email"
            value={user.email}
            readOnly
            className="h-11 w-full cursor-not-allowed rounded-xl border border-line bg-surface-2 px-3 text-sm text-muted outline-none"
          />

          <p className="text-xs text-muted">
            Your email address cannot be changed here.
          </p>
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={
            updateProfile.isPending ||
            name.trim() === user.name
          }
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="size-4" aria-hidden="true" />
          {updateProfile.isPending ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </Card>
  );
}