import { useState } from 'react';
import {
  ChevronDown,
  LogOut,
  Search,
  Settings,
  UserRound,
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useLocation, useNavigate } from 'react-router-dom';

import { useMode } from '../../app/mode';
import { ThemeToggle } from '../ui/ThemeToggle';
import { Button } from '../ui/Button';
import { useUser, useSignOut } from '../../features/auth/useAuth';

const titles: Record<string, string> = {
  '/app': 'Dashboard',
  '/app/subscriptions': 'Subscriptions',
  '/app/calendar': 'Calendar',
  '/app/budget': 'Budget',
  '/app/trials': 'Free trials',
  '/app/settings': 'Settings',
  '/demo': 'Dashboard',
  '/demo/subscriptions': 'Subscriptions',
  '/demo/calendar': 'Calendar',
  '/demo/budget': 'Budget',
  '/demo/trials': 'Free trials',
  '/demo/settings': 'Settings',
};

export function TopBar() {
  const { base, mode } = useMode();
  const location = useLocation();
  const navigate = useNavigate();

  const { data: user } = useUser();
  const signOutMutation = useSignOut();

  const [search, setSearch] = useState(
    new URLSearchParams(location.search).get('q') ?? '',
  );

  const title = titles[location.pathname] ?? 'Tallyo';

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = search.trim();

    navigate(
      query
        ? `${base}/subscriptions?q=${encodeURIComponent(query)}`
        : `${base}/subscriptions`,
    );
  };

  const handleSignOut = () => {
    signOutMutation.mutate(undefined, {
      onSuccess: () => navigate('/sign-in', { replace: true }),
    });
  };

  const searchForm = (
    <form
      onSubmit={handleSearch}
      role="search"
      className="relative w-full sm:w-auto"
    >
      <Search
        size={16}
        aria-hidden="true"
        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
      />

      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search subscriptions..."
        aria-label="Search subscriptions"
        className="h-10 w-full rounded-full border border-line bg-surface pl-9 pr-3 text-sm text-fg outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ring sm:w-64"
      />
    </form>
  );

  const accountMenu = mode === 'demo' ? (
    <Button onClick={() => navigate('/sign-up')}>
      Sign up
    </Button>
  ) : (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="Account menu"
          className="flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-3 text-sm text-fg hover:bg-surface-2"
        >
          <UserRound size={17} aria-hidden="true" />
          <span className="hidden max-w-28 truncate sm:inline">
            {user?.name ?? 'Account'}
          </span>
          <ChevronDown size={15} aria-hidden="true" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-48 rounded-xl border border-line bg-surface p-2 shadow-xl"
        >
          <div className="border-b border-line px-3 py-2">
            <p className="text-sm font-medium text-fg">
              {user?.name}
            </p>
            <p className="truncate text-xs text-muted">
              {user?.email}
            </p>
          </div>

          <DropdownMenu.Item
            onSelect={() => navigate(`${base}/settings`)}
            className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-fg outline-none hover:bg-surface-2"
          >
            <Settings size={16} aria-hidden="true" />
            Settings
          </DropdownMenu.Item>

          <DropdownMenu.Separator className="my-1 h-px bg-line" />

          <DropdownMenu.Item
            disabled={signOutMutation.isPending}
            onSelect={handleSignOut}
            className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger outline-none hover:bg-surface-2 data-disabled:opacity-50"
          >
            <LogOut size={16} aria-hidden="true" />
            {signOutMutation.isPending ? 'Signing out...' : 'Sign out'}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur lg:px-8 lg:py-4">
      {/* Mobile layout */}
      <div className="space-y-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <h1 className="min-w-0 truncate text-xl font-semibold text-fg">
            {title}
          </h1>

          <div className="w-1/2 min-w-0 max-w-56">
            {searchForm}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <ThemeToggle />
          {accountMenu}
        </div>
      </div>

      {/* Desktop layout */}
      <div className="hidden items-center justify-between gap-4 lg:flex">
        <h1 className="text-xl font-semibold text-fg">
          {title}
        </h1>

        <div className="flex items-center gap-3">
          {searchForm}
          <ThemeToggle />
          {accountMenu}
        </div>
      </div>
    </header>
  );
}