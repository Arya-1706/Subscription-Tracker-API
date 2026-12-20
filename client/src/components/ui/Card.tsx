import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface Props extends HTMLAttributes<HTMLDivElement> {}

export function Card({ className, children, ...rest }: Props) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow)]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}