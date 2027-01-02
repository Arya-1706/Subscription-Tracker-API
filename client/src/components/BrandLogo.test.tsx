import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ThemeProvider } from '@/app/ThemeProvider';
import { BrandLogo } from './BrandLogo';

describe('BrandLogo', () => {
  it('renders an official brand logo for a known preset', () => {
    const { container } = render(
      <ThemeProvider>
        <BrandLogo presetKey="netflix" name="Netflix" />
      </ThemeProvider>,
    );

    const svg = container.querySelector('svg');

    expect(svg).toBeInTheDocument();
    expect(svg?.querySelector('path')).toBeInTheDocument();
    expect(svg).toHaveAttribute('fill');
    expect(svg?.getAttribute('fill')).toMatch(/^#[0-9a-fA-F]{6}$/);
  });

  it('renders an initial when the brand is unknown', () => {
    render(
      <ThemeProvider>
        <BrandLogo presetKey="unknown" name="Unknown Service" />
      </ThemeProvider>,
    );

    expect(screen.getByText('U')).toBeInTheDocument();
  });

  it('renders a generic icon for gym with its accent colour', () => {
    const { container } = render(
      <ThemeProvider>
        <BrandLogo presetKey="gym" name="Gym membership" />
      </ThemeProvider>,
    );

    const svg = container.querySelector('svg');

    expect(svg).toBeInTheDocument();
    expect(svg).toHaveStyle({ color: '#E07A3F' });
  });

  it('renders a generic icon for services without generated logos', () => {
    const { container } = render(
      <ThemeProvider>
        <BrandLogo presetKey="chatgpt" name="ChatGPT Plus" />
      </ThemeProvider>,
    );

    const svg = container.querySelector('svg');

    expect(svg).toBeInTheDocument();
    expect(svg).toHaveStyle({ color: '#10A37F' });
  });
});