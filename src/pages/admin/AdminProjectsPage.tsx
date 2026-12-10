import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, X } from 'lucide-react';
import { Button } from '../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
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
import type { MediaAssetItem, ProjectItem } from '../../types/portfolio';
import { normalizeSlug } from '../../../shared/validation';

interface ProjectFormState {
  id?: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  projectStatus: ProjectItem['projectStatus'];
  coverImageId: string;
  liveUrl: string;
  sourceUrl: string;
  demoVideoUrl: string;
  projectDate: string;
  featured: boolean;
  displayOrder: number;
  publicationStatus: ProjectItem['publicationStatus'];
  seoTitle: string;
  seoDescription: string;
  technologies: { name: string; category: string }[];
  images: { mediaAssetId: string; altText: string; caption: string; isCover: boolean; displayOrder: number }[];
}

const EMPTY_FORM: ProjectFormState = {
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  category: 'Web Application',
  projectStatus: 'completed',
  coverImageId: '',
  liveUrl: '',
  sourceUrl: '',
  demoVideoUrl: '',
  projectDate: '',
  featured: false,
  displayOrder: 0,
  publicationStatus: 'draft',
  seoTitle: '',
  seoDescription: '',
  technologies: [],
  images: [],
};

export function AdminProjectsPage() {
  const { getFreshToken } = useAuth();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [techNameInput, setTechNameInput] = useState('');
  const [techCatInput, setTechCatInput] = useState('Core');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const [projRes, mediaRes] = await Promise.all([
        adminApi.listProjects(token),
        adminApi.listMedia(token),
      ]);
      setProjects(projRes.items);
      setMediaAssets(mediaRes.items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Projects — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, displayOrder: projects.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (p: ProjectItem) => {
    setForm({
      id: p.id,
      title: p.title,
      slug: p.slug,
      shortDescription: p.shortDescription,
      fullDescription: p.fullDescription || '',
      category: p.category,
      projectStatus: p.projectStatus,
      coverImageId: p.coverImageId || '',
      liveUrl: p.liveUrl || '',
      sourceUrl: p.sourceUrl || '',
      demoVideoUrl: p.demoVideoUrl || '',
      projectDate: p.projectDate || '',
      featured: p.featured,
      displayOrder: p.displayOrder,
      publicationStatus: p.publicationStatus,
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
      technologies: p.technologies.map((t) => ({ name: t.name, category: t.category })),
      images: p.images.map((img, i) => ({
        mediaAssetId: img.mediaAssetId,
        altText: img.altText || '',
        caption: img.caption || '',
        isCover: img.isCover,
        displayOrder: i + 1,
      })),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const token = await getFreshToken();
      const payload = {
        ...form,
        slug: form.slug || normalizeSlug(form.title),
        coverImageId: form.coverImageId || null,
      };
      if (form.id) {
        await adminApi.updateProject(token, form.id, payload);
        setSuccess(`Updated project "${form.title}".`);
      } else {
        await adminApi.createProject(token, payload);
        setSuccess(`Created project "${form.title}".`);
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: ProjectItem) => {
    setError(null);
    setSuccess(null);
    try {
      const token = await getFreshToken();
      await adminApi.deleteProject(token, p.id);
      setSuccess(`Deleted project "${p.title}".`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete project.');
    }
  };

  const addTech = () => {
    if (!techNameInput.trim()) return;
    setForm((prev) => ({
      ...prev,
      technologies: [
        ...prev.technologies,
        { name: techNameInput.trim(), category: techCatInput.trim() || 'Core' },
      ],
    }));
    setTechNameInput('');
  };

  const toggleScreenshot = (assetId: string) => {
    setForm((prev) => {
      const exists = prev.images.some((i) => i.mediaAssetId === assetId);
      if (exists) {
        return {
          ...prev,
          images: prev.images.filter((i) => i.mediaAssetId !== assetId),
        };
      }
      return {
        ...prev,
        images: [
          ...prev.images,
          {
            mediaAssetId: assetId,
            altText: '',
            caption: '',
            isCover: false,
            displayOrder: prev.images.length + 1,
          },
        ],
      };
    });
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Projects"
        description="Create, edit, attach media, and manage draft/published visibility."
        action={
          <Button type="button" onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Project</span>
          </Button>
        }
      />

      <FeedbackBanner error={error} success={success} />

      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-sm text-[var(--text-muted)]">No projects in Neon yet.</p>
          <Button type="button" className="mt-4" onClick={openCreate}>
            Create first project
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Visibility</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--bg-subtle)]/50">
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {p.displayOrder}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[var(--text-primary)]">{p.title}</p>
                    <p className="font-mono text-xs text-[var(--text-muted)]">/{p.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{p.category}</td>
                  <td className="px-4 py-3">
                    <PublicationText status={p.publicationStatus} />
                    {p.featured && (
                      <span className="ml-2 text-xs text-[var(--accent)]">· Featured</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.title}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                      <ConfirmDeleteButton
                        itemName={p.title}
                        onConfirm={() => handleDelete(p)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{form.id ? 'Edit Project' : 'New Project'}</DialogTitle>
            <DialogDescription>
              Published projects appear immediately on the public portfolio.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="proj-title">Title</Label>
                <Input
                  id="proj-title"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                      slug: prev.id ? prev.slug : normalizeSlug(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-slug">Slug</Label>
                <Input
                  id="proj-slug"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="proj-category">Category</Label>
                <Input
                  id="proj-category"
                  required
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-status">Build Status</Label>
                <select
                  id="proj-status"
                  value={form.projectStatus}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      projectStatus: e.target.value as ProjectItem['projectStatus'],
                    }))
                  }
                  className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  <option value="completed">Completed</option>
                  <option value="in_progress">In Progress</option>
                  <option value="archived">Archived</option>
                  <option value="concept">Concept</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-pub">Publication</Label>
                <select
                  id="proj-pub"
                  value={form.publicationStatus}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      publicationStatus: e.target.value as ProjectItem['publicationStatus'],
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

            <div className="space-y-1.5">
              <Label htmlFor="proj-short">Short Description</Label>
              <Textarea
                id="proj-short"
                rows={2}
                required
                value={form.shortDescription}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-full">Full Description</Label>
              <Textarea
                id="proj-full"
                rows={4}
                value={form.fullDescription}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fullDescription: e.target.value }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="proj-live">Live URL</Label>
                <Input
                  id="proj-live"
                  type="url"
                  placeholder="https://..."
                  value={form.liveUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, liveUrl: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-source">Source Code URL</Label>
                <Input
                  id="proj-source"
                  type="url"
                  placeholder="https://github.com/..."
                  value={form.sourceUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, sourceUrl: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-demo">Demo Video URL</Label>
                <Input
                  id="proj-demo"
                  type="url"
                  placeholder="https://..."
                  value={form.demoVideoUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, demoVideoUrl: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="proj-date">Project Date</Label>
                <Input
                  id="proj-date"
                  placeholder="e.g. 2025"
                  value={form.projectDate}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, projectDate: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-order">Display Order</Label>
                <Input
                  id="proj-order"
                  type="number"
                  value={form.displayOrder}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      displayOrder: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div className="flex items-center gap-3 pt-6">
                <Switch
                  id="proj-featured"
                  checked={form.featured}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, featured: checked }))
                  }
                />
                <Label htmlFor="proj-featured">Featured on Home</Label>
              </div>
            </div>

            {/* Cover & Screenshots */}
            {mediaAssets.length > 0 && (
              <div className="space-y-3 rounded-lg border border-[var(--border-subtle)] p-4">
                <div className="space-y-1.5">
                  <Label htmlFor="proj-cover">Cover Image (from Media Library)</Label>
                  <select
                    id="proj-cover"
                    value={form.coverImageId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, coverImageId: e.target.value }))
                    }
                    className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                  >
                    <option value="">None (Architectural typographic card)</option>
                    {mediaAssets.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.originalFileName} ({m.visibility})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    Attach Gallery Screenshots
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {mediaAssets.map((m) => {
                      const selected = form.images.some((i) => i.mediaAssetId === m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleScreenshot(m.id)}
                          className={`rounded-md border px-2.5 py-1 text-xs cursor-pointer ${
                            selected
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {m.originalFileName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Technologies */}
            <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] p-4">
              <p className="text-sm font-medium text-[var(--text-primary)]">Technology Stack</p>
              <div className="flex flex-wrap gap-2">
                {form.technologies.map((tech, idx) => (
                  <span
                    key={`${tech.name}-${idx}`}
                    className="inline-flex items-center gap-1.5 border border-[var(--border-subtle)] rounded-md px-2.5 py-1 text-xs"
                  >
                    <span>
                      {tech.name} ({tech.category})
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${tech.name}`}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          technologies: prev.technologies.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-[var(--text-muted)] hover:text-[var(--destructive)]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Input
                  placeholder="Technology (e.g. Flutter)"
                  value={techNameInput}
                  onChange={(e) => setTechNameInput(e.target.value)}
                  className="w-44"
                />
                <Input
                  placeholder="Category (e.g. Mobile)"
                  value={techCatInput}
                  onChange={(e) => setTechCatInput(e.target.value)}
                  className="w-40"
                />
                <Button type="button" variant="secondary" size="sm" onClick={addTech}>
                  Add tech
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="proj-seo-title">SEO Title</Label>
                <Input
                  id="proj-seo-title"
                  value={form.seoTitle}
                  onChange={(e) => setForm((prev) => ({ ...prev, seoTitle: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-seo-desc">SEO Description</Label>
                <Input
                  id="proj-seo-desc"
                  value={form.seoDescription}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, seoDescription: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Project'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
