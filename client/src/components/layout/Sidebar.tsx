 import { Link, NavLink } from 'react-router-dom';

import { useMode } from '../../app/mode';
import { useAddSubscription } from '../../features/subscriptions/AddSubscriptionProvider';
import { cn } from '../../lib/cn';
import { Button } from '../ui/Button';
import { NAV } from './nav';

import tallyoLogo from '@/assets/tallyo-logo.png';

export function Sidebar() {
  const { base, mode } = useMode();
  const { openAdd } = useAddSubscription();

  return (
    <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-line bg-surface p-5 lg:flex">
      <div className="grid gap-3">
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

        <Button type="button" onClick={() => openAdd()} className="w-full">
          + Add Subscription
        </Button>
      </div>

      <nav aria-label="Main navigation" className="grid gap-1">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={label}
            to={to ? `${base}/${to}` : base}
            end={!to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand shadow-sm'
                  : 'text-muted hover:bg-surface-2 hover:text-fg',
              )
            }
          >
            <Icon className="size-5" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-2xl bg-surface-2 p-4 text-sm">
        {mode === 'demo' ? (
          <>
            <p className="font-medium text-fg">
              You are exploring a demo
            </p>
            <p className="mb-3 mt-1 text-muted">
              Sign up free to save your own data.
            </p>
            <Link
              to="/sign-up"
              className="font-medium text-primary underline"
            >
              Create account
            </Link>
          </>
        ) : (
          <>
            <p className="font-medium text-fg">Tip</p>
            <p className="mt-1 text-muted">
              Set a monthly budget to get an alert when you go over it.
            </p>
          </>
        )}
      </div>
    </aside>
  );
}