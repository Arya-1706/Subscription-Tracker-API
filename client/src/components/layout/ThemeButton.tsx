import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../app/ThemeProvider';

export function ThemeButton() {
  const { resolved, setTheme } = useTheme();
  const next = resolved === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-surface shadow-card transition-colors hover:bg-surface-2"
    >
      {resolved === 'dark' ? (
        <Moon className="size-4" aria-hidden="true" />
      ) : (
        <Sun className="size-4" aria-hidden="true" />
      )}
    </button>
  );
}