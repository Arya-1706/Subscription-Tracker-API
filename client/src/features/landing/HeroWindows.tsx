import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

import { AppWindow } from './AppWindow';
import { PreviewApp } from './PreviewApp';

export default function HeroWindows() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const isDark = theme === 'dark';

  return (
    <div className="w-full min-w-0">
      <div className="mb-3 flex items-center justify-end">
        <button
          type="button"
          onClick={() =>
            setTheme((current) =>
              current === 'light' ? 'dark' : 'light',
            )
          }
          aria-label={`Switch dashboard preview to ${isDark ? 'light' : 'dark'} mode`}
          aria-pressed={isDark}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-fg shadow-sm transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          {isDark ? (
            <Sun className="size-4" aria-hidden="true" />
          ) : (
            <Moon className="size-4" aria-hidden="true" />
          )}

          {isDark ? 'Light' : 'Dark'}
        </button>
      </div>

      <AppWindow
        theme={theme}
        label={`Tallyo ${theme} dashboard preview`}
      >
        <PreviewApp />
      </AppWindow>
    </div>
  );
}