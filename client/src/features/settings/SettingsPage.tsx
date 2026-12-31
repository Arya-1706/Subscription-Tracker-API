import { ProfileSettings } from './ProfileSettings';
import { CurrencySettings } from './CurrencySettings';
import { ThemeSettings } from './ThemeSettings';
import { SignInMethods } from './SignInMethods';
import { SecuritySettings } from './SecuritySettings';
import { DangerZone } from './DangerZone';
import { DemoAccountCard } from './DemoAccountCard';

import { useMode } from '@/app/mode';

export function SettingsPage() {
  const { mode } = useMode();
  const isDemo = mode === 'demo';

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted">
        Manage your profile, preferences, appearance and account security.
      </p>

      {/* Profile */}
      <ProfileSettings />

      {/* Preferences */}
      <CurrencySettings />

      {/* Appearance */}
      <ThemeSettings />

      {/* Connected accounts */}
      <SignInMethods />

      {isDemo ? (
        <DemoAccountCard />
      ) : (
        <>
          {/* Security */}
          <SecuritySettings />

          {/* Account deletion */}
          <DangerZone />
        </>
      )}
    </div>
  );
}