import { Link } from 'react-router-dom';

import tallyoLogo from '@/assets/tallyo-logo.png';

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface px-6 py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/"
            aria-label="Tallyo home"
            className="inline-flex items-center rounded-xl bg-white px-2 py-1"
          >
            <img
              src={tallyoLogo}
              alt="Tallyo"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <p className="mt-2 text-sm text-muted">
            Keep track. Stay in control.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap items-center gap-6 text-sm">
            <li>
              <Link
                to="/privacy"
                className="text-muted transition hover:text-fg"
              >
                Privacy
              </Link>
            </li>

            <li>
              <Link
                to="/terms"
                className="text-muted transition hover:text-fg"
              >
                Terms
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="mx-auto mt-8 max-w-7xl border-t border-line pt-6">
        <p className="text-xs text-muted">
          © {new Date().getFullYear()} Tallyo. All rights reserved.
        </p>
        <p className="mt-3 max-w-3xl text-xs leading-5 text-muted">
          Tallyo is an independent subscription management tool. All third-party
          product names, logos and trademarks belong to their respective owners.
          Their use does not imply endorsement or affiliation.
        </p>
      </div>
    </footer>
  );
}