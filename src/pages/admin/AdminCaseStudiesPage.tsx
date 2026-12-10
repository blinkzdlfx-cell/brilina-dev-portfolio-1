import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import {
  AdminPageHeader,
  ConfirmDeleteButton,
  FeedbackBanner,
  PublicationText,
} from '../../features/admin/AdminShared';
import { useAuth } from '../../hooks/useAuth';
import { adminApi } from '../../services/api';
import type { CaseStudyItem, ProjectItem } from '../../types/portfolio';
import { normalizeSlug } from '../../../shared/validation';

interface CaseStudyForm {
  id?: string;
  projectId: string;
  title: string;
  slug: string;
  overview: string;
  problemStatement: string;
  objectives: string;
  challenges: string;
  researchAndPlanning: string;
  approach: string;
  implementation: string;
  technologiesText: string;
  featuresText: string;
  results: string;
  lessonsLearned: string;
  publicationStatus: CaseStudyItem['publicationStatus'];
}

const EMPTY_CS: CaseStudyForm = {
  projectId: '',
  title: '',
  slug: '',
  overview: '',
  problemStatement: '',
  objectives: '',
  challenges: '',
  researchAndPlanning: '',
  approach: '',
  implementation: '',
  technologiesText: '',
  featuresText: '',
  results: '',
  lessonsLearned: '',
  publicationStatus: 'draft',
};

export function AdminCaseStudiesPage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<CaseStudyItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CaseStudyForm>(EMPTY_CS);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const [csRes, projRes] = await Promise.all([
        adminApi.listCaseStudies(token),
        adminApi.listProjects(token),
      ]);
      setItems(csRes.items);
      setProjects(projRes.items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load case studies.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Case Studies — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const openCreate = () => {
    setForm({ ...EMPTY_CS, projectId: projects[0]?.id || '' });
    setOpen(true);
  };

  const openEdit = (cs: CaseStudyItem) => {
    setForm({
      id: cs.id,
      projectId: cs.projectId,
      title: cs.title,
      slug: cs.slug,
      overview: cs.overview,
      problemStatement: cs.problemStatement,
      objectives: cs.objectives,
      challenges: cs.challenges,
      researchAndPlanning: cs.researchAndPlanning,
      approach: cs.approach,
      implementation: cs.implementation,
      technologiesText: cs.technologiesUsed.join(', '),
      featuresText: cs.keyFeatures.join('\n'),
      results: cs.results,
      lessonsLearned: cs.lessonsLearned,
      publicationStatus: cs.publicationStatus,
    });
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const token = await getFreshToken();
      const payload = {
        projectId: form.projectId,
        title: form.title,
        slug: form.slug || normalizeSlug(form.title),
        overview: form.overview,
        problemStatement: form.problemStatement,
        objectives: form.objectives,
        challenges: form.challenges,
        researchAndPlanning: form.researchAndPlanning,
        approach: form.approach,
        implementation: form.implementation,
        technologiesUsed: form.technologiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        keyFeatures: form.featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        results: form.results,
        lessonsLearned: form.lessonsLearned,
        projectLinks: [],
        publicationStatus: form.publicationStatus,
      };
      if (form.id) {
        await adminApi.updateCaseStudy(token, form.id, payload);
        setSuccess(`Updated case study "${form.title}".`);
      } else {
        await adminApi.createCaseStudy(token, payload);
        setSuccess(`Created case study "${form.title}".`);
      }
      setOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save case study.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cs: CaseStudyItem) => {
    try {
      const token = await getFreshToken();
      await adminApi.deleteCaseStudy(token, cs.id);
      setSuccess(`Deleted case study "${cs.title}".`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete case study.');
    }
  };

  const projectMap = new Map(projects.map((p) => [p.id, p.title]));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Case Studies"
        description="Optional in-depth technical narratives linked to individual projects."
        action={
          <Button type="button" onClick={openCreate} disabled={projects.length === 0}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Case Study</span>
          </Button>
        }
      />

      <FeedbackBanner error={error} success={success} />

      {loading ? (
        <div className="h-40 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-sm text-[var(--text-muted)]">No case studies created yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {items.map((cs) => (
            <div
              key={cs.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-[var(--text-primary)]">{cs.title}</p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Project: {projectMap.get(cs.projectId) || 'Linked project'} ·{' '}
                  <PublicationText status={cs.publicationStatus} />
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button type="button" variant="ghost" size="sm" onClick={() => openEdit(cs)}>
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <ConfirmDeleteButton itemName={cs.title} onConfirm={() => handleDelete(cs)} />
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{form.id ? 'Edit Case Study' : 'New Case Study'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cs-project">Linked Project</Label>
                <select
                  id="cs-project"
                  value={form.projectId}
                  onChange={(e) => setForm((p) => ({ ...p, projectId: e.target.value }))}
                  className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cs-pub">Publication Status</Label>
                <select
                  id="cs-pub"
                  value={form.publicationStatus}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      publicationStatus: e.target.value as CaseStudyItem['publicationStatus'],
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cs-title">Case Study Title</Label>
                <Input
                  id="cs-title"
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
                <Label htmlFor="cs-slug">Slug</Label>
                <Input
                  id="cs-slug"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cs-overview">Overview</Label>
              <Textarea
                id="cs-overview"
                rows={3}
                required
                value={form.overview}
                onChange={(e) => setForm((p) => ({ ...p, overview: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cs-problem">Problem Statement</Label>
                <Textarea
                  id="cs-problem"
                  rows={3}
                  value={form.problemStatement}
                  onChange={(e) => setForm((p) => ({ ...p, problemStatement: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cs-objectives">Objectives</Label>
                <Textarea
                  id="cs-objectives"
                  rows={3}
                  value={form.objectives}
                  onChange={(e) => setForm((p) => ({ ...p, objectives: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cs-challenges">Challenges</Label>
                <Textarea
                  id="cs-challenges"
                  rows={3}
                  value={form.challenges}
                  onChange={(e) => setForm((p) => ({ ...p, challenges: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cs-research">Research &amp; Planning</Label>
                <Textarea
                  id="cs-research"
                  rows={3}
                  value={form.researchAndPlanning}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, researchAndPlanning: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cs-approach">Approach</Label>
                <Textarea
                  id="cs-approach"
                  rows={3}
                  value={form.approach}
                  onChange={(e) => setForm((p) => ({ ...p, approach: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cs-impl">Implementation</Label>
                <Textarea
                  id="cs-impl"
                  rows={3}
                  value={form.implementation}
                  onChange={(e) => setForm((p) => ({ ...p, implementation: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cs-results">Results</Label>
                <Textarea
                  id="cs-results"
                  rows={3}
                  value={form.results}
                  onChange={(e) => setForm((p) => ({ ...p, results: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cs-lessons">Lessons Learned</Label>
                <Textarea
                  id="cs-lessons"
                  rows={3}
                  value={form.lessonsLearned}
                  onChange={(e) => setForm((p) => ({ ...p, lessonsLearned: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cs-tech">Technologies (comma-separated)</Label>
                <Input
                  id="cs-tech"
                  value={form.technologiesText}
                  onChange={(e) => setForm((p) => ({ ...p, technologiesText: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cs-features">Key Features (one per line)</Label>
                <Textarea
                  id="cs-features"
                  rows={3}
                  value={form.featuresText}
                  onChange={(e) => setForm((p) => ({ ...p, featuresText: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Case Study'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
