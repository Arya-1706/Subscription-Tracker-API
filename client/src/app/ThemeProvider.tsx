import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type Theme = 'light' | 'dark' | 'system';

type ResolvedTheme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  resolved: ResolvedTheme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

function readTheme(): Theme {
  try {
    const stored = localStorage.getItem('theme');

    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }

    return 'system';
  } catch {
    return 'system';
  }
}

function readResolvedTheme(): ResolvedTheme {
  return document.documentElement.classList.contains('dark')
    ? 'dark'
    : 'light';
}

export function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [resolved, setResolved] =
    useState<ResolvedTheme>(readResolvedTheme);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      '(prefers-color-scheme: dark)',
    );

    const applyTheme = () => {
      const isDark =
        theme === 'dark' ||
        (theme === 'system' && mediaQuery.matches);

      document.documentElement.classList.toggle('dark', isDark);

      setResolved(isDark ? 'dark' : 'light');
    };

    applyTheme();

    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Theme still works when localStorage is unavailable.
    }

    mediaQuery.addEventListener('change', applyTheme);

    return () => {
      mediaQuery.removeEventListener('change', applyTheme);
    };
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{ theme, resolved, setTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useTheme must be used inside ThemeProvider',
    );
  }

  return context;
}