import { useTheme, type Theme } from '@/app/ThemeProvider';
import { cn } from '@/lib/cn';

const themes: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      className="inline-flex items-center gap-1 rounded-full border border-line bg-surface p-1"
      aria-label="Choose appearance"
    >
      {themes.map((item) => {
        const active = theme === item.value;

        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={active}
            onClick={() => setTheme(item.value)}
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-medium transition',
              active
                ? 'bg-brand text-on-primary'
                : 'text-muted hover:bg-surface-2'
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}