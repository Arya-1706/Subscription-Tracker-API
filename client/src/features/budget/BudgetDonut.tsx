interface BudgetDonutProps {
  percent: number;
  level: 'none' | 'ok' | 'warning' | 'over';
}

export function BudgetDonut({
  percent,
  level,
}: BudgetDonutProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const shown = Math.min(Math.max(percent, 0), 100);

  const color = {
    none: 'var(--line)',
    ok: 'var(--primary)',
    warning: 'var(--warn)',
    over: 'var(--danger)',
  }[level];

  return (
    <svg
      viewBox="0 0 128 128"
      className="size-36 shrink-0"
      role="img"
      aria-label={
        level === 'none'
          ? 'No budget set'
          : `${percent} percent of your monthly budget used`
      }
    >
      {/* Remaining budget */}
      <circle
        cx="64"
        cy="64"
        r={radius}
        fill="none"
        stroke="var(--line)"
        strokeWidth="12"
      />

      {/* Spent budget */}
      <circle
        cx="64"
        cy="64"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - shown / 100)}
        transform="rotate(-90 64 64)"
        className="transition-[stroke-dashoffset] duration-700"
      />

      {/* Percentage */}
      <text
        x="64"
        y="70"
        textAnchor="middle"
        className="fill-fg text-2xl font-semibold tabular-nums"
      >
        {level === 'none' ? '--' : `${percent}%`}
      </text>
    </svg>
  );
}