import { useCallback, useEffect, useState } from 'react';
import { Archive, Check, MailOpen } from 'lucide-react';
import { Button } from '../../components/ui/button';
import {
  AdminPageHeader,
  ConfirmDeleteButton,
  FeedbackBanner,
} from '../../features/admin/AdminShared';
import { useAuth } from '../../hooks/useAuth';
import { cn, formatDateShort } from '../../lib/utils';
import { adminApi } from '../../services/api';
import type { ContactMessageItem } from '../../types/portfolio';

export function AdminMessagesPage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<ContactMessageItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const res = await adminApi.listMessages(token, filter === 'all' ? undefined : filter);
      setItems(res.items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load inbox.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken, filter]);

  useEffect(() => {
    document.title = 'Contact Inbox — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const setStatus = async (id: string, status: 'unread' | 'read' | 'archived') => {
    try {
      const token = await getFreshToken();
      await adminApi.updateMessageStatus(token, id, status);
      setSuccess(`Message marked as ${status}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update message.');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Contact Inbox"
        description="Review, triage, archive, or delete contact form submissions stored in Neon."
      />
      <FeedbackBanner error={error} success={success} />

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter messages by status">
        {(['all', 'unread', 'read', 'archived'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium capitalize cursor-pointer',
              filter === tab
                ? 'bg-[var(--accent)] text-[var(--accent-foreground)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No messages in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((msg) => (
            <article
              key={msg.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {msg.subject}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {msg.senderName} ·{' '}
                    <a href={`mailto:${msg.senderEmail}`} className="text-[var(--accent)] hover:underline">
                      {msg.senderEmail}
                    </a>{' '}
                    · <span className="capitalize">{msg.status}</span>
                  </p>
                </div>
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {formatDateShort(msg.createdAt)}
                </span>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line border-t border-[var(--border-subtle)] pt-3">
                {msg.message}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                {msg.status !== 'read' && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void setStatus(msg.id, 'read')}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark read</span>
                  </Button>
                )}
                {msg.status !== 'unread' && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void setStatus(msg.id, 'unread')}
                  >
                    <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark unread</span>
                  </Button>
                )}
                {msg.status !== 'archived' && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void setStatus(msg.id, 'archived')}
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Archive</span>
                  </Button>
                )}
                <ConfirmDeleteButton
                  itemName={msg.subject}
                  onConfirm={async () => {
                    const token = await getFreshToken();
                    await adminApi.deleteMessage(token, msg.id);
                    setSuccess('Message deleted.');
                    await loadAll();
                  }}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
