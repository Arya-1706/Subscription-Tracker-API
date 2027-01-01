import { Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { useMode } from '../../app/mode';
import { AddButton } from '../../features/subscriptions/AddButtons';
import { ThemeButton } from './ThemeButton';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: PageHeaderProps) {
  const { base } = useMode();

  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl lg:text-4xl">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-muted">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {actions}

        <AddButton className="hidden lg:inline-flex" />

        <Link
          to={`${base}/settings`}
          aria-label="Settings"
          className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-surface shadow-card transition-colors hover:bg-surface-2 lg:hidden"
        >
          <Settings className="size-4" aria-hidden="true" />
        </Link>

        <ThemeButton />
      </div>
    </header>
  );
}