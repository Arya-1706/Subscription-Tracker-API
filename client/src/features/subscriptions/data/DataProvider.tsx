import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';

import { useMode } from '../../../app/mode';
import { demo } from '../../../demo/demoSource';
import { apiSource } from './apiSource';

import type { DataSource } from './source';

interface DataContextValue {
  source: DataSource;
  resetDemo: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { mode } = useMode();

  const value = useMemo<DataContextValue>(
    () => ({
      source: mode === 'demo' ? demo.source : apiSource,
      resetDemo: demo.reset,
    }),
    [mode],
  );

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useSource() {
  const context = useContext(DataContext);

  if (!context) {
    throw new Error('useSource must be used inside DataProvider');
  }

  return context.source;
}

export function useDemoReset() {
  const context = useContext(DataContext);

  if (!context) {
    throw new Error('useDemoReset must be used inside DataProvider');
  }

  return context.resetDemo;
}