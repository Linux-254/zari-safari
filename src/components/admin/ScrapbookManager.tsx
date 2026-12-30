import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Pencil,
  Play,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  isAllowedImageUrl,
  removeScrapbookItem,
  saveScrapbookItem,
  slugify,
} from '../../lib/cmsService';
import { IMAGE_KEY_OPTIONS } from '../../lib/media';
import {
  isSupabaseConfigured,
  uploadSafariMediaFile,
} from '../../lib/supabase';
import {
  DEFAULT_TOUR_CATEGORIES,
  ImageKey,
  ScrapbookFrameRatio,
  ScrapbookItem,
  ScrapbookTilt,
  SUGGESTED_SERVICE_CATEGORIES,
} from '../../lib/types';
import { VisualPlate } from '../VisualPlate';
import { AdminFilterBar } from './AdminFilterBar';
import { AdminPagination, ClearFiltersButton, usePagination } from './AdminPagination';

interface ScrapbookManagerProps {
  items: ScrapbookItem[];
  customCategories?: string[];
  adminUid: string;
  showcaseMode?: boolean;
  onShowcaseChange?: (next: ScrapbookItem[]) => void;
  onChanged: () => Promise<void>;
  onStatus: (msg: string) => void;
}

const TILT_OPTIONS: {
  value: ScrapbookTilt;
  label: string;
  shortLabel: string;
  previewClass: string;
}[] = [
  { value: 'left-lg', label: 'Tilted Left', shortLabel: 'Left 3°', previewClass: '-rotate-[3.2deg]' },
  { value: 'left-sm', label: 'Gentle Left', shortLabel: 'Left 1.5°', previewClass: '-rotate-[1.6deg]' },
  { value: 'right-sm', label: 'Gentle Right', shortLabel: 'Right 1.5°', previewClass: 'rotate-[1.8deg]' },
  { value: 'right-lg', label: 'Tilted Right', shortLabel: 'Right 3°', previewClass: 'rotate-[3.4deg]' },
];

const RATIO_OPTIONS: { value: ScrapbookFrameRatio; label: string }[] = [
  { value: 'portrait', label: 'Tall (4:5)' },
  { value: 'square', label: 'Square (1:1)' },
  { value: 'landscape', label: 'Wide (5:4)' },
];

const EMPTY_SHOT: Omit<ScrapbookItem, 'id' | 'createdAt' | 'updatedAt'> = {
  slug: '',
  caption: '',
  location: '',
  frameCode: '',
  categoryTag: 'Wildlife Safari',
  tilt: 'left-sm',
  frameRatio: 'portrait',
  imageKey: 'mara-lion',
  imageUrl: '',
  galleryUrls: [],
  videoUrl: '',
  published: true,
  sortOrder: 10,
};

export function ScrapbookManager({
  items,
  customCategories = [],
  adminUid,
  showcaseMode = false,
  onShowcaseChange,
  onChanged,
  onStatus,
}: ScrapbookManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_SHOT);
  const [saving, setSaving] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<'cover' | 'stack' | 'video' | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'hidden'>('all');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'stack' | 'video'>('all');

  const tagOptions = useMemo(() => {
    const merged = [
      ...DEFAULT_TOUR_CATEGORIES,
      ...customCategories,
      ...SUGGESTED_SERVICE_CATEGORIES,
      ...items.map((i) => i.categoryTag ?? '').filter(Boolean),
    ];
    return Array.from(new Set(merged));
  }, [customCategories, items]);

  const filterTags = useMemo(() => {
    const present = Array.from(
      new Set(items.map((i) => i.categoryTag ?? '').filter(Boolean))
    );
    return ['All', ...present];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (tagFilter !== 'All' && item.categoryTag !== tagFilter) return false;
      if (statusFilter === 'live' && !item.published) return false;
      if (statusFilter === 'hidden' && item.published) return false;
      if (mediaFilter === 'stack' && (item.galleryUrls?.length ?? 0) === 0) return false;
      if (mediaFilter === 'video' && !item.videoUrl) return false;
      if (!q) return true;
      return (
        item.location.toLowerCase().includes(q) ||
        item.caption.toLowerCase().includes(q) ||
        (item.categoryTag ?? '').toLowerCase().includes(q) ||
        (item.frameCode ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, tagFilter, statusFilter, mediaFilter]);

  const pagination = usePagination(filteredItems, 6);
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    tagFilter !== 'All' ||
    statusFilter !== 'all' ||
    mediaFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setTagFilter('All');
    setStatusFilter('all');
    setMediaFilter('all');
    pagination.setPage(1);
  };

  const startCreate = () => {
    setEditingId(null);
    const nextIdx = items.length + 1;
    const defaultTilts: ScrapbookTilt[] = [
      'left-lg',
      'right-sm',
      'left-sm',
      'right-lg',
    ];
    setForm({
      ...EMPTY_SHOT,
      frameCode: `35MM · #${String(nextIdx).padStart(2, '0')}`,
      tilt: defaultTilts[nextIdx % defaultTilts.length],
      sortOrder: nextIdx,
    });
    setError('');
    setFormOpen(true);
  };

  const startEdit = (shot: ScrapbookItem) => {
    setEditingId(shot.id);
    setForm({
      slug: shot.slug,
      caption: shot.caption,
      location: shot.location,
      frameCode: shot.frameCode ?? '',
      categoryTag: shot.categoryTag ?? '',
      tilt: shot.tilt,
      frameRatio: shot.frameRatio ?? 'portrait',
      imageKey: shot.imageKey,
      imageUrl: shot.imageUrl ?? '',
      galleryUrls: (shot.galleryUrls ?? []).slice(0, 4),
      videoUrl: shot.videoUrl ?? '',
      published: shot.published,
      sortOrder: shot.sortOrder,
    });
    setError('');
    setFormOpen(true);
  };

  const handleDuplicate = (shot: ScrapbookItem) => {
    setEditingId(null);
    const nextIdx = items.length + 1;
    setForm({
      slug: slugify(`${shot.slug}-copy-${Date.now().toString().slice(-3)}`),
      caption: shot.caption,
      location: shot.location,
      frameCode: `35MM · #${String(nextIdx).padStart(2, '0')}`,
      categoryTag: shot.categoryTag ?? '',
      tilt: shot.tilt === 'left-lg' ? 'right-sm' : 'left-lg',
      frameRatio: shot.frameRatio ?? 'portrait',
      imageKey: shot.imageKey,
      imageUrl: shot.imageUrl ?? '',
      galleryUrls: (shot.galleryUrls ?? []).slice(0, 4),
      videoUrl: shot.videoUrl ?? '',
      published: false,
      sortOrder: nextIdx,
    });
    setError('');
    setFormOpen(true);
    onStatus(`Duplicated "${shot.location}" photo as a hidden draft.`);
  };

  const handleQuickToggle = async (shot: ScrapbookItem) => {
    setBusyId(shot.id);
    setError('');
    try {
      const nextPublished = !shot.published;
      if (showcaseMode && onShowcaseChange) {
        onShowcaseChange(
          items.map((item) =>
            item.id === shot.id ? { ...item, published: nextPublished } : item
          )
        );
        onStatus(
          `Preview: "${shot.location}" photo is now ${nextPublished ? 'Live' : 'Hidden'}.`
        );
        return;
      }

      await saveScrapbookItem(
        { ...shot, published: nextPublished },
        shot.id,
        adminUid
      );
      await onChanged();
      onStatus(
        `"${shot.location}" photo is now ${nextPublished ? 'Live' : 'Hidden'}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update photo.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReorder = async (shot: ScrapbookItem, delta: -1 | 1) => {
    setBusyId(shot.id);
    setError('');
    try {
      const nextOrder = Math.max(0, Math.min(999, (shot.sortOrder ?? 0) + delta));
      if (showcaseMode && onShowcaseChange) {
        const next = items
          .map((item) =>
            item.id === shot.id ? { ...item, sortOrder: nextOrder } : item
          )
          .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        onShowcaseChange(next);
        onStatus(`Preview: Moved "${shot.location}" photo to position #${nextOrder}.`);
        return;
      }

      await saveScrapbookItem({ ...shot, sortOrder: nextOrder }, shot.id, adminUid);
      await onChanged();
      onStatus(`Moved "${shot.location}" photo to position #${nextOrder}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reorder photo.');
    } finally {
      setBusyId(null);
    }
  };

  const handleUploadMedia = async (
    e: ChangeEvent<HTMLInputElement>,
    target: 'cover' | 'stack' | 'video'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setUploadingTarget(target);
    try {
      const publicUrl = await uploadSafariMediaFile(
        file,
        target === 'video' ? 'video' : 'image',
        'scrapbook'
      );
      if (target === 'cover') {
        setForm((prev) => ({ ...prev, imageUrl: publicUrl }));
        onStatus('Cover photo uploaded to Supabase Storage.');
      } else if (target === 'stack') {
        setForm((prev) => ({
          ...prev,
          galleryUrls: [...(prev.galleryUrls ?? []), publicUrl].slice(0, 4),
        }));
        onStatus('Extra stack photo uploaded to Supabase Storage.');
      } else {
        setForm((prev) => ({ ...prev, videoUrl: publicUrl }));
        onStatus('Video clip uploaded to Supabase Storage.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload file.');
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (uploadingTarget) {
      setError('Please wait for the media upload to finish before saving.');
      return;
    }
    if (form.location.trim().length < 2 || form.caption.trim().length < 2) {
      setError('Please add where the photo was taken and a short caption.');
      return;
    }
    const cleanUrl = (form.imageUrl ?? '').trim();
    if (cleanUrl && !isAllowedImageUrl(cleanUrl)) {
      setError('Photo link must start with https:// or /images/... (.jpg, .png, .webp).');
      return;
    }

    const rawExtras = (form.galleryUrls ?? []).map((u) => u.trim()).filter(Boolean);
    if (rawExtras.length > 4) {
      setError('Each scrapbook stack supports up to 5 photos total (1 cover + 4 extra).');
      return;
    }
    const invalidExtra = rawExtras.find((u) => !isAllowedImageUrl(u));
    if (invalidExtra) {
      setError('Every extra photo link must start with https:// or /images/... (.jpg, .png, .webp).');
      return;
    }

    const cleanVideoUrl = (form.videoUrl ?? '').trim();
    if (
      cleanVideoUrl &&
      !/^https:\/\/[^\s]+$/i.test(cleanVideoUrl) &&
      !/^\/videos\/[a-zA-Z0-9_-]+\.(mp4|webm)$/i.test(cleanVideoUrl)
    ) {
      setError('Video link must start with https:// or /videos/... (.mp4 or .webm).');
      return;
    }

    const payloadShot = {
      ...form,
      imageUrl: cleanUrl || undefined,
      galleryUrls: rawExtras.length > 0 ? rawExtras : undefined,
      videoUrl: cleanVideoUrl || undefined,
    };

    if (showcaseMode && onShowcaseChange) {
      const slug = slugify(form.slug || form.caption) || `roll-${Date.now()}`;
      const id = editingId || slug;
      const nextShot: ScrapbookItem = {
        ...payloadShot,
        id,
        slug,
      };
      const exists = items.some((item) => item.id === id);
      const nextList = exists
        ? items.map((item) => (item.id === id ? nextShot : item))
        : [...items, nextShot];
      onShowcaseChange(
        nextList.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      );
      setFormOpen(false);
      onStatus(
        editingId
          ? 'Preview: Photo print updated locally.'
          : 'Preview: New photo pinned to Client Scrapbook.'
      );
      return;
    }

    setSaving(true);
    try {
      await saveScrapbookItem(
        payloadShot,
        editingId || undefined,
        adminUid
      );
      await onChanged();
      setFormOpen(false);
      onStatus(
        editingId ? 'Photo print updated.' : 'New photo pinned to the Client Scrapbook.'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save photo print.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (shot: ScrapbookItem) => {
    setError('');
    setBusyId(shot.id);
    try {
      if (showcaseMode && onShowcaseChange) {
        onShowcaseChange(items.filter((item) => item.id !== shot.id));
        setConfirmDeleteId(null);
        onStatus(`Removed "${shot.location}" from showcase preview.`);
        return;
      }

      await removeScrapbookItem(shot.id);
      setConfirmDeleteId(null);
      await onChanged();
      onStatus(`Removed "${shot.location}" from the scrapbook.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete photo.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const previewTilt =
    TILT_OPTIONS.find((t) => t.value === form.tilt)?.previewClass ??
    '-rotate-[1.6deg]';
  const previewRatio =
    form.frameRatio === 'landscape'
      ? 'aspect-[5/4]'
      : form.frameRatio === 'square'
        ? 'aspect-square'
        : 'aspect-[4/5]';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl text-[#122117]">
            Photo Studio · Client Scrapbook
          </h2>
          <p className="text-sm text-[#1B2E1F]/75">
            Pin real guest moments and expedition prints. Choose any trip
            chapter and preview your tilted Polaroid frame before publishing.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Post New Photo
        </button>
      </div>

      <AdminFilterBar
        searchQuery={searchQuery}
        onSearchChange={(value) => {
          setSearchQuery(value);
          pagination.setPage(1);
        }}
        searchPlaceholder="Search place, story caption..."
        searchAriaLabel="Search scrapbook prints"
        selectFilter={{
          ariaLabel: 'Filter by media type',
          value: mediaFilter,
          onChange: (value) => {
            setMediaFilter(value as 'all' | 'stack' | 'video');
            pagination.setPage(1);
          },
          options: [
            { value: 'all', label: 'All media' },
            { value: 'stack', label: 'Stacks (2–5)' },
            { value: 'video', label: 'Includes video' },
          ],
        }}
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'live', label: 'Live' },
          { id: 'hidden', label: 'Hidden' },
        ]}
        activeTab={statusFilter}
        onTabChange={(id) => {
          setStatusFilter(id as 'all' | 'live' | 'hidden');
          pagination.setPage(1);
        }}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
        countText={`${filteredItems.length} of ${items.length}`}
        secondaryRail={
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 route-rail-scroll">
            {filterTags.map((tag) => {
              const active = tagFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setTagFilter(tag);
                    pagination.setPage(1);
                  }}
                  className={`min-h-[28px] sm:min-h-[32px] px-2.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1B2E1F] text-[#FFFCF5] border-[#1B2E1F]'
                      : 'bg-[#F4EFE5]/55 text-[#122117] border-[#1B2E1F]/14 hover:border-[#1B2E1F]/40'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        }
      />

      {error ? (
        <p className="text-sm text-[#8a3a1d] bg-[#B8613B]/10 border border-[#B8613B]/30 rounded-xl px-4 py-3">
          {error}
        </p>
      ) : null}

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="bg-[#FFFCF5] border border-[#1B2E1F]/18 rounded-2xl p-3.5 sm:p-6 space-y-3 sm:space-y-5 shadow-sm"
        >
          <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-[#1B2E1F]/10">
            <h3 className="font-display text-lg sm:text-xl text-[#122117]">
              {editingId ? 'Edit Scrapbook Print' : 'Pin a New Scrapbook Print'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close photo editor"
              className="w-8 h-8 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-xl border border-[#1B2E1F]/20 hover:bg-[#F4EFE5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6">
            <div className="lg:col-span-8 space-y-2.5 sm:space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:gap-4">
                <label className="space-y-1 text-[11px] sm:text-sm">
                  <span className="font-medium block">Where was it taken? *</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Maasai Mara, Kenya"
                    className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg sm:rounded-xl bg-[#F4EFE5]/50 border border-[#1B2E1F]/20 text-xs sm:text-sm"
                  />
                </label>

                <label className="space-y-1 text-[11px] sm:text-sm">
                  <span className="font-medium block">Experience Chapter</span>
                  <input
                    type="text"
                    list="scrapbook-category-options"
                    maxLength={60}
                    value={form.categoryTag ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, categoryTag: e.target.value })
                    }
                    placeholder="e.g. Wildlife Safari"
                    className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg sm:rounded-xl bg-[#F4EFE5]/50 border border-[#1B2E1F]/20 text-xs sm:text-sm"
                  />
                  <datalist id="scrapbook-category-options">
                    {tagOptions.map((opt) => (
                      <option key={opt} value={opt} />
                    ))}
                  </datalist>
                </label>
              </div>

              <label className="block space-y-1 text-[11px] sm:text-sm">
                <span className="font-medium block">Photo Story / Guest Memory *</span>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={form.caption}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                  placeholder="Golden hour cheetah tracks before breakfast by the Mara River."
                  className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg sm:rounded-xl bg-[#F4EFE5]/50 border border-[#1B2E1F]/20 text-xs sm:text-sm"
                />
              </label>

              {/* Non-tech visual tilt & crop buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                <div className="space-y-1 text-[11px] sm:text-sm">
                  <span className="font-medium block">Print Tilt</span>
                  <div className="grid grid-cols-4 sm:grid-cols-2 gap-1 sm:gap-1.5">
                    {TILT_OPTIONS.map((t) => {
                      const active = form.tilt === t.value;
                      return (
                        <button
                          key={t.value}
                          type="button"
                          onClick={() => setForm({ ...form, tilt: t.value })}
                          className={`min-h-[32px] sm:min-h-[38px] px-1.5 sm:px-2.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1B2E1F] text-[#FFFCF5] border-[#1B2E1F]'
                              : 'bg-[#F4EFE5]/60 text-[#122117] border-[#1B2E1F]/15 hover:border-[#B8613B]'
                          }`}
                        >
                          {t.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1 text-[11px] sm:text-sm">
                  <span className="font-medium block">Frame Shape</span>
                  <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
                    {RATIO_OPTIONS.map((r) => {
                      const active = (form.frameRatio ?? 'portrait') === r.value;
                      return (
                        <button
                          key={r.value}
                          type="button"
                          onClick={() =>
                            setForm({ ...form, frameRatio: r.value })
                          }
                          className={`min-h-[32px] sm:min-h-[38px] px-1.5 sm:px-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1B2E1F] text-[#FFFCF5] border-[#1B2E1F]'
                              : 'bg-[#F4EFE5]/60 text-[#122117] border-[#1B2E1F]/15 hover:border-[#B8613B]'
                          }`}
                        >
                          {r.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Photo Stack (up to 5 total) & Optional Video */}
              <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm bg-[#F4EFE5]/55 rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 border border-[#1B2E1F]/10">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <label htmlFor="scrapbook-cover-url" className="font-medium text-[11px] sm:text-xs">
                      Photo 1 · Cover (upload or link)
                    </label>
                    {isSupabaseConfigured ? (
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-[10px] sm:text-[11px] font-semibold hover:bg-[#122117] transition-colors cursor-pointer">
                        {uploadingTarget === 'cover' ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Upload className="w-3 h-3" />
                        )}
                        <span>{uploadingTarget === 'cover' ? 'Uploading...' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingTarget !== null}
                          onChange={(e) => void handleUploadMedia(e, 'cover')}
                          className="sr-only"
                        />
                      </label>
                    ) : null}
                  </div>
                  <input
                    id="scrapbook-cover-url"
                    type="text"
                    maxLength={500}
                    value={form.imageUrl ?? ''}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://... or /images/scrapbook/..."
                    className="w-full min-h-[34px] sm:min-h-[42px] px-2.5 sm:px-3 rounded-lg sm:rounded-xl bg-[#FFFCF5] border border-[#1B2E1F]/20 font-mono text-[11px] sm:text-xs"
                  />
                </div>

                <div className="space-y-1.5 pt-1.5 border-t border-[#1B2E1F]/10">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[11px] sm:text-xs font-medium text-[#122117] inline-flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-[#B8613B]" />
                      Stack ({1 + (form.galleryUrls ?? []).length}/5)
                    </span>
                    <div className="flex items-center gap-1">
                      {isSupabaseConfigured ? (
                        <label
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#B8613B] text-[#FFFCF5] text-[10px] sm:text-[11px] font-semibold hover:bg-[#9c4f2e] transition-colors ${
                            (form.galleryUrls ?? []).length >= 4 || uploadingTarget !== null
                              ? 'opacity-40 pointer-events-none'
                              : 'cursor-pointer'
                          }`}
                        >
                          {uploadingTarget === 'stack' ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Upload className="w-3 h-3" />
                          )}
                          <span>{uploadingTarget === 'stack' ? 'Uploading...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={(form.galleryUrls ?? []).length >= 4 || uploadingTarget !== null}
                            onChange={(e) => void handleUploadMedia(e, 'stack')}
                            className="sr-only"
                          />
                        </label>
                      ) : null}
                      <button
                        type="button"
                        disabled={(form.galleryUrls ?? []).length >= 4}
                        onClick={() =>
                          setForm({
                            ...form,
                            galleryUrls: [...(form.galleryUrls ?? []), ''],
                          })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-[10px] sm:text-[11px] font-semibold hover:bg-[#122117] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        Add link
                      </button>
                    </div>
                  </div>

                  {(form.galleryUrls ?? []).map((url, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        maxLength={500}
                        value={url}
                        onChange={(e) => {
                          const next = [...(form.galleryUrls ?? [])];
                          next[idx] = e.target.value;
                          setForm({ ...form, galleryUrls: next });
                        }}
                        placeholder={`Photo ${idx + 2} link`}
                        aria-label={`Extra photo ${idx + 2} web link`}
                        className="flex-1 min-w-0 min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-3 rounded-lg sm:rounded-xl bg-[#FFFCF5] border border-[#1B2E1F]/20 font-mono text-[11px] sm:text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (form.galleryUrls ?? []).filter((_, i) => i !== idx);
                          setForm({ ...form, galleryUrls: next });
                        }}
                        aria-label={`Remove photo ${idx + 2}`}
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-[#1B2E1F]/20 inline-flex items-center justify-center hover:bg-[#B8613B]/10 text-[#8a3a1d] cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-1 pt-1.5 border-t border-[#1B2E1F]/10">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <label
                      htmlFor="scrapbook-video-url"
                      className="text-[11px] sm:text-xs font-medium text-[#122117] inline-flex items-center gap-1"
                    >
                      <Play className="w-3.5 h-3.5 text-[#B8613B]" />
                      Video Clip (MP4/WebM)
                    </label>
                    {isSupabaseConfigured ? (
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-[10px] sm:text-[11px] font-semibold hover:bg-[#122117] transition-colors cursor-pointer">
                        {uploadingTarget === 'video' ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Upload className="w-3 h-3" />
                        )}
                        <span>{uploadingTarget === 'video' ? 'Uploading...' : 'Upload Video'}</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime"
                          disabled={uploadingTarget !== null}
                          onChange={(e) => void handleUploadMedia(e, 'video')}
                          className="sr-only"
                        />
                      </label>
                    ) : null}
                  </div>
                  <input
                    id="scrapbook-video-url"
                    type="text"
                    maxLength={500}
                    value={form.videoUrl ?? ''}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    placeholder="/videos/safari-cruiser-dirt-road.mp4 or https://..."
                    className="w-full min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-3 rounded-lg sm:rounded-xl bg-[#FFFCF5] border border-[#1B2E1F]/20 font-mono text-[11px] sm:text-xs"
                  />
                </div>
              </div>

              {/* Visual Clickable Photo Thumbnail Picker */}
              <div className="space-y-1 text-[11px] sm:text-sm">
                <span className="font-medium block">
                  House Photo Fallback (tap to choose)
                </span>
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 sm:gap-2 max-h-[112px] sm:max-h-[190px] overflow-y-auto p-0.5 sm:p-1">
                  {IMAGE_KEY_OPTIONS.map((opt) => {
                    const active = form.imageKey === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setForm({ ...form, imageKey: opt.value as ImageKey })
                        }
                        className={`relative aspect-square rounded-lg sm:rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          active
                            ? 'border-[#B8613B] ring-2 ring-[#B8613B]/35'
                            : 'border-transparent hover:border-[#1B2E1F]/35'
                        }`}
                      >
                        <VisualPlate
                          imageKey={opt.value}
                          title={opt.label}
                          className="w-full h-full"
                        />
                        {active ? (
                          <span className="absolute top-1 right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#B8613B] text-[#FFFCF5] inline-flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:gap-4 items-center">
                <label className="space-y-1 text-[11px] sm:text-sm">
                  <span className="font-medium block">Film Corner Stamp</span>
                  <input
                    type="text"
                    maxLength={30}
                    value={form.frameCode ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, frameCode: e.target.value })
                    }
                    placeholder="35MM · #07"
                    className="w-full min-h-[36px] sm:min-h-[42px] px-2.5 sm:px-3 rounded-lg sm:rounded-xl bg-[#F4EFE5]/50 border border-[#1B2E1F]/20 font-mono text-xs"
                  />
                </label>

                <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer pt-4">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) =>
                      setForm({ ...form, published: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#1B2E1F]"
                  />
                  <span>Live in Scrapbook</span>
                </label>
              </div>
            </div>

            {/* Live tilted Polaroid preview — compact strip on mobile, Polaroid sidebar on desktop */}
            <div className="lg:col-span-4 bg-[#EAE3D5] rounded-xl sm:rounded-2xl p-3 sm:p-6 flex flex-row lg:flex-col items-center justify-start lg:justify-center gap-3 lg:gap-0 border border-[#1B2E1F]/12">
              <p className="hidden lg:block font-mono text-[10px] uppercase tracking-wider text-[#1B2E1F]/60 mb-4">
                Live Print Preview
              </p>
              {(() => {
                const previewExtrasCount = (form.galleryUrls ?? []).filter((u) => u.trim()).length;
                const previewStackTotal = 1 + previewExtrasCount;
                const previewHasVideo = Boolean((form.videoUrl ?? '').trim());
                return (
                  <div className="relative w-24 sm:w-32 lg:w-48 shrink-0">
                    {previewStackTotal >= 3 ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-[#E6DEC9] border border-[#122117]/10 -rotate-[5deg] translate-x-1 translate-y-1.5 shadow-sm"
                      />
                    ) : null}
                    {previewStackTotal >= 2 || previewHasVideo ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-[#F3ECD9] border border-[#122117]/10 rotate-[3.5deg] -translate-x-1 translate-y-1 shadow-sm"
                      />
                    ) : null}
                    <div
                      className={`relative z-10 w-full bg-[#FFFCF5] p-1.5 pb-2.5 lg:p-2.5 lg:pb-4 shadow-[0_14px_28px_-10px_rgba(18,33,23,0.28)] border border-[#122117]/10 transition-transform ${previewTilt}`}
                    >
                      <span
                        aria-hidden="true"
                        className="hidden lg:block absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-2 w-12 h-3.5 bg-[#E3C98B]/80 border border-[#122117]/10"
                      />
                      <div
                        className={`relative w-full ${previewRatio} overflow-hidden bg-[#122117]`}
                      >
                        <VisualPlate
                          imageKey={form.imageKey}
                          imageUrl={form.imageUrl}
                          title={form.location || 'Preview'}
                          className="w-full h-full"
                        />
                        {previewStackTotal > 1 || previewHasVideo ? (
                          <div className="absolute top-1 left-1 flex items-center gap-1">
                            {previewStackTotal > 1 ? (
                              <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-black/70 text-[#FFFCF5] font-mono text-[8px] lg:text-[9px] tabular-nums">
                                <Layers className="w-2.5 h-2.5" />
                                {previewStackTotal}
                              </span>
                            ) : null}
                            {previewHasVideo ? (
                              <span className="inline-flex items-center justify-center w-4 h-4 lg:w-5 lg:h-5 rounded-full bg-[#C9A35A] text-[#0B140E]">
                                <Play className="w-2 h-2 lg:w-2.5 lg:h-2.5 fill-current ml-0.5" />
                              </span>
                            ) : null}
                          </div>
                        ) : null}
                        <span className="hidden lg:inline-block absolute bottom-1.5 left-1.5 font-mono text-[9px] px-1.5 py-0.5 bg-[#0B140E]/70 text-[#F4EFE5]">
                          {form.frameCode || '35MM'}
                        </span>
                      </div>
                      <div className="hidden lg:block pt-2 space-y-0.5">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#B8613B] truncate">
                          {form.location || 'Location'}
                        </p>
                        <p className="font-display text-sm leading-snug text-[#122117] line-clamp-2">
                          {form.caption || 'Write a short roll-camera memory here...'}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}
              <div className="lg:hidden min-w-0 space-y-0.5">
                <p className="font-mono text-[9px] uppercase tracking-wider text-[#1B2E1F]/60">
                  Live Print Preview · {form.frameCode || '35MM'}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#B8613B] truncate">
                  {form.location || 'Location'}
                </p>
                <p className="font-display text-sm leading-snug text-[#122117] line-clamp-2">
                  {form.caption || 'Write a short roll-camera memory here...'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-row gap-2 sm:gap-3 pt-2 border-t border-[#1B2E1F]/10">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 sm:flex-none min-h-[40px] sm:min-h-[44px] px-5 sm:px-6 py-2 rounded-lg sm:rounded-xl bg-[#1B2E1F] text-[#FFFCF5] text-xs sm:text-sm font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Photo Print'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[40px] sm:min-h-[44px] px-4 sm:px-5 py-2 rounded-lg sm:rounded-xl border border-[#1B2E1F]/20 text-xs sm:text-sm cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {/* Scrapbook Background-Image Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {pagination.pageItems.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3 bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-[#1B2E1F]/65">
              {items.length === 0
                ? 'No scrapbook photos found yet. Tap "Post New Photo" above to add your first shot.'
                : 'No scrapbook prints match your search or filters.'}
            </p>
            {hasActiveFilters ? <ClearFiltersButton onClick={resetFilters} /> : null}
          </div>
        ) : (
          pagination.pageItems.map((shot) => {
            const busy = busyId === shot.id;
            const confirming = confirmDeleteId === shot.id;
            return (
              <article
                key={shot.id}
                className="group relative rounded-2xl overflow-hidden min-h-[268px] flex flex-col justify-between bg-[#0B140E] border border-[#1B2E1F]/20 shadow-[0_14px_30px_rgba(11,20,14,0.18)]"
              >
                <VisualPlate
                  imageKey={shot.imageKey}
                  imageUrl={shot.imageUrl}
                  title={shot.location}
                  className="absolute inset-0 w-full h-full"
                  imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-[#0B140E]/68 via-[#0B140E]/34 to-[#0B140E]/92"
                />

                <div className="relative z-10 p-4 flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-black/55 backdrop-blur-sm text-[#DFB567] truncate max-w-[170px]">
                      {shot.frameCode || `#${shot.sortOrder}`} ·{' '}
                      {shot.categoryTag || 'General'}
                    </span>
                    {(shot.galleryUrls?.length ?? 0) > 0 ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/55 backdrop-blur-sm text-[#FFFCF5] font-mono text-[10px] tabular-nums">
                        <Layers className="w-3 h-3" />
                        {1 + (shot.galleryUrls?.length ?? 0)}
                      </span>
                    ) : null}
                    {shot.videoUrl ? (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#C9A35A] text-[#0B140E]">
                        <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                      </span>
                    ) : null}
                  </div>
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 rounded shrink-0 ${
                      shot.published
                        ? 'bg-[#C9A35A] text-[#0B140E] font-semibold'
                        : 'bg-black/60 text-[#F4EFE5]/85 backdrop-blur-sm'
                    }`}
                  >
                    {shot.published ? 'Live' : 'Hidden'}
                  </span>
                </div>

                <div className="relative z-10 p-4 pt-10 space-y-3">
                  <div className="space-y-1">
                    <h3 className="font-display text-xl text-[#FFFCF5] leading-snug drop-shadow-sm truncate">
                      {shot.location}
                    </h3>
                    <p className="text-xs text-[#F4EFE5]/85 line-clamp-2 leading-relaxed">
                      {shot.caption}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/16">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleReorder(shot, -1)}
                        aria-label={`Move ${shot.location} earlier`}
                        className="w-8 h-8 rounded-lg bg-black/45 backdrop-blur-sm border border-white/18 text-[#FFFCF5] inline-flex items-center justify-center hover:bg-black/70 cursor-pointer disabled:opacity-40"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleReorder(shot, 1)}
                        aria-label={`Move ${shot.location} later`}
                        className="w-8 h-8 rounded-lg bg-black/45 backdrop-blur-sm border border-white/18 text-[#FFFCF5] inline-flex items-center justify-center hover:bg-black/70 cursor-pointer disabled:opacity-40"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleQuickToggle(shot)}
                        aria-label={shot.published ? 'Hide print' : 'Publish print'}
                        className="w-8 h-8 rounded-lg bg-black/45 backdrop-blur-sm border border-white/18 text-[#FFFCF5] inline-flex items-center justify-center hover:bg-black/70 cursor-pointer disabled:opacity-40"
                      >
                        {shot.published ? (
                          <Eye className="w-3.5 h-3.5 text-[#DFB567]" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-[#F4EFE5]/70" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDuplicate(shot)}
                        aria-label={`Duplicate ${shot.location}`}
                        className="w-8 h-8 rounded-lg bg-black/45 backdrop-blur-sm border border-white/18 text-[#FFFCF5] inline-flex items-center justify-center hover:bg-black/70 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(shot)}
                        aria-label={`Edit ${shot.location}`}
                        className="w-8 h-8 rounded-lg bg-[#FFFCF5]/92 text-[#0B140E] inline-flex items-center justify-center hover:bg-[#C9A35A] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {confirming ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDelete(shot)}
                            className="h-8 px-2.5 rounded-lg bg-[#B8613B] text-[#FFFCF5] text-[11px] font-semibold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-8 px-2 rounded-lg bg-black/55 border border-white/20 text-[#FFFCF5] text-[11px] cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(shot.id)}
                          aria-label={`Delete ${shot.location}`}
                          className="w-8 h-8 rounded-lg bg-[#B8613B]/75 backdrop-blur-sm border border-[#ffb8a0]/35 text-[#FFFCF5] inline-flex items-center justify-center hover:bg-[#B8613B] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      <AdminPagination
        totalItems={pagination.totalItems}
        currentPage={pagination.page}
        pageSize={pagination.pageSize}
        itemLabel="prints"
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
