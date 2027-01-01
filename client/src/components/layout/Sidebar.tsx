import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Settings } from 'lucide-react';

import { useMode } from '../../app/mode';
import { useUser, useSignOut } from '../../features/auth/useAuth';
import { cn } from '../../lib/cn';
import { NAV } from './nav';

import tallyoLogo from '@/assets/tallyo-logo.png';

export function Sidebar() {
  const { base, mode } = useMode();
  const { data: user } = useUser();
  const navigate = useNavigate();
  const signOutMutation = useSignOut();

  const name = mode === 'demo' ? 'Demo User' : user?.name ?? 'Account';
  const email = mode === 'demo' ? 'Demo mode' : user?.email ?? '';

  const handleSignOut = () => {
    signOutMutation.mutate(undefined, {
      onSuccess: () => navigate('/sign-in', { replace: true }),
    });
  };

  const navigation = NAV.filter(({ label }) => label !== 'Settings');

  return (
    <aside className="sticky top-0 hidden h-dvh flex-col gap-8 border-r border-line bg-sidebar p-4 lg:flex">
      {/* Brand */}
      <Link
        to="/"
        aria-label="Tallyo home"
        className="flex w-fit items-center rounded-xl bg-white px-2 py-1"
      >
        <img
          src={tallyoLogo}
          alt="Tallyo"
          className="h-10 w-auto object-contain"
        />
      </Link>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="grid gap-1">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={label}
            to={to ? `${base}/${to}` : base}
            end={!to}
            className={({ isActive }) =>
              cn(
                'flex h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors',
                isActive
                  ? 'bg-pill font-semibold text-fg'
                  : 'text-muted hover:bg-surface-2 hover:text-fg',
              )
            }
          >
            <Icon
              className="size-5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Account card */}
      <div className="mt-auto rounded-2xl border border-line bg-surface p-3 shadow-card">
        {/* User information */}
        <div className="flex items-center gap-3 pb-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-pill font-semibold text-fg"
          >
            {name.charAt(0).toUpperCase()}
          </span>

          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-fg">
              {name}
            </span>
            <span className="block truncate text-xs text-muted">
              {mode === 'demo' ? 'Demo mode' : email}
            </span>
          </span>
        </div>

        <div className="border-t border-line pt-2">
          <Link
            to={`${base}/settings`}
            className="flex h-9 items-center gap-3 rounded-lg px-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <Settings className="size-4" aria-hidden="true" />
            Settings
          </Link>

          {mode === 'demo' ? (
            <Link
              to="/sign-up"
              className="flex h-9 items-center gap-3 rounded-lg px-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign up
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signOutMutation.isPending}
              className="flex h-9 w-full items-center gap-3 rounded-lg px-2 text-sm text-danger transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut className="size-4" aria-hidden="true" />
              {signOutMutation.isPending ? 'Signing out...' : 'Sign out'}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}