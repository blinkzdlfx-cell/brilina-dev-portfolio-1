import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Switch } from '../../components/ui/switch';
import { Textarea } from '../../components/ui/textarea';
import {
  AdminPageHeader,
  ConfirmDeleteButton,
  FeedbackBanner,
  PublicationText,
} from '../../features/admin/AdminShared';
import { useAuth } from '../../hooks/useAuth';
import { adminApi } from '../../services/api';
import type { ServiceItem } from '../../types/portfolio';
import { normalizeSlug } from '../../../shared/validation';

export function AdminServicesPage() {
  const { getFreshToken } = useAuth();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    id: undefined as string | undefined,
    title: '',
    slug: '',
    description: '',
    startingPrice: '',
    currency: 'USD',
    displayOrder: 0,
    isVisible: true,
    publicationStatus: 'published' as ServiceItem['publicationStatus'],
    deliverablesText: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const res = await adminApi.listServices(token);
      setServices(res.items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load services.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Services — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getFreshToken();
      const payload = {
        title: form.title,
        slug: form.slug || normalizeSlug(form.title),
        description: form.description,
        icon: 'layers',
        startingPrice: form.startingPrice,
        currency: form.currency,
        displayOrder: form.displayOrder,
        isVisible: form.isVisible,
        publicationStatus: form.publicationStatus,
        deliverables: form.deliverablesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (form.id) {
        await adminApi.updateService(token, form.id, payload);
        setSuccess(`Updated service "${form.title}".`);
      } else {
        await adminApi.createService(token, payload);
        setSuccess(`Created service "${form.title}".`);
      }
      setOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save service.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Services"
        description="Manage offered engineering services, deliverables, and optional starting prices."
        action={
          <Button
            type="button"
            onClick={() => {
              setForm({
                id: undefined,
                title: '',
                slug: '',
                description: '',
                startingPrice: '',
                currency: 'USD',
                displayOrder: services.length + 1,
                isVisible: true,
                publicationStatus: 'published',
                deliverablesText: '',
              });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Service</span>
          </Button>
        }
      />

      <FeedbackBanner error={error} success={success} />

      {loading ? (
        <div className="h-40 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {services.map((s) => (
            <div
              key={s.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-[var(--text-primary)]">{s.title}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  <PublicationText status={s.publicationStatus} /> · {s.deliverables.length}{' '}
                  deliverables
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setForm({
                      id: s.id,
                      title: s.title,
                      slug: s.slug,
                      description: s.description,
                      startingPrice: s.startingPrice,
                      currency: s.currency,
                      displayOrder: s.displayOrder,
                      isVisible: s.isVisible,
                      publicationStatus: s.publicationStatus,
                      deliverablesText: s.deliverables.join('\n'),
                    });
                    setOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <ConfirmDeleteButton
                  itemName={s.title}
                  onConfirm={async () => {
                    const token = await getFreshToken();
                    await adminApi.deleteService(token, s.id);
                    await loadAll();
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? 'Edit Service' : 'New Service'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="serv-title">Title</Label>
                <Input
                  id="serv-title"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      title: e.target.value,
                      slug: p.id ? p.slug : normalizeSlug(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="serv-slug">Slug</Label>
                <Input
                  id="serv-slug"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="serv-desc">Description</Label>
              <Textarea
                id="serv-desc"
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="serv-deliv">Deliverables (one per line)</Label>
              <Textarea
                id="serv-deliv"
                rows={4}
                value={form.deliverablesText}
                onChange={(e) => setForm((p) => ({ ...p, deliverablesText: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="serv-price">Starting Price (Optional)</Label>
                <Input
                  id="serv-price"
                  value={form.startingPrice}
                  onChange={(e) => setForm((p) => ({ ...p, startingPrice: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="serv-currency">Currency</Label>
                <Input
                  id="serv-currency"
                  value={form.currency}
                  onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="serv-pub">Publication</Label>
                <select
                  id="serv-pub"
                  value={form.publicationStatus}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      publicationStatus: e.target.value as ServiceItem['publicationStatus'],
                    }))
                  }
                  className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="unpublished">Unpublished</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="serv-vis"
                checked={form.isVisible}
                onCheckedChange={(checked) => setForm((p) => ({ ...p, isVisible: checked }))}
              />
              <Label htmlFor="serv-vis">Visible on public site</Label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Service'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
