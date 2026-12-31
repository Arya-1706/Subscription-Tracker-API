import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';

import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/Button';
import tallyoLogo from '@/assets/tallyo-logo.png';

const navLinks = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'FAQ', href: '#faq' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6"
      >
        <Link
          to="/"
          onClick={closeMenu}
          aria-label="Tallyo home"
          className="flex shrink-0 items-center rounded-xl bg-white px-2 py-1"
        >
          <img
            src={tallyoLogo}
            alt="Tallyo"
            className="h-9 w-auto object-contain sm:h-10"
          />
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted transition hover:text-fg"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden shrink-0 items-center gap-3 md:flex">
          <ThemeToggle />

          <Link to="/demo">
            <Button variant="outline">Try the demo</Button>
          </Link>

          <Link to="/sign-in">
            <Button>Sign in</Button>
          </Link>
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          <Link to="/sign-in">
            <Button className="px-4">Sign in</Button>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={
              menuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="flex size-10 items-center justify-center rounded-full border border-line text-fg transition hover:bg-surface-2"
          >
            {menuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div
            id="mobile-navigation"
            className="absolute left-0 right-0 top-full border-b border-line bg-bg p-5 shadow-lg md:hidden"
          >
            <div className="flex flex-col gap-4">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="text-sm font-medium text-muted transition hover:text-fg"
                >
                  {item.label}
                </a>
              ))}

              <div className="border-t border-line pt-4">
                <p className="mb-3 text-xs font-medium text-muted">
                  Appearance
                </p>
                <ThemeToggle />
              </div>

              <Link to="/demo" onClick={closeMenu}>
                <Button variant="outline" className="w-full">
                  Try the demo
                </Button>
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}