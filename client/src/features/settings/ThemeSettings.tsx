import { Monitor, Moon, Sun } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { useTheme, type Theme } from '@/app/ThemeProvider';

const THEMES: {
  value: Theme;
  label: string;
  icon: typeof Sun;
}[] = [
  {
    value: 'light',
    label: 'Light',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Dark',
    icon: Moon,
  },
  {
    value: 'system',
    label: 'System',
    icon: Monitor,
  },
];

export function ThemeSettings() {
  const { theme, setTheme } = useTheme();

  return (
    <Card>
      <div>
        <h3 className="font-display text-lg text-fg">
          Appearance
        </h3>

        <p className="mt-1 text-sm text-muted">
          Customize how Tallyo looks.
        </p>
      </div>

      <div
        className="mt-5 inline-flex w-full max-w-md rounded-full border border-line bg-surface-2 p-1"
        role="radiogroup"
        aria-label="Choose appearance"
      >
        {THEMES.map((option) => {
          const Icon = option.icon;
          const selected = theme === option.value;

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setTheme(option.value)}
              className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                selected
                  ? 'bg-pill text-fg shadow-sm'
                  : 'text-muted hover:text-fg'
              }`}
            >
              <Icon
                className="size-4 shrink-0"
                aria-hidden="true"
              />

              {option.label}
            </button>
          );
        })}
      </div>
    </Card>
  );
}