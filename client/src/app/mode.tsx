import {
  createContext,
  useContext,
  type ReactNode,
} from 'react';

export type Mode = 'app' | 'demo';

interface ModeContextValue {
  mode: Mode;
  base: string;
}

const ModeContext = createContext<ModeContextValue | null>(null);

export function ModeProvider({
  mode,
  children,
}: {
  mode: Mode;
  children: ReactNode;
}) {
  const base = mode === 'app' ? '/app' : '/demo';

  return (
    <ModeContext.Provider value={{ mode, base }}>
      {children}
    </ModeContext.Provider>
  );
}

export function useMode() {
  const context = useContext(ModeContext);

  if (!context) {
    throw new Error('useMode must be used inside ModeProvider');
  }

  return context;
}