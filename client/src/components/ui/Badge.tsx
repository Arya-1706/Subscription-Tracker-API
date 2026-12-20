import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface Props extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

const styles = {
  default: 'bg-surface-2 text-muted',
  success: 'bg-ok/10 text-ok',
  warning: 'bg-warn/10 text-warn',
  danger: 'bg-danger/10 text-danger',
};

export function Badge({
  variant = 'default',
  className,
  children,
  ...rest
}: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
        styles[variant],
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}