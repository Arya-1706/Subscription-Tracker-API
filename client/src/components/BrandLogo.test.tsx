import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ThemeProvider } from '@/app/ThemeProvider';
import { BrandLogo, brandColor } from './BrandLogo';

describe('brandColor', () => {
  it('falls back to text color when a brand is too dark for the dark tile', () => {
    expect(brandColor('000000', 'dark')).toBe('var(--fg)');
  });

  it('keeps a bright brand color on the light tile', () => {
    expect(brandColor('E50914', 'light')).toBe('#E50914');
  });
});

describe('BrandLogo', () => {
  it('renders a brand logo for a known preset', () => {
    render(
      <ThemeProvider>
        <BrandLogo presetKey="netflix" name="Netflix" />
      </ThemeProvider>,
    );

    expect(document.querySelector('svg path')).toBeInTheDocument();
  });

  it('renders an initial when the brand is unknown', () => {
    render(
      <ThemeProvider>
        <BrandLogo presetKey="unknown" name="Unknown Service" />
      </ThemeProvider>,
    );

    expect(screen.getByText('U')).toBeInTheDocument();
  });

  it('renders a generic icon for gym', () => {
    render(
      <ThemeProvider>
        <BrandLogo presetKey="gym" name="Gym membership" />
      </ThemeProvider>,
    );

    expect(document.querySelector('svg')).toBeInTheDocument();
  });
});