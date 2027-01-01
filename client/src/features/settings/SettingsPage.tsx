import { PageHeader } from '@/components/layout/PageHeader';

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
    <>
      <PageHeader
        title="Settings"
        subtitle="Your profile and preferences."
      />

      <div className="space-y-6">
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
    </>
  );
}