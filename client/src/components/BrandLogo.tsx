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

// Consistent accent colours for services without generated SVG logos.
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
          fill={`#${brand.hex}`}
        >
          <path d={brand.path} />
        </svg>
      ) : Generic ? (
        <Generic
          width={inner}
          height={inner}
          strokeWidth={1.75}
          style={{
            color: GENERIC_COLORS[presetKey ?? ''] ?? 'var(--fg)',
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