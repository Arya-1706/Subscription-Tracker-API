import { NavLink } from 'react-router-dom';

import { useMode } from '../../app/mode';
import { cn } from '../../lib/cn';
import { NAV } from './nav';

export function MobileNav() {
  const { base } = useMode();

  const mobileNav = NAV.filter(({ to }) => to !== 'settings');

  return (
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
                'flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-xs font-medium transition-colors',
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
  );
}