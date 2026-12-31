import { money } from '@/lib/format';

interface BudgetRingProps {
  spent: number;
  budget: number;
  percent: number;
  level: 'none' | 'ok' | 'warning' | 'over';
  currency: string;
}

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const LEVEL_STYLES = {
  ok: 'text-chart-2',
  warning: 'text-warning',
  over: 'text-danger',
  none: 'text-muted',
} as const;

export default function BudgetRing({
  spent,
  budget,
  percent,
  level,
  currency,
}: BudgetRingProps) {
  const progress = Math.min(Math.max(percent, 0), 100);
  const offset =
    CIRCUMFERENCE - (progress / 100) * CIRCUMFERENCE;

  return (
    <figure className="flex flex-col items-center">
      <figcaption className="sr-only">
        Monthly budget utilization
      </figcaption>

      <div className="relative size-36">
        <svg
          viewBox="0 0 128 128"
          className="size-full -rotate-90"
          role="img"
          aria-label={`${percent}% of monthly budget used`}
        >
          <circle
            cx="64"
            cy="64"
            r={RADIUS}
            fill="none"
            stroke="var(--surface-2)"
            strokeWidth="12"
          />

          <circle
            cx="64"
            cy="64"
            r={RADIUS}
            fill="none"
            stroke={
              level === 'over'
                ? 'var(--danger)'
                : level === 'warning'
                  ? 'var(--warning)'
                  : 'var(--chart-2)'
            }
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold ${LEVEL_STYLES[level]}`}>
            {percent}%
          </span>

          <span className="text-xs text-muted">
            used
          </span>
        </div>
      </div>

      <div className="mt-4 w-full space-y-2 text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted">Spent</span>
          <span className="font-medium text-fg">
            {money(spent, currency)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-muted">Budget</span>
          <span className="font-medium text-fg">
            {money(budget, currency)}
          </span>
        </div>

        <p
          className={`pt-2 text-center text-xs font-medium ${LEVEL_STYLES[level]}`}
        >
          {level === 'over'
            ? 'You are over your monthly budget.'
            : level === 'warning'
              ? 'You are approaching your budget limit.'
              : level === 'ok'
                ? 'Your spending is within budget.'
                : 'Set a budget to track your spending.'}
        </p>
      </div>
    </figure>
  );
}