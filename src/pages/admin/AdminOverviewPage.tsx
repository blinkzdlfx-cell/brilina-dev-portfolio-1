import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FolderKanban, Image as ImageIcon, Mail, Plus } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { AdminPageHeader, FeedbackBanner } from '../../features/admin/AdminShared';
import { useAuth } from '../../hooks/useAuth';
import { formatDateShort } from '../../lib/utils';
import { adminApi } from '../../services/api';
import type { AdminDashboardResponse } from '../../types/portfolio';

export function AdminOverviewPage() {
  const { getFreshToken } = useAuth();
  const [data, setData] = useState<AdminDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Dashboard — Brilina Dev Admin';
    let active = true;
    getFreshToken()
      .then((token) => adminApi.dashboard(token))
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [getFreshToken]);

  const counts = data?.counts;

  const stats = [
    { label: 'Published Projects', value: counts?.publishedProjects ?? 0, to: '/admin/projects' },
    { label: 'Draft Projects', value: counts?.draftProjects ?? 0, to: '/admin/projects' },
    { label: 'Published Case Studies', value: counts?.publishedCaseStudies ?? 0, to: '/admin/case-studies' },
    { label: 'Skills', value: counts?.skills ?? 0, to: '/admin/skills' },
    { label: 'Services', value: counts?.services ?? 0, to: '/admin/services' },
    { label: 'Unread Messages', value: counts?.unreadMessages ?? 0, to: '/admin/messages' },
  ];

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Dashboard Overview"
        description="Live portfolio database metrics and recent administrative activity."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link to="/admin/projects">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Manage Projects</span>
              </Link>
            </Button>
          </div>
        }
      />

      <FeedbackBanner error={error} />

      {/* Real Database Counts */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
          >
            <p className="text-xs font-medium text-[var(--text-muted)]">{stat.label}</p>
            <div className="mt-2 flex items-baseline justify-between">
              <p className="font-display text-3xl font-bold tabular-nums text-[var(--text-primary)]">
                {loading ? '—' : stat.value}
              </p>
              <ArrowRight
                className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                aria-hidden="true"
              />
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/admin/projects"
          className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--border-strong)]"
        >
          <FolderKanban className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">Publish a Project</p>
            <p className="text-xs text-[var(--text-muted)]">Add stack, screenshots, and URLs</p>
          </div>
        </Link>
        <Link
          to="/admin/media"
          className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--border-strong)]"
        >
          <ImageIcon className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">Upload Original Media</p>
            <p className="text-xs text-[var(--text-muted)]">Firebase Storage without compression</p>
          </div>
        </Link>
        <Link
          to="/admin/messages"
          className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--border-strong)]"
        >
          <Mail className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">Review Contact Inbox</p>
            <p className="text-xs text-[var(--text-muted)]">Respond to incoming inquiries</p>
          </div>
        </Link>
      </div>

      {/* Recent Activity Logs */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="border-b border-[var(--border-subtle)] px-5 py-4">
          <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
            Recent CMS Activity
          </h2>
        </div>
        {loading ? (
          <div className="p-6 text-sm text-[var(--text-muted)]">Loading activity...</div>
        ) : !data?.recentActivity?.length ? (
          <div className="p-6 text-sm text-[var(--text-muted)]">
            No administrative actions recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {data.recentActivity.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-1 px-5 py-3.5 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <span className="font-medium text-[var(--text-primary)]">{log.summary}</span>
                  <span className="ml-2 text-xs text-[var(--text-muted)]">
                    by {log.actorEmail}
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {formatDateShort(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
