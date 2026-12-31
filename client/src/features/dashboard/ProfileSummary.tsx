interface ProfileSummaryProps {
  name?: string;
  email?: string;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function ProfileSummary({
  name,
  email,
}: ProfileSummaryProps) {
  const displayName = name?.trim() || 'User';
  const initials = getInitials(displayName);

  return (
    <section className="flex items-center gap-3">
      <div
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-bold text-brand"
        aria-label={`${displayName}'s avatar`}
      >
        {initials}
      </div>

      <div className="min-w-0">
        <h3 className="truncate font-semibold text-fg">
          {displayName}
        </h3>

        <p className="truncate text-sm text-muted">
          {email || 'No email available'}
        </p>

        <p className="mt-1 text-xs text-muted">
          Tallyo account
        </p>
      </div>
    </section>
  );
}