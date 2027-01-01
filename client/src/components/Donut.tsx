interface DonutSegment {
  value: number;
  color: string;
  label: string;
}

interface DonutProps {
  segments: DonutSegment[];
  center: string;
  sub: string;
}

export function Donut({ segments, center, sub }: DonutProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const total =
    segments.reduce((sum, segment) => sum + segment.value, 0) || 1;

  const gap = segments.length > 1 ? 3 : 0;

  const arcs = segments.map((segment, index) => {
    const length = (segment.value / total) * circumference;
    const dash = Math.max(length - gap, 0);

    const offset = segments
      .slice(0, index)
      .reduce(
        (used, previous) =>
          used + (previous.value / total) * circumference,
        0,
      );

    return {
      ...segment,
      dash,
      offset,
    };
  });

  return (
    <svg
      viewBox="0 0 140 140"
      className="size-36 shrink-0"
      role="img"
      aria-label={`${center} ${sub}: ${segments
        .map((segment) => segment.label)
        .join(', ')}`}
    >
      <circle
        cx="70"
        cy="70"
        r={radius}
        fill="none"
        stroke="var(--line)"
        strokeWidth="22"
      />

      <g
        transform="rotate(-90 70 70)"
        fill="none"
        strokeWidth="22"
      >
        {arcs.map((arc) => (
          <circle
            key={arc.label}
            cx="70"
            cy="70"
            r={radius}
            stroke={arc.color}
            strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
            strokeDashoffset={-arc.offset}
          />
        ))}
      </g>

      <text
        x="70"
        y="68"
        textAnchor="middle"
        className="num fill-fg text-[15px]"
      >
        {center}
      </text>

      <text
        x="70"
        y="84"
        textAnchor="middle"
        className="fill-muted text-[10px]"
      >
        {sub}
      </text>
    </svg>
  );
}