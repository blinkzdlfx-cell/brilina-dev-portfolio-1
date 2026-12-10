import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { usePublicSite } from '../../hooks/usePublicSite';
import { cn } from '../../lib/utils';
import { ThemeToggle } from '../shared/ThemeToggle';
import { Button } from '../ui/button';

export function SiteHeader() {
  const { site } = usePublicSite();
  const [mobileOpen, setMobileOpen] = useState(false);

  const brandName = site?.settings.brandName || 'Brilina Dev';
  const navLabels = site?.settings.navLabels || {
    home: 'Home',
    projects: 'Projects',
    about: 'About',
    services: 'Services',
    contact: 'Contact',
  };

  const navItems = [
    { to: '/', label: navLabels.home },
    { to: '/projects', label: navLabels.projects },
    { to: '/about', label: navLabels.about },
    { to: '/services', label: navLabels.services },
    { to: '/contact', label: navLabels.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--surface-glass)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-sm"
        >
          {brandName}
        </Link>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2',
                  isActive
                    ? 'text-[var(--text-primary)] border-[var(--accent)]'
                    : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text-primary)]'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action (desktop) + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Button asChild size="sm" className="hidden md:inline-flex">
            <Link to="/contact">Start a project</Link>
          </Button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] md:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
            <ThemeToggle compact />
            <Button asChild size="sm" onClick={() => setMobileOpen(false)}>
              <Link to="/contact">Start a project</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
