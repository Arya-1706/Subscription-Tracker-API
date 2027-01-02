import {
  Dumbbell,
  Newspaper,
  BrainCircuit,
  Video,
  Palette,
  BriefcaseBusiness,
  Gamepad2,
  MonitorSmartphone,
  type LucideIcon,
} from 'lucide-react';

import { BRANDS } from '@/lib/brands.generated';
import { cn } from '@/lib/cn';
import { useResolvedTheme } from '@/app/ThemeScope';

const GENERIC: Record<string, LucideIcon> = {
  gym: Dumbbell,
  news: Newspaper,
  prime: Video,
  hotstar: Video,
  chatgpt: BrainCircuit,
  canva: Palette,
  office: MonitorSmartphone,
  linkedin: BriefcaseBusiness,
  gamepass: Gamepad2,
};

const GENERIC_COLORS: Record<string, string> = {
  gym: '#E07A3F',
  news: '#64748B',
  prime: '#00A8E0',
  hotstar: '#7B2FF7',
  chatgpt: '#10A37F',
  canva: '#00C4CC',
  office: '#D83B01',
  linkedin: '#0A66C2',
  gamepass: '#107C10',
};

function channel(value: number) {
  const normalized = value / 255;

  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  const value = hex.replace('#', '');

  const [r, g, b] = [0, 2, 4].map((index) =>
    channel(parseInt(value.slice(index, index + 2), 16)),
  ) as [number, number, number];

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function brandColor(hex: string, theme: 'light' | 'dark') {
  const color = `#${hex}`;
  const brightness = luminance(color);

  // Keep dark logos visible on dark tiles.
  if (theme === 'dark' && brightness < 0.08) {
    return 'var(--fg)';
  }

  // Keep very pale logos visible on light tiles.
  if (theme === 'light' && brightness > 0.85) {
    return 'var(--fg)';
  }

  return color;
}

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
          style={{
            color: GENERIC_COLORS[presetKey!] ?? 'currentColor',
          }}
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