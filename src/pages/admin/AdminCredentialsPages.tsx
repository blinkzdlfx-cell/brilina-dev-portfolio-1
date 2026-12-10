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
import type { CertificationItem, EducationItem, ExperienceItem } from '../../types/portfolio';

export function AdminExperiencePage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<ExperienceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<ExperienceItem>>({
    role: '',
    organization: '',
    description: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    location: '',
    workArrangement: '',
    displayOrder: 0,
    isVisible: true,
    publicationStatus: 'draft',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const res = await adminApi.listExperience(token);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load experience.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Experience — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getFreshToken();
      if (form.id) {
        await adminApi.updateExperience(token, form.id, form);
        setSuccess('Experience entry updated.');
      } else {
        await adminApi.createExperience(token, form);
        setSuccess('Experience entry created.');
      }
      setOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save experience.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Experience"
        description="Manage verified work roles, organizations, and timelines."
        action={
          <Button
            type="button"
            onClick={() => {
              setForm({
                role: '',
                organization: '',
                description: '',
                startDate: '',
                endDate: '',
                isCurrent: false,
                location: '',
                workArrangement: '',
                displayOrder: items.length + 1,
                isVisible: true,
                publicationStatus: 'draft',
              });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Experience</span>
          </Button>
        }
      />
      <FeedbackBanner error={error} success={success} />

      {loading ? (
        <div className="h-32 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No experience records added yet.
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="font-medium text-[var(--text-primary)]">
                  {item.role} — {item.organization}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {item.startDate} — {item.isCurrent ? 'Present' : item.endDate} ·{' '}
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
                  itemName={item.role}
                  onConfirm={async () => {
                    const token = await getFreshToken();
                    await adminApi.deleteExperience(token, item.id);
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
            <DialogTitle>{form.id ? 'Edit Experience' : 'Add Experience'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="exp-role">Role / Title</Label>
                <Input
                  id="exp-role"
                  required
                  value={form.role || ''}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="exp-org">Organization</Label>
                <Input
                  id="exp-org"
                  required
                  value={form.organization || ''}
                  onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="exp-start">Start Date</Label>
                <Input
                  id="exp-start"
                  required
                  placeholder="e.g. Jan 2024"
                  value={form.startDate || ''}
                  onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="exp-end">End Date</Label>
                <Input
                  id="exp-end"
                  disabled={Boolean(form.isCurrent)}
                  value={form.endDate || ''}
                  onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="exp-loc">Location</Label>
                <Input
                  id="exp-loc"
                  value={form.location || ''}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="exp-arr">Work Arrangement</Label>
                <Input
                  id="exp-arr"
                  placeholder="Remote / Hybrid / On-site"
                  value={form.workArrangement || ''}
                  onChange={(e) => setForm((p) => ({ ...p, workArrangement: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="exp-desc">Description</Label>
              <Textarea
                id="exp-desc"
                rows={3}
                value={form.description || ''}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Switch
                  id="exp-cur"
                  checked={Boolean(form.isCurrent)}
                  onCheckedChange={(c) => setForm((p) => ({ ...p, isCurrent: c }))}
                />
                <Label htmlFor="exp-cur">Current role</Label>
              </div>
              <select
                value={form.publicationStatus || 'draft'}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    publicationStatus: e.target.value as ExperienceItem['publicationStatus'],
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

export function AdminEducationPage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<EducationItem>>({
    institution: '',
    qualification: '',
    fieldOfStudy: '',
    description: '',
    startDate: '',
    endDate: '',
    credentialUrl: '',
    displayOrder: 0,
    isVisible: true,
    publicationStatus: 'draft',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const res = await adminApi.listEducation(token);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load education.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Education — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getFreshToken();
      if (form.id) {
        await adminApi.updateEducation(token, form.id, form);
        setSuccess('Education updated.');
      } else {
        await adminApi.createEducation(token, form);
        setSuccess('Education added.');
      }
      setOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save education.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Education"
        description="Manage academic qualifications and coursework."
        action={
          <Button
            type="button"
            onClick={() => {
              setForm({
                institution: '',
                qualification: '',
                fieldOfStudy: '',
                description: '',
                startDate: '',
                endDate: '',
                credentialUrl: '',
                displayOrder: items.length + 1,
                isVisible: true,
                publicationStatus: 'draft',
              });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Education</span>
          </Button>
        }
      />
      <FeedbackBanner error={error} success={success} />

      {loading ? (
        <div className="h-32 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No education records added yet.
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="font-medium text-[var(--text-primary)]">{item.qualification}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {item.institution} · <PublicationText status={item.publicationStatus} />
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
                  itemName={item.qualification}
                  onConfirm={async () => {
                    const token = await getFreshToken();
                    await adminApi.deleteEducation(token, item.id);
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
            <DialogTitle>{form.id ? 'Edit Education' : 'Add Education'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edu-inst">Institution</Label>
              <Input
                id="edu-inst"
                required
                value={form.institution || ''}
                onChange={(e) => setForm((p) => ({ ...p, institution: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edu-qual">Qualification</Label>
                <Input
                  id="edu-qual"
                  required
                  value={form.qualification || ''}
                  onChange={(e) => setForm((p) => ({ ...p, qualification: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edu-field">Field of Study</Label>
                <Input
                  id="edu-field"
                  value={form.fieldOfStudy || ''}
                  onChange={(e) => setForm((p) => ({ ...p, fieldOfStudy: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edu-start">Start Date</Label>
                <Input
                  id="edu-start"
                  value={form.startDate || ''}
                  onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edu-end">Completion Date</Label>
                <Input
                  id="edu-end"
                  value={form.endDate || ''}
                  onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edu-url">Credential URL</Label>
              <Input
                id="edu-url"
                type="url"
                value={form.credentialUrl || ''}
                onChange={(e) => setForm((p) => ({ ...p, credentialUrl: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edu-desc">Description</Label>
              <Textarea
                id="edu-desc"
                rows={3}
                value={form.description || ''}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <select
              value={form.publicationStatus || 'draft'}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  publicationStatus: e.target.value as EducationItem['publicationStatus'],
                }))
              }
              className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="unpublished">Unpublished</option>
            </select>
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

export function AdminCertificationsPage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<CertificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<CertificationItem>>({
    name: '',
    issuer: '',
    issueDate: '',
    expiryDate: '',
    credentialId: '',
    credentialUrl: '',
    description: '',
    displayOrder: 0,
    isVisible: true,
    publicationStatus: 'draft',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const res = await adminApi.listCertifications(token);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load certifications.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Certifications — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getFreshToken();
      if (form.id) {
        await adminApi.updateCertification(token, form.id, form);
        setSuccess('Certification updated.');
      } else {
        await adminApi.createCertification(token, form);
        setSuccess('Certification added.');
      }
      setOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save certification.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Certifications"
        description="Manage verified technical certifications and credential URLs."
        action={
          <Button
            type="button"
            onClick={() => {
              setForm({
                name: '',
                issuer: '',
                issueDate: '',
                expiryDate: '',
                credentialId: '',
                credentialUrl: '',
                description: '',
                displayOrder: items.length + 1,
                isVisible: true,
                publicationStatus: 'draft',
              });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Certification</span>
          </Button>
        }
      />
      <FeedbackBanner error={error} success={success} />

      {loading ? (
        <div className="h-32 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No certifications added yet.
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="font-medium text-[var(--text-primary)]">{item.name}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {item.issuer} · <PublicationText status={item.publicationStatus} />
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
                  itemName={item.name}
                  onConfirm={async () => {
                    const token = await getFreshToken();
                    await adminApi.deleteCertification(token, item.id);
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
            <DialogTitle>{form.id ? 'Edit Certification' : 'Add Certification'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cert-name">Certificate Name</Label>
                <Input
                  id="cert-name"
                  required
                  value={form.name || ''}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cert-issuer">Issuing Organization</Label>
                <Input
                  id="cert-issuer"
                  required
                  value={form.issuer || ''}
                  onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cert-issue">Issue Date</Label>
                <Input
                  id="cert-issue"
                  value={form.issueDate || ''}
                  onChange={(e) => setForm((p) => ({ ...p, issueDate: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cert-id">Credential ID</Label>
                <Input
                  id="cert-id"
                  value={form.credentialId || ''}
                  onChange={(e) => setForm((p) => ({ ...p, credentialId: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cert-url">Credential URL</Label>
              <Input
                id="cert-url"
                type="url"
                value={form.credentialUrl || ''}
                onChange={(e) => setForm((p) => ({ ...p, credentialUrl: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cert-desc">Description</Label>
              <Textarea
                id="cert-desc"
                rows={2}
                value={form.description || ''}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <select
              value={form.publicationStatus || 'draft'}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  publicationStatus: e.target.value as CertificationItem['publicationStatus'],
                }))
              }
              className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="unpublished">Unpublished</option>
            </select>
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
