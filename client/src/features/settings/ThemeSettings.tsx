import { Monitor, Moon, Sun } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { useTheme, type Theme } from '@/app/ThemeProvider';

const THEMES: {
  value: Theme;
  label: string;
  description: string;
  icon: typeof Sun;
}[] = [
  {
    value: 'light',
    label: 'Light',
    description: 'A bright, clean appearance.',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Dark',
    description: 'A darker appearance for low-light environments.',
    icon: Moon,
  },
  {
    value: 'system',
    label: 'System',
    description: 'Automatically follow your device settings.',
    icon: Monitor,
  },
];

export function ThemeSettings() {
  const { theme, setTheme } = useTheme();

  return (
    <Card>
      <div>
        <h3 className="font-semibold text-fg">Appearance</h3>
        <p className="mt-1 text-sm text-muted">
          Customize how Tallyo looks.
        </p>
      </div>

      <div
        className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3"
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
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                selected
                  ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                  : 'border-line hover:bg-surface-2'
              }`}
            >
              <Icon
                className={`mt-0.5 size-5 shrink-0 ${
                  selected ? 'text-primary' : 'text-muted'
                }`}
                aria-hidden="true"
              />

              <div className="min-w-0">
                <p className="text-sm font-semibold text-fg">
                  {option.label}
                </p>

                <p className="mt-1 text-xs text-muted">
                  {option.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}