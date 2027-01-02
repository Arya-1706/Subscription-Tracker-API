
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { ThemeScope } from '@/app/ThemeScope';
import { cn } from '@/lib/cn';

const DESIGN_WIDTH = 1100;

interface AppWindowProps {
  theme: 'light' | 'dark';
  label: string;
  children: ReactNode;
}

export function AppWindow({
  theme,
  label,
  children,
}: AppWindowProps) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const element = box.current;

    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setScale(entry.contentRect.width / DESIGN_WIDTH);
      }
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={box}
      aria-label={label}
      className={cn(
        theme,
        'relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-line bg-bg shadow-card sm:rounded-3xl',
      )}
    >
      <ThemeScope.Provider value={theme}>
        <div
          inert
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 origin-top-left"
          style={{
            width: DESIGN_WIDTH,
            transform: `scale(${scale})`,
          }}
        >
          {children}
        </div>
      </ThemeScope.Provider>
    </div>
  );
}