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
import type { FaqItem, PricingPackageItem, TestimonialItem } from '../../types/portfolio';

export function AdminTestimonialsPage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<TestimonialItem>>({
    personName: '',
    role: '',
    organization: '',
    testimonialText: '',
    websiteUrl: '',
    displayOrder: 0,
    publicationStatus: 'draft',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const res = await adminApi.listTestimonials(token);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load testimonials.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Testimonials — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getFreshToken();
      if (form.id) {
        await adminApi.updateTestimonial(token, form.id, form);
        setSuccess('Testimonial updated.');
      } else {
        await adminApi.createTestimonial(token, form);
        setSuccess('Testimonial added.');
      }
      setOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save testimonial.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Testimonials"
        description="Real client or colleague endorsements. Public site hides this section when none are published."
        action={
          <Button
            type="button"
            onClick={() => {
              setForm({
                personName: '',
                role: '',
                organization: '',
                testimonialText: '',
                websiteUrl: '',
                displayOrder: items.length + 1,
                publicationStatus: 'draft',
              });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Testimonial</span>
          </Button>
        }
      />
      <FeedbackBanner error={error} success={success} />

      {loading ? (
        <div className="h-32 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No testimonials added yet.
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="font-medium text-[var(--text-primary)]">{item.personName}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {[item.role, item.organization].filter(Boolean).join(' · ') || 'Endorsement'} ·{' '}
                  <PublicationText status={item.publicationStatus} />
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setForm(item);
                    setOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <ConfirmDeleteButton
                  itemName={item.personName}
                  onConfirm={async () => {
                    const token = await getFreshToken();
                    await adminApi.deleteTestimonial(token, item.id);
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
            <DialogTitle>{form.id ? 'Edit Testimonial' : 'Add Testimonial'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="test-name">Name</Label>
                <Input
                  id="test-name"
                  required
                  value={form.personName || ''}
                  onChange={(e) => setForm((p) => ({ ...p, personName: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="test-role">Role</Label>
                <Input
                  id="test-role"
                  value={form.role || ''}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="test-org">Organization</Label>
                <Input
                  id="test-org"
                  value={form.organization || ''}
                  onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="test-text">Testimonial Text</Label>
              <Textarea
                id="test-text"
                rows={4}
                required
                value={form.testimonialText || ''}
                onChange={(e) => setForm((p) => ({ ...p, testimonialText: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="test-url">Website URL (Optional)</Label>
                <Input
                  id="test-url"
                  type="url"
                  value={form.websiteUrl || ''}
                  onChange={(e) => setForm((p) => ({ ...p, websiteUrl: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="test-pub">Publication</Label>
                <select
                  id="test-pub"
                  value={form.publicationStatus || 'draft'}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      publicationStatus: e.target.value as TestimonialItem['publicationStatus'],
                    }))
                  }
                  className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="unpublished">Unpublished</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminPricingPage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<PricingPackageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: undefined as string | undefined,
    name: '',
    description: '',
    price: '',
    currency: 'USD',
    billingType: 'project',
    ctaLabel: 'Inquire',
    ctaUrl: '/contact',
    isFeatured: false,
    isVisible: true,
    displayOrder: 0,
    publicationStatus: 'draft' as PricingPackageItem['publicationStatus'],
    featuresText: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const res = await adminApi.listPricing(token);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load pricing packages.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Pricing — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getFreshToken();
      const payload = {
        name: form.name,
        description: form.description,
        price: form.price,
        currency: form.currency,
        billingType: form.billingType,
        ctaLabel: form.ctaLabel,
        ctaUrl: form.ctaUrl,
        isFeatured: form.isFeatured,
        isVisible: form.isVisible,
        displayOrder: form.displayOrder,
        publicationStatus: form.publicationStatus,
        features: form.featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (form.id) {
        await adminApi.updatePricing(token, form.id, payload);
        setSuccess('Package updated.');
      } else {
        await adminApi.createPricing(token, payload);
        setSuccess('Package created.');
      }
      setOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save pricing package.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Pricing Packages"
        description="Optional service packages. Public pricing section remains hidden until packages are published."
        action={
          <Button
            type="button"
            onClick={() => {
              setForm({
                id: undefined,
                name: '',
                description: '',
                price: '',
                currency: 'USD',
                billingType: 'project',
                ctaLabel: 'Inquire',
                ctaUrl: '/contact',
                isFeatured: false,
                isVisible: true,
                displayOrder: items.length + 1,
                publicationStatus: 'draft',
                featuresText: '',
              });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Package</span>
          </Button>
        }
      />
      <FeedbackBanner error={error} success={success} />

      {loading ? (
        <div className="h-32 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No pricing packages configured.
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="font-medium text-[var(--text-primary)]">
                  {item.name} — {item.currency} {item.price}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {item.billingType} · <PublicationText status={item.publicationStatus} />
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setForm({
                      id: item.id,
                      name: item.name,
                      description: item.description,
                      price: item.price,
                      currency: item.currency,
                      billingType: item.billingType,
                      ctaLabel: item.ctaLabel,
                      ctaUrl: item.ctaUrl,
                      isFeatured: item.isFeatured,
                      isVisible: item.isVisible,
                      displayOrder: item.displayOrder,
                      publicationStatus: item.publicationStatus,
                      featuresText: item.features.join('\n'),
                    });
                    setOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <ConfirmDeleteButton
                  itemName={item.name}
                  onConfirm={async () => {
                    const token = await getFreshToken();
                    await adminApi.deletePricing(token, item.id);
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
            <DialogTitle>{form.id ? 'Edit Package' : 'New Package'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="pkg-name">Package Name</Label>
              <Input
                id="pkg-name"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pkg-desc">Description</Label>
              <Textarea
                id="pkg-desc"
                rows={2}
                required
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="pkg-price">Price</Label>
                <Input
                  id="pkg-price"
                  required
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pkg-cur">Currency</Label>
                <Input
                  id="pkg-cur"
                  required
                  value={form.currency}
                  onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pkg-bill">Billing Type</Label>
                <Input
                  id="pkg-bill"
                  required
                  value={form.billingType}
                  onChange={(e) => setForm((p) => ({ ...p, billingType: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pkg-feat">Features (one per line)</Label>
              <Textarea
                id="pkg-feat"
                rows={4}
                value={form.featuresText}
                onChange={(e) => setForm((p) => ({ ...p, featuresText: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Switch
                  id="pkg-feat-flag"
                  checked={form.isFeatured}
                  onCheckedChange={(c) => setForm((p) => ({ ...p, isFeatured: c }))}
                />
                <Label htmlFor="pkg-feat-flag">Featured package</Label>
              </div>
              <select
                value={form.publicationStatus}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    publicationStatus: e.target.value as PricingPackageItem['publicationStatus'],
                  }))
                }
                className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminFaqsPage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<FaqItem>>({
    question: '',
    answer: '',
    category: 'General',
    displayOrder: 0,
    publicationStatus: 'draft',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const res = await adminApi.listFaqs(token);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load FAQs.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'FAQs — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getFreshToken();
      if (form.id) {
        await adminApi.updateFaq(token, form.id, form);
        setSuccess('FAQ updated.');
      } else {
        await adminApi.createFaq(token, form);
        setSuccess('FAQ added.');
      }
      setOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save FAQ.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="FAQs"
        description="Manage frequently asked questions displayed in the Services page accordion."
        action={
          <Button
            type="button"
            onClick={() => {
              setForm({
                question: '',
                answer: '',
                category: 'General',
                displayOrder: items.length + 1,
                publicationStatus: 'draft',
              });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add FAQ</span>
          </Button>
        }
      />
      <FeedbackBanner error={error} success={success} />

      {loading ? (
        <div className="h-32 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No FAQs created yet.
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="font-medium text-[var(--text-primary)]">{item.question}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {item.category} · <PublicationText status={item.publicationStatus} />
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setForm(item);
                    setOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <ConfirmDeleteButton
                  itemName={item.question}
                  onConfirm={async () => {
                    const token = await getFreshToken();
                    await adminApi.deleteFaq(token, item.id);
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
            <DialogTitle>{form.id ? 'Edit FAQ' : 'Add FAQ'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="faq-q">Question</Label>
              <Input
                id="faq-q"
                required
                value={form.question || ''}
                onChange={(e) => setForm((p) => ({ ...p, question: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="faq-a">Answer</Label>
              <Textarea
                id="faq-a"
                rows={4}
                required
                value={form.answer || ''}
                onChange={(e) => setForm((p) => ({ ...p, answer: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="faq-cat">Category</Label>
                <Input
                  id="faq-cat"
                  value={form.category || 'General'}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="faq-pub">Publication</Label>
                <select
                  id="faq-pub"
                  value={form.publicationStatus || 'draft'}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      publicationStatus: e.target.value as FaqItem['publicationStatus'],
                    }))
                  }
                  className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="unpublished">Unpublished</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
