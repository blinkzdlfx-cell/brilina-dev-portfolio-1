import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { usePublicSite } from '../../hooks/usePublicSite';
import { ThemeToggle } from '../shared/ThemeToggle';

export function SiteFooter() {
  const { site } = usePublicSite();
  const brandName = site?.settings.brandName || 'Brilina';
  const footerText =
    site?.settings.footerText ||
    'Brilina Dev. Built with React, Hono, Neon PostgreSQL, and Cloudflare Workers.';
  const footerLinks = site?.settings.footerLinks || [];
  const socialLinks = site?.socialLinks || [];

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-3">
            <Link
              to="/"
              className="font-display text-base font-bold tracking-tight text-[var(--text-primary)]"
            >
              {brandName}
            </Link>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">{footerText}</p>
          </div>

          <div className="flex flex-wrap items-start gap-10">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">Navigation</p>
              <ul className="space-y-2 text-sm text-[var(--text-muted)]">
                {footerLinks.map((link) => (
                  <li key={`${link.label}-${link.url}`}>
                    <Link
                      to={link.url}
                      className="hover:text-[var(--text-primary)] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/admin"
                    className="hover:text-[var(--text-primary)] transition-colors"
                  >
                    Admin CMS
                  </Link>
                </li>
              </ul>
            </div>

            {socialLinks.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[var(--text-primary)]">Connect</p>
                <ul className="space-y-2 text-sm text-[var(--text-muted)]">
                  {socialLinks.map((social) => (
                    <li key={social.id}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
                      >
                        <span>{social.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--text-muted)]">
            {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
