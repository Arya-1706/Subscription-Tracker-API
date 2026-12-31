import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';

import { useMode } from '../../app/mode';
import { useAddSubscription } from '../../features/subscriptions/AddSubscriptionProvider';
import { cn } from '../../lib/cn';
import { NAV } from './nav';

export function MobileNav() {
  const { base } = useMode();
  const { openAdd } = useAddSubscription();

  const mobileNav = NAV.filter(({ to }) => to !== 'settings');

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="grid grid-cols-5 gap-1 px-2 py-2">
          {mobileNav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={label}
              to={to ? `${base}/${to}` : base}
              end={!to}
              className={({ isActive }) =>
                cn(
                  'flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-[10px] font-medium leading-tight transition-colors',
                  isActive
                    ? 'bg-surface-2 text-primary'
                    : 'text-muted hover:bg-surface-2',
                )
              }
            >
              <Icon className="size-5" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <button
        type="button"
        onClick={() => openAdd()}
        aria-label="Add subscription"
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-50 flex size-14 items-center justify-center rounded-full bg-brand text-white shadow-lg transition-transform hover:scale-105 hover:opacity-90 lg:hidden"
      >
        <Plus className="size-6" aria-hidden="true" />
      </button>
    </>
  );
}