import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const Field = forwardRef<HTMLInputElement, Props>(
  function Field({ label, error, hint, className, id, ...rest }, ref) {
    const auto = useId();
    const inputId = id ?? auto;
    const note = inputId + '-note';

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-fg"
        >
          {label}
        </label>

        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? note : undefined}
          className={cn(
            'h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-muted outline-none transition-colors',
            'focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20',
            error && 'border-danger focus-visible:border-danger focus-visible:ring-danger/20',
            className
          )}
          {...rest}
        />

        {(error || hint) && (
          <p
            id={note}
            role={error ? 'alert' : undefined}
            className={cn(
              'text-xs',
              error ? 'text-danger' : 'text-muted'
            )}
          >
            {error ?? hint}
          </p>
        )}
      </div>
    );
  }
);