import type { HTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';

type Props = HTMLAttributes<HTMLDivElement>;

export function Card({ className, children, ...rest }: Props) {
  return (
    <div
      className={cn(
        'rounded-[1.25rem] border border-line bg-surface p-5 shadow-card',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg">{title}</h2>
      {action}
    </div>
  );
}

export function ViewAll({ to }: { to: string }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
    >
      View all
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

export function Chip({
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-chip px-2.5 py-1 text-xs font-medium text-chip-fg',
        className,
      )}
      {...rest}
    />
  );
}

export function PricePill({ children }: { children: ReactNode }) {
  return (
    <span className="whitespace-nowrap rounded-full bg-price px-3 py-1 text-sm font-medium tabular-nums">
      {children}
    </span>
  );
}