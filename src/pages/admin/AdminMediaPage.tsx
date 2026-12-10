import { useCallback, useEffect, useState } from 'react';
import { Copy, Pencil, Upload } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import {
  AdminPageHeader,
  ConfirmDeleteButton,
  FeedbackBanner,
} from '../../features/admin/AdminShared';
import { useAuth } from '../../hooks/useAuth';
import { formatFileSize } from '../../lib/utils';
import { adminApi } from '../../services/api';
import type { MediaAssetItem } from '../../types/portfolio';

export function AdminMediaPage() {
  const { getFreshToken } = useAuth();
  const [items, setItems] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editItem, setEditItem] = useState<MediaAssetItem | null>(null);
  const [editAlt, setEditAlt] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editVis, setEditVis] = useState<'public' | 'private'>('public');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getFreshToken();
      const res = await adminApi.listMedia(token);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load media library.');
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    document.title = 'Media Library — Brilina Dev Admin';
    void loadAll();
  }, [loadAll]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/svg+xml',
      'application/pdf',
    ];
    if (!allowedTypes.includes(file.type)) {
      setError('Choose a JPEG, PNG, WebP, AVIF, SVG, or PDF file.');
      return;
    }
    if (file.size < 1 || file.size > 25 * 1024 * 1024) {
      setError('Files must be between 1 byte and 25 MB.');
      return;
    }

    setUploading(true);
    setProgress(0);
    setError(null);
    setSuccess(null);

    try {
      const token = await getFreshToken();
      const form = new FormData();
      form.append('file', file);
      form.append('visibility', visibility);
      form.append('altText', file.name.replace(/\.[^.]+$/, ''));
      form.append('caption', '');

      if (file.type.startsWith('image/')) {
        try {
          const bitmap = await createImageBitmap(file);
          form.append('width', String(bitmap.width));
          form.append('height', String(bitmap.height));
          bitmap.close();
        } catch {
          // Dimensions are optional; the original file is still uploaded unchanged.
        }
      }

      await adminApi.uploadMedia(token, form, setProgress);
      setSuccess(`Uploaded original file "${file.name}" (${formatFileSize(file.size)}) to Neon Object Storage.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    try {
      const token = await getFreshToken();
      await adminApi.updateMedia(token, editItem.id, {
        altText: editAlt,
        caption: editCaption,
        visibility: editVis,
      });
      setSuccess('Updated media metadata.');
      setEditItem(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update metadata.');
    }
  };

  const handleDelete = async (item: MediaAssetItem) => {
    setError(null);
    setSuccess(null);
    try {
      const token = await getFreshToken();
      const res = await adminApi.deleteMedia(token, item.id);
      setSuccess(
        res.storageCleanupPending
          ? `Removed "${item.originalFileName}" from the library. Object cleanup needs a retry.`
          : `Removed "${item.originalFileName}" from Neon Object Storage.`
      );
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete media.');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Media Library"
        description="Uploads original files to private Neon Object Storage; public assets are delivered through the Cloudflare Worker."
      />
      <FeedbackBanner error={error} success={success} />

      {/* Upload Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Upload Original Asset
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            JPEG, PNG, WebP, AVIF, SVG, or PDF up to 25 MB. Original resolution and encoding are
            preserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Upload visibility"
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as 'public' | 'private')}
            className="h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
          >
            <option value="public">Public portfolio</option>
            <option value="private">Private / draft only</option>
          </select>

          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{uploading ? `Uploading ${progress}%` : 'Choose File'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml,application/pdf"
              onChange={handleFileChange}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No media assets uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between"
            >
              <div>
                {item.mimeType.startsWith('image/') ? (
                  <img
                    src={item.downloadUrl}
                    alt={item.altText || item.originalFileName}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover bg-[var(--bg-subtle)]"
                  />
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center bg-[var(--bg-subtle)] text-xs font-mono text-[var(--text-muted)]">
                    {item.mimeType}
                  </div>
                )}

                <div className="p-4 space-y-1.5">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {item.originalFileName}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {formatFileSize(item.fileSize)}
                    {item.width && item.height ? ` · ${item.width}×${item.height}` : ''} ·{' '}
                    {item.visibility}
                  </p>
                  {item.altText && (
                    <p className="text-xs text-[var(--text-secondary)] truncate">
                      Alt: {item.altText}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    void navigator.clipboard?.writeText(item.downloadUrl);
                    setSuccess(item.visibility === 'private' ? 'Copied a temporary private download URL (valid for 1 hour).' : 'Copied public asset URL.');
                  }}
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy URL</span>
                </Button>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditItem(item);
                      setEditAlt(item.altText);
                      setEditCaption(item.caption);
                      setEditVis(item.visibility);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Button>
                  <ConfirmDeleteButton
                    itemName={item.originalFileName}
                    onConfirm={() => handleDelete(item)}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={Boolean(editItem)} onOpenChange={(o) => !o && setEditItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Media Metadata</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveMeta} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="media-alt">Alt Text</Label>
              <Input
                id="media-alt"
                value={editAlt}
                onChange={(e) => setEditAlt(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="media-cap">Caption</Label>
              <Input
                id="media-cap"
                value={editCaption}
                onChange={(e) => setEditCaption(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="media-vis">Visibility</Label>
              <select
                id="media-vis"
                value={editVis}
                onChange={(e) => setEditVis(e.target.value as 'public' | 'private')}
                className="flex h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditItem(null)}>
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
