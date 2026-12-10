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
} from '../../features/admin/AdminShared';
import { useAuth } from '../../hooks/useAuth';
import { adminApi } from '../../services/api';
import {
  STARTER_ABOUT_CONTENT,
  STARTER_HOMEPAGE_CONTENT,
  STARTER_SITE_SETTINGS,
} from '../../../db/seed/starter';
import type {
  AboutContentDTO,
  HomepageContentDTO,
  SeoMetadataItem,
  SiteSettingsDTO,
  SocialLinkItem,
} from '../../types/portfolio';

export function AdminHomepagePage() {
  const { getFreshToken } = useAuth();
  const [form, setForm] = useState<HomepageContentDTO>(STARTER_HOMEPAGE_CONTENT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Homepage Content — Brilina Dev Admin';
    getFreshToken()
      .then((t) => adminApi.getSettings(t))
      .then((res) => {
        if (res.homepageContent) setForm(res.homepageContent);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load homepage content.'));
  }, [getFreshToken]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const token = await getFreshToken();
      await adminApi.saveHomepageContent(token, form);
      setSuccess('Homepage content saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save homepage content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Homepage Content"
        description="Edit hero messaging, calls to action, and homepage section copy."
      />
      <FeedbackBanner error={error} success={success} />

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
      >
        <div className="space-y-1.5">
          <Label htmlFor="hp-eyebrow">Hero Eyebrow</Label>
          <Input
            id="hp-eyebrow"
            value={form.heroEyebrow}
            onChange={(e) => setForm((p) => ({ ...p, heroEyebrow: e.target.value }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="hp-headline">Hero Headline</Label>
          <Input
            id="hp-headline"
            required
            value={form.heroHeadline}
            onChange={(e) => setForm((p) => ({ ...p, heroHeadline: e.target.value }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="hp-sub">Hero Subheadline</Label>
          <Textarea
            id="hp-sub"
            rows={3}
            required
            value={form.heroSubheadline}
            onChange={(e) => setForm((p) => ({ ...p, heroSubheadline: e.target.value }))}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="hp-cta1-lbl">Primary CTA Label</Label>
            <Input
              id="hp-cta1-lbl"
              required
              value={form.primaryCtaLabel}
              onChange={(e) => setForm((p) => ({ ...p, primaryCtaLabel: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hp-cta1-url">Primary CTA URL</Label>
            <Input
              id="hp-cta1-url"
              required
              value={form.primaryCtaUrl}
              onChange={(e) => setForm((p) => ({ ...p, primaryCtaUrl: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hp-cta2-lbl">Secondary CTA Label</Label>
            <Input
              id="hp-cta2-lbl"
              value={form.secondaryCtaLabel}
              onChange={(e) => setForm((p) => ({ ...p, secondaryCtaLabel: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hp-cta2-url">Secondary CTA URL</Label>
            <Input
              id="hp-cta2-url"
              value={form.secondaryCtaUrl}
              onChange={(e) => setForm((p) => ({ ...p, secondaryCtaUrl: e.target.value }))}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="hp-about-h">About Preview Heading</Label>
          <Input
            id="hp-about-h"
            value={form.aboutPreviewHeading}
            onChange={(e) => setForm((p) => ({ ...p, aboutPreviewHeading: e.target.value }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="hp-about-b">About Preview Body</Label>
          <Textarea
            id="hp-about-b"
            rows={3}
            value={form.aboutPreviewBody}
            onChange={(e) => setForm((p) => ({ ...p, aboutPreviewBody: e.target.value }))}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="hp-feat-t">Featured Projects Title</Label>
            <Input
              id="hp-feat-t"
              value={form.featuredSectionTitle}
              onChange={(e) => setForm((p) => ({ ...p, featuredSectionTitle: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hp-skill-t">Skills Section Title</Label>
            <Input
              id="hp-skill-t"
              value={form.skillsSectionTitle}
              onChange={(e) => setForm((p) => ({ ...p, skillsSectionTitle: e.target.value }))}
            />
          </div>
        </div>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Homepage Content'}
        </Button>
      </form>
    </div>
  );
}

export function AdminAboutPage() {
  const { getFreshToken } = useAuth();
  const [form, setForm] = useState<AboutContentDTO>(STARTER_ABOUT_CONTENT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'About Content — Brilina Dev Admin';
    getFreshToken()
      .then((t) => adminApi.getSettings(t))
      .then((res) => {
        if (res.aboutContent) setForm(res.aboutContent);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load about content.'));
  }, [getFreshToken]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const token = await getFreshToken();
      await adminApi.saveAboutContent(token, form);
      setSuccess('About page content saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save about content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="About Page Content"
        description="Edit biography, journey, working philosophy, and goals without touching source code."
      />
      <FeedbackBanner error={error} success={success} />

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
      >
        <div className="space-y-1.5">
          <Label htmlFor="ab-headline">Headline</Label>
          <Input
            id="ab-headline"
            required
            value={form.headline}
            onChange={(e) => setForm((p) => ({ ...p, headline: e.target.value }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ab-intro">Introduction</Label>
          <Textarea
            id="ab-intro"
            rows={2}
            value={form.introduction}
            onChange={(e) => setForm((p) => ({ ...p, introduction: e.target.value }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ab-bio">Biography</Label>
          <Textarea
            id="ab-bio"
            rows={4}
            value={form.biography}
            onChange={(e) => setForm((p) => ({ ...p, biography: e.target.value }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ab-journey">Development Journey</Label>
          <Textarea
            id="ab-journey"
            rows={3}
            value={form.journey}
            onChange={(e) => setForm((p) => ({ ...p, journey: e.target.value }))}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ab-phil">Professional Philosophy</Label>
            <Textarea
              id="ab-phil"
              rows={3}
              value={form.philosophy}
              onChange={(e) => setForm((p) => ({ ...p, philosophy: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ab-app">Working Approach</Label>
            <Textarea
              id="ab-app"
              rows={3}
              value={form.workingApproach}
              onChange={(e) => setForm((p) => ({ ...p, workingApproach: e.target.value }))}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ab-goals">Goals &amp; Interests</Label>
          <Textarea
            id="ab-goals"
            rows={3}
            value={form.goalsAndInterests}
            onChange={(e) => setForm((p) => ({ ...p, goalsAndInterests: e.target.value }))}
          />
        </div>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save About Content'}
        </Button>
      </form>
    </div>
  );
}

export function AdminSocialLinksPage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<SocialLinkItem[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<SocialLinkItem>>({
    platform: '',
    label: '',
    url: '',
    icon: 'link',
    displayOrder: 0,
    isVisible: true,
  });

  const loadAll = useCallback(async () => {
    try {
      const token = await getFreshToken();
      const res = await adminApi.listSocialLinks(token);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load social links.');
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Social Links — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getFreshToken();
      if (form.id) {
        await adminApi.updateSocialLink(token, form.id, form);
        setSuccess('Social link updated.');
      } else {
        await adminApi.createSocialLink(token, form);
        setSuccess('Social link added.');
      }
      setOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save social link.');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Social Links"
        description="Manage public GitHub, LinkedIn, and professional profile links."
        action={
          <Button
            type="button"
            onClick={() => {
              setForm({
                platform: '',
                label: '',
                url: '',
                icon: 'link',
                displayOrder: items.length + 1,
                isVisible: true,
              });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Link</span>
          </Button>
        }
      />
      <FeedbackBanner error={error} success={success} />

      <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="font-medium text-[var(--text-primary)]">{item.label}</p>
              <p className="text-xs text-[var(--text-muted)]">{item.url}</p>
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
                itemName={item.label}
                onConfirm={async () => {
                  const token = await getFreshToken();
                  await adminApi.deleteSocialLink(token, item.id);
                  await loadAll();
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? 'Edit Social Link' : 'Add Social Link'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="soc-plat">Platform</Label>
                <Input
                  id="soc-plat"
                  required
                  placeholder="GitHub"
                  value={form.platform || ''}
                  onChange={(e) => setForm((p) => ({ ...p, platform: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="soc-lbl">Display Label</Label>
                <Input
                  id="soc-lbl"
                  required
                  placeholder="GitHub"
                  value={form.label || ''}
                  onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="soc-url">URL</Label>
              <Input
                id="soc-url"
                type="url"
                required
                value={form.url || ''}
                onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="soc-vis"
                checked={form.isVisible !== false}
                onCheckedChange={(c) => setForm((p) => ({ ...p, isVisible: c }))}
              />
              <Label htmlFor="soc-vis">Visible on public site</Label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminSeoPage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<SeoMetadataItem[]>([]);
  const [selectedKey, setSelectedKey] = useState('home');
  const [form, setForm] = useState<SeoMetadataItem>({
    pageKey: 'home',
    title: '',
    description: '',
    ogTitle: '',
    ogDescription: '',
    ogImageUrl: '',
    canonicalUrl: '',
    robotsIndex: true,
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'SEO Settings — Brilina Dev Admin';
    getFreshToken()
      .then((t) => adminApi.listSeo(t))
      .then((res) => {
        setItems(res.items);
        const match = res.items.find((i) => i.pageKey === 'home');
        if (match) setForm(match);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load SEO settings.'));
  }, [getFreshToken]);

  const selectPage = (key: string) => {
    setSelectedKey(key);
    const match = items.find((i) => i.pageKey === key);
    setForm(
      match || {
        pageKey: key,
        title: `Brilina Dev — ${key}`,
        description: 'Brilina Dev Portfolio',
        ogTitle: '',
        ogDescription: '',
        ogImageUrl: '',
        canonicalUrl: '',
        robotsIndex: true,
      }
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getFreshToken();
      await adminApi.saveSeo(token, form);
      setSuccess(`Saved SEO metadata for "${form.pageKey}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save SEO.');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="SEO Settings"
        description="Configure meta titles, descriptions, and Open Graph data per route."
      />
      <FeedbackBanner error={error} success={success} />

      <div className="flex flex-wrap gap-2">
        {['home', 'projects', 'about', 'services', 'contact'].map((key) => (
          <Button
            key={key}
            type="button"
            variant={selectedKey === key ? 'default' : 'outline'}
            size="sm"
            onClick={() => selectPage(key)}
            className="capitalize"
          >
            {key}
          </Button>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
      >
        <div className="space-y-1.5">
          <Label htmlFor="seo-title">Meta Title</Label>
          <Input
            id="seo-title"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="seo-desc">Meta Description</Label>
          <Textarea
            id="seo-desc"
            rows={2}
            required
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="seo-ogt">Open Graph Title</Label>
            <Input
              id="seo-ogt"
              value={form.ogTitle}
              onChange={(e) => setForm((p) => ({ ...p, ogTitle: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="seo-can">Canonical URL</Label>
            <Input
              id="seo-can"
              type="url"
              value={form.canonicalUrl}
              onChange={(e) => setForm((p) => ({ ...p, canonicalUrl: e.target.value }))}
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Switch
            id="seo-idx"
            checked={form.robotsIndex}
            onCheckedChange={(c) => setForm((p) => ({ ...p, robotsIndex: c }))}
          />
          <Label htmlFor="seo-idx">Allow search engine indexing</Label>
        </div>
        <Button type="submit">Save SEO Metadata</Button>
      </form>
    </div>
  );
}

export function AdminSettingsPage() {
  const { getFreshToken } = useAuth();
  const [form, setForm] = useState<SiteSettingsDTO>(STARTER_SITE_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'General Settings — Brilina Dev Admin';
    getFreshToken()
      .then((t) => adminApi.getSettings(t))
      .then((res) => {
        if (res.siteSettings) setForm(res.siteSettings);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load settings.'));
  }, [getFreshToken]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const token = await getFreshToken();
      await adminApi.saveSiteSettings(token, form);
      setSuccess('General website settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="General Website Settings"
        description="Control branding, navigation labels, footer copy, theme defaults, and public section visibility."
      />
      <FeedbackBanner error={error} success={success} />

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="set-brand">Brand Wordmark</Label>
            <Input
              id="set-brand"
              required
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-title">Site Title</Label>
            <Input
              id="set-title"
              required
              value={form.siteTitle}
              onChange={(e) => setForm((p) => ({ ...p, siteTitle: e.target.value }))}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-desc">Site Description</Label>
          <Textarea
            id="set-desc"
            rows={2}
            value={form.siteDescription}
            onChange={(e) => setForm((p) => ({ ...p, siteDescription: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="set-email">Public Contact Email (Optional)</Label>
            <Input
              id="set-email"
              value={form.contactEmailPublic}
              onChange={(e) => setForm((p) => ({ ...p, contactEmailPublic: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-loc">Location (Optional)</Label>
            <Input
              id="set-loc"
              value={form.locationText}
              onChange={(e) => setForm((p) => ({ ...p, locationText: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-avail">Availability Note</Label>
            <Input
              id="set-avail"
              value={form.availabilityStatus}
              onChange={(e) => setForm((p) => ({ ...p, availabilityStatus: e.target.value }))}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-footer">Footer Text</Label>
          <Input
            id="set-footer"
            value={form.footerText}
            onChange={(e) => setForm((p) => ({ ...p, footerText: e.target.value }))}
          />
        </div>

        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Public Section Visibility
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {(
              Object.keys(form.sectionVisibility) as Array<keyof typeof form.sectionVisibility>
            ).map((key) => (
              <label key={key} className="flex items-center gap-2.5 text-sm capitalize">
                <Switch
                  checked={form.sectionVisibility[key]}
                  onCheckedChange={(checked) =>
                    setForm((p) => ({
                      ...p,
                      sectionVisibility: { ...p.sectionVisibility, [key]: checked },
                    }))
                  }
                />
                <span>{key}</span>
              </label>
            ))}
          </div>
        </div>

        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </form>
    </div>
  );
}
