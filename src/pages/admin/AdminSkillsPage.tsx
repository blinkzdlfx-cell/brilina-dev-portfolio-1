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
import type { SkillCategoryItem, SkillItem } from '../../types/portfolio';
import { normalizeSlug } from '../../../shared/validation';

export function AdminSkillsPage() {
  const { getFreshToken } = useAuth();
  const [categories, setCategories] = useState<SkillCategoryItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [catName, setCatName] = useState('');
  const [skillOpen, setSkillOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Partial<SkillItem>>({
    name: '',
    categoryId: null,
    description: '',
    proficiencyLabel: '',
    learningStatus: 'production',
    displayOrder: 0,
    isVisible: true,
    publicationStatus: 'published',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const res = await adminApi.listSkills(token);
      setCategories(res.categories);
      setSkills(res.items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load skills.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Skills — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      const token = await getFreshToken();
      await adminApi.createSkillCategory(token, {
        name: catName.trim(),
        slug: normalizeSlug(catName),
        description: '',
        displayOrder: categories.length + 1,
        isVisible: true,
      });
      setCatName('');
      setSuccess('Added skill category.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add category.');
    }
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getFreshToken();
      if (editingSkill.id) {
        await adminApi.updateSkill(token, editingSkill.id, editingSkill);
        setSuccess(`Updated skill "${editingSkill.name}".`);
      } else {
        await adminApi.createSkill(token, editingSkill);
        setSuccess(`Added skill "${editingSkill.name}".`);
      }
      setSkillOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Skills & Categories"
        description="Organize technical competencies and distinguish project-proven skills from active learning."
        action={
          <Button
            type="button"
            onClick={() => {
              setEditingSkill({
                name: '',
                categoryId: categories[0]?.id ?? null,
                description: '',
                proficiencyLabel: '',
                learningStatus: 'production',
                displayOrder: skills.length + 1,
                isVisible: true,
                publicationStatus: 'published',
              });
              setSkillOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Skill</span>
          </Button>
        }
      />

      <FeedbackBanner error={error} success={success} />

      {/* Categories Strip */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
          Skill Categories
        </h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <div
              key={c.id}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
            >
              <span className="font-medium text-[var(--text-primary)]">{c.name}</span>
              <ConfirmDeleteButton
                itemName={c.name}
                onConfirm={async () => {
                  const token = await getFreshToken();
                  await adminApi.deleteSkillCategory(token, c.id);
                  await loadAll();
                }}
              />
            </div>
          ))}
        </div>
        <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2 pt-1">
          <Input
            placeholder="New category name (e.g. Databases)"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            className="w-64"
          />
          <Button type="submit" variant="secondary" size="sm">
            Add Category
          </Button>
        </form>
      </section>

      {/* Skills Table */}
      {loading ? (
        <div className="h-40 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Skill</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Experience Type</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {skills.map((skill) => (
                <tr key={skill.id}>
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                    {skill.name}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {skill.categoryId ? catMap.get(skill.categoryId) || '—' : 'Uncategorized'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-muted)]">
                    {skill.learningStatus === 'learning'
                      ? 'Currently learning'
                      : 'Completed projects'}
                  </td>
                  <td className="px-4 py-3">
                    <PublicationText status={skill.publicationStatus} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingSkill(skill);
                          setSkillOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                      <ConfirmDeleteButton
                        itemName={skill.name}
                        onConfirm={async () => {
                          const token = await getFreshToken();
                          await adminApi.deleteSkill(token, skill.id);
                          await loadAll();
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={skillOpen} onOpenChange={setSkillOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSkill.id ? 'Edit Skill' : 'New Skill'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveSkill} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="skill-name">Skill Name</Label>
              <Input
                id="skill-name"
                required
                value={editingSkill.name || ''}
                onChange={(e) => setEditingSkill((p) => ({ ...p, name: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="skill-cat">Category</Label>
                <select
                  id="skill-cat"
                  value={editingSkill.categoryId || ''}
                  onChange={(e) =>
                    setEditingSkill((p) => ({ ...p, categoryId: e.target.value || null }))
                  }
                  className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="skill-type">Experience Context</Label>
                <select
                  id="skill-type"
                  value={editingSkill.learningStatus || 'production'}
                  onChange={(e) =>
                    setEditingSkill((p) => ({
                      ...p,
                      learningStatus: e.target.value as 'production' | 'learning',
                    }))
                  }
                  className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  <option value="production">Used in completed projects</option>
                  <option value="learning">Currently learning / exploring</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="skill-desc">Description</Label>
              <Textarea
                id="skill-desc"
                rows={2}
                value={editingSkill.description || ''}
                onChange={(e) =>
                  setEditingSkill((p) => ({ ...p, description: e.target.value }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="skill-label">Optional Label</Label>
                <Input
                  id="skill-label"
                  placeholder="e.g. Production"
                  value={editingSkill.proficiencyLabel || ''}
                  onChange={(e) =>
                    setEditingSkill((p) => ({ ...p, proficiencyLabel: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="skill-order">Order</Label>
                <Input
                  id="skill-order"
                  type="number"
                  value={editingSkill.displayOrder ?? 0}
                  onChange={(e) =>
                    setEditingSkill((p) => ({
                      ...p,
                      displayOrder: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="skill-pub">Status</Label>
                <select
                  id="skill-pub"
                  value={editingSkill.publicationStatus || 'published'}
                  onChange={(e) =>
                    setEditingSkill((p) => ({
                      ...p,
                      publicationStatus: e.target.value as SkillItem['publicationStatus'],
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
                id="skill-vis"
                checked={editingSkill.isVisible !== false}
                onCheckedChange={(checked) =>
                  setEditingSkill((p) => ({ ...p, isVisible: checked }))
                }
              />
              <Label htmlFor="skill-vis">Visible on public site</Label>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSkillOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Skill'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
