import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  CreditCard,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  HelpCircle,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Search,
  Settings,
  Share2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { ThemeToggle } from '../../components/shared/ThemeToggle';
import { Button } from '../../components/ui/button';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../lib/utils';

import type { LucideIcon } from 'lucide-react';

interface NavGroupItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_GROUPS: Array<{ heading: string; items: NavGroupItem[] }> = [
  {
    heading: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    heading: 'Portfolio Content',
    items: [
      { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
      { to: '/admin/case-studies', label: 'Case Studies', icon: FileText },
      { to: '/admin/skills', label: 'Skills', icon: Wrench },
      { to: '/admin/services', label: 'Services', icon: Briefcase },
      { to: '/admin/experience', label: 'Experience', icon: BookOpen },
      { to: '/admin/education', label: 'Education', icon: GraduationCap },
      { to: '/admin/certifications', label: 'Certifications', icon: Award },
      { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { to: '/admin/pricing', label: 'Pricing', icon: CreditCard },
      { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
    ],
  },
  {
    heading: 'Inbox & Media',
    items: [
      { to: '/admin/messages', label: 'Contact Inbox', icon: Mail },
      { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
    ],
  },
  {
    heading: 'Site Configuration',
    items: [
      { to: '/admin/homepage', label: 'Homepage', icon: Home },
      { to: '/admin/about', label: 'About Page', icon: User },
      { to: '/admin/social', label: 'Social Links', icon: Share2 },
      { to: '/admin/seo', label: 'SEO Settings', icon: Search },
      { to: '/admin/settings', label: 'Site Settings', icon: Settings },
    ],
  },
];

export function AdminLayout() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-muted)]">
        Verifying administrator session...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6 overflow-y-auto p-4">
        <div className="flex items-center justify-between px-2">
          <Link to="/admin" className="font-display text-base font-bold text-[var(--text-primary)]">
            Brilina CMS
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-md p-1 text-[var(--text-muted)] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading} className="space-y-1">
              <p className="px-2 text-xs font-semibold text-[var(--text-muted)]">
                {group.heading}
              </p>
              {group.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[var(--border-subtle)] p-4">
        <div className="px-2">
          <p className="truncate text-xs font-medium text-[var(--text-primary)]">{user.email}</p>
          <p className="text-xs text-[var(--text-muted)]">Administrator</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void signOut()}
          className="w-full justify-start"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign out</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--surface-glass)] px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-primary)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Brilina Portfolio Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle compact />
            <Button asChild variant="outline" size="sm">
              <Link to="/" target="_blank" rel="noopener noreferrer">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Public site</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
