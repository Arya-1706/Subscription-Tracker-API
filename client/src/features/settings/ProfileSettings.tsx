import { useState } from 'react';
import { UserRound, Save } from 'lucide-react';
import { toast } from 'sonner';

import { Card } from '@/components/ui/Card';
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
        <p className="text-sm text-muted">Loading profile...</p>
      </Card>
    );
  }

  if (isError || !user) {
    return (
      <Card>
        <p className="text-sm text-danger">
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
          <h3 className="font-semibold text-fg">Profile</h3>
          <p className="text-sm text-muted">
            Manage your personal information.
          </p>
        </div>
      </div>

      <form onSubmit={saveProfile} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="profile-name"
            className="mb-1.5 block text-sm font-medium text-fg"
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
            className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            placeholder="Enter your name"
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-1.5 block text-sm font-medium text-fg"
          >
            Email address
          </label>

          <input
            id="profile-email"
            type="email"
            value={user.email}
            readOnly
            className="w-full cursor-not-allowed rounded-xl border border-line bg-surface-2 px-4 py-3 text-muted outline-none"
          />

          <p className="mt-1.5 text-xs text-muted">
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
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="size-4" aria-hidden="true" />
          {updateProfile.isPending ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </Card>
  );
}