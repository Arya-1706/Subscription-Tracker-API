import { createContext, useContext } from 'react';
import { useTheme } from './ThemeProvider';

/**
 * Allows a preview component to use its own theme,
 * independently of the overall application theme.
 */
export const ThemeScope = createContext<'light' | 'dark' | null>(
  null,
);

export function useResolvedTheme() {
  const scoped = useContext(ThemeScope);
  const { resolved } = useTheme();

  return scoped ?? resolved;
}