import { Dumbbell, Newspaper, type LucideIcon } from 'lucide-react';

import { useResolvedTheme } from '@/app/ThemeScope';
import { BRANDS } from '@/lib/brands.generated';
import { cn } from '@/lib/cn';

const GENERIC: Record<string, LucideIcon> = {
  gym: Dumbbell,
  news: Newspaper,
};

const TILE = {
  light: '#fff9f7',
  dark: '#4a2b2e',
} as const;

const channel = (value: number) => {
  const c = value / 255;
  return c <= 0.03928
    ? c / 12.92
    : ((c + 0.055) / 1.055) ** 2.4;
};

function luminance(hex: string) {
  const value = hex.replace('#', '');

  const [r, g, b] = [0, 2, 4].map((index) =>
    channel(parseInt(value.slice(index, index + 2), 16)),
  ) as [number, number, number];

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrast = (first: string, second: string) => {
  const [high, low] = [
    luminance(first),
    luminance(second),
  ].sort((a, b) => b - a) as [number, number];

  return (high + 0.05) / (low + 0.05);
};

export const brandColor = (
  hex: string,
  theme: 'light' | 'dark',
) =>
  contrast(`#${hex}`, TILE[theme]) >= 3
    ? `#${hex}`
    : 'var(--fg)';

interface BrandLogoProps {
  presetKey?: string;
  name: string;
  size?: number;
  bare?: boolean;
  className?: string;
}

export function BrandLogo({
  presetKey,
  name,
  size = 40,
  bare = false,
  className,
}: BrandLogoProps) {
  const theme = useResolvedTheme();

  const brand = presetKey ? BRANDS[presetKey] : undefined;
  const Generic = presetKey ? GENERIC[presetKey] : undefined;

  const inner = bare ? size : Math.round(size * 0.55);

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center',
        !bare && 'rounded-full border border-line bg-tile',
        className,
      )}
      style={bare ? undefined : { width: size, height: size }}
    >
      {brand ? (
        <svg
          viewBox="0 0 24 24"
          width={inner}
          height={inner}
          fill={brandColor(brand.hex, theme)}
        >
          <path d={brand.path} />
        </svg>
      ) : Generic ? (
        <Generic
          width={inner}
          height={inner}
          strokeWidth={1.75}
        />
      ) : (
        <span
          className="font-semibold text-muted"
          style={{ fontSize: inner * 0.8 }}
        >
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </span>
  );
}