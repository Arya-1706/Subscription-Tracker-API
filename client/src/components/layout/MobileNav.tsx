import { NavLink } from 'react-router-dom';

import { useMode } from '../../app/mode';
import { cn } from '../../lib/cn';
import { NAV } from './nav';

export function MobileNav() {
  const { base } = useMode();

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-sidebar pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAV.slice(0, 5).map(({ to, label, icon: Icon }) => (
          <li key={label}>
            <NavLink
              to={to ? `${base}/${to}` : base}
              end={!to}
              className={({ isActive }) =>
                cn(
                  'flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] transition-colors',
                  isActive
                    ? 'font-semibold text-fg'
                    : 'text-muted hover:text-fg',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'grid h-7 w-12 place-items-center rounded-xl',
                      isActive && 'bg-pill',
                    )}
                  >
                    <Icon
                      className="size-5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}