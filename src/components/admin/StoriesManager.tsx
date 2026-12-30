import { Loader2, Pencil, Plus, Trash2, Upload, Video, X } from 'lucide-react';
import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { removeStory, saveStory, slugify } from '../../lib/cmsService';
import { IMAGE_KEY_OPTIONS } from '../../lib/media';
import { isSupabaseConfigured, uploadSafariMediaFile } from '../../lib/supabase';
import { ImageKey, Story } from '../../lib/types';
import { VisualPlate } from '../VisualPlate';
import { AdminFilterBar } from './AdminFilterBar';
import { AdminPagination, ClearFiltersButton, usePagination } from './AdminPagination';

interface StoriesManagerProps {
  stories: Story[];
  adminUid: string;
  showcaseMode?: boolean;
  onShowcaseChange?: (next: Story[]) => void;
  onChanged: () => Promise<void>;
  onStatus: (msg: string) => void;
}

const EMPTY_STORY: Omit<Story, 'id' | 'createdAt' | 'updatedAt'> = {
  slug: '',
  title: '',
  kicker: 'Field Notes',
  location: '',
  readTime: '3 min read',
  excerpt: '',
  body: '',
  imageKey: 'samburu-elephants',
  coverImageUrl: '',
  videoUrl: '',
  published: true,
  sortOrder: 10,
};

export function StoriesManager({
  stories,
  adminUid,
  showcaseMode = false,
  onShowcaseChange,
  onChanged,
  onStatus,
}: StoriesManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_STORY);
  const [saving, setSaving] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<'cover' | 'video' | null>(null);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((s) => {
      if (statusFilter === 'published' && !s.published) return false;
      if (statusFilter === 'draft' && s.published) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.excerpt.toLowerCase().includes(q) ||
        (s.location ?? '').toLowerCase().includes(q)
      );
    });
  }, [stories, searchQuery, statusFilter]);

  const pagination = usePagination(filteredStories, 6);
  const hasActiveFilters = searchQuery.trim().length > 0 || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    pagination.setPage(1);
  };

  const startCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_STORY, sortOrder: stories.length + 1 });
    setError('');
    setFormOpen(true);
  };

  const startEdit = (story: Story) => {
    setEditingId(story.id);
    setForm({
      slug: story.slug,
      title: story.title,
      kicker: story.kicker ?? '',
      location: story.location ?? '',
      readTime: story.readTime ?? '',
      excerpt: story.excerpt,
      body: story.body,
      imageKey: story.imageKey,
      coverImageUrl: story.coverImageUrl ?? '',
      videoUrl: story.videoUrl ?? '',
      published: story.published,
      sortOrder: story.sortOrder,
    });
    setError('');
    setFormOpen(true);
  };

  const handleUploadMedia = async (
    e: ChangeEvent<HTMLInputElement>,
    target: 'cover' | 'video'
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
        'stories'
      );
      if (target === 'cover') {
        setForm((prev) => ({ ...prev, coverImageUrl: publicUrl }));
        onStatus('Story cover photo uploaded to Supabase Storage.');
      } else {
        setForm((prev) => ({ ...prev, videoUrl: publicUrl }));
        onStatus('Story video reel uploaded to Supabase Storage.');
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
    if (form.title.trim().length < 3 || form.body.trim().length < 20) {
      setError('Title (3+ chars) and story text (20+ chars) are required.');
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

    const payloadStory = {
      ...form,
      coverImageUrl: form.coverImageUrl?.trim() || undefined,
      videoUrl: cleanVideoUrl || undefined,
    };

    if (showcaseMode && onShowcaseChange) {
      const slug = slugify(form.slug || form.title) || `story-${Date.now()}`;
      const id = editingId || slug;
      const nextStory: Story = {
        ...payloadStory,
        id,
        slug,
      };
      const exists = stories.some((s) => s.id === id);
      const nextList = exists
        ? stories.map((s) => (s.id === id ? nextStory : s))
        : [...stories, nextStory];
      onShowcaseChange(
        nextList.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      );
      setFormOpen(false);
      onStatus(
        editingId
          ? 'Preview: Story updated locally.'
          : 'Preview: Story added locally.'
      );
      return;
    }

    setSaving(true);
    try {
      await saveStory(payloadStory, editingId || undefined, adminUid);
      await onChanged();
      setFormOpen(false);
      onStatus(editingId ? 'Story updated.' : 'Story published.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save story.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (story: Story) => {
    setError('');
    try {
      if (showcaseMode && onShowcaseChange) {
        onShowcaseChange(stories.filter((s) => s.id !== story.id));
        onStatus(`Removed "${story.title}" from showcase preview.`);
        return;
      }

      await removeStory(story.id);
      await onChanged();
      onStatus(`Deleted "${story.title}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete story.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#122117]">
            Field Journal Stories
          </h2>
          <p className="text-sm text-[#1B2E1F]/75">
            Write and publish dispatches shown on the Stories page.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New story
        </button>
      </div>

      {error ? (
        <p className="text-sm text-[#8a3a1d] bg-[#B8613B]/10 border border-[#B8613B]/30 px-4 py-3">
          {error}
        </p>
      ) : null}

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="bg-[#FFFCF5] border border-[#1B2E1F]/18 rounded-xl p-3.5 sm:p-6 space-y-2.5 sm:space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-[#1B2E1F]/12">
            <h3 className="font-display text-lg sm:text-xl text-[#122117]">
              {editingId ? 'Edit story' : 'Write field story'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close story editor"
              className="w-8 h-8 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-lg border border-[#1B2E1F]/20 hover:bg-[#F4EFE5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-4">
            <label className="col-span-2 sm:col-span-1 space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Title</span>
              <input
                type="text"
                required
                maxLength={140}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              />
            </label>
            <label className="space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Kicker</span>
              <input
                type="text"
                maxLength={60}
                value={form.kicker ?? ''}
                onChange={(e) => setForm({ ...form, kicker: e.target.value })}
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              />
            </label>
            <label className="space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Location</span>
              <input
                type="text"
                maxLength={80}
                value={form.location ?? ''}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              />
            </label>
            <label className="col-span-2 sm:col-span-1 space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Visual plate</span>
              <select
                value={form.imageKey}
                onChange={(e) =>
                  setForm({ ...form, imageKey: e.target.value as ImageKey })
                }
                className="w-full min-h-[36px] sm:min-h-[44px] px-2 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              >
                {IMAGE_KEY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="col-span-2 sm:col-span-1 space-y-1 text-[11px] sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <label htmlFor="story-cover-url" className="font-medium block">
                  Cover photo URL (optional)
                </label>
                {isSupabaseConfigured ? (
                  <label
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-[10px] sm:text-[11px] font-semibold hover:bg-[#122117] transition-colors ${
                      uploadingTarget !== null ? 'opacity-45 pointer-events-none' : 'cursor-pointer'
                    }`}
                  >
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
                id="story-cover-url"
                type="url"
                maxLength={500}
                value={form.coverImageUrl ?? ''}
                onChange={(e) =>
                  setForm({ ...form, coverImageUrl: e.target.value })
                }
                placeholder="https://images.example.com/field-dispatch.jpg"
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono text-xs"
              />
            </div>
            <div className="col-span-2 sm:col-span-1 space-y-1 text-[11px] sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <label htmlFor="story-video-url" className="font-medium block">
                  Video reel (optional)
                </label>
                {isSupabaseConfigured ? (
                  <label
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#B8613B] text-[#FFFCF5] text-[10px] sm:text-[11px] font-semibold hover:bg-[#9c4f2e] transition-colors ${
                      uploadingTarget !== null ? 'opacity-45 pointer-events-none' : 'cursor-pointer'
                    }`}
                  >
                    {uploadingTarget === 'video' ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Video className="w-3 h-3" />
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
                id="story-video-url"
                type="text"
                maxLength={500}
                value={form.videoUrl ?? ''}
                onChange={(e) =>
                  setForm({ ...form, videoUrl: e.target.value })
                }
                placeholder="/videos/clip.mp4 or https://..."
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono text-xs"
              />
            </div>
          </div>

          <label className="block space-y-1 text-[11px] sm:text-sm">
            <span className="font-medium block">Excerpt</span>
            <textarea
              required
              rows={2}
              maxLength={400}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
            />
          </label>

          <label className="block space-y-1 text-[11px] sm:text-sm">
            <span className="font-medium block">
              Body copy (separate paragraphs with blank lines)
            </span>
            <textarea
              required
              rows={4}
              maxLength={4000}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="w-4 h-4 accent-[#1B2E1F]"
            />
            <span>Published publicly</span>
          </label>

          <div className="flex flex-row gap-2 sm:gap-3 pt-1">
            <button
              type="submit"
              disabled={saving || uploadingTarget !== null}
              className="flex-1 sm:flex-none min-h-[40px] sm:min-h-[42px] px-5 py-2 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-xs sm:text-sm font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save story'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[40px] sm:min-h-[42px] px-4 py-2 rounded-lg border border-[#1B2E1F]/22 text-xs sm:text-sm hover:bg-[#F4EFE5] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <AdminFilterBar
        searchQuery={searchQuery}
        onSearchChange={(value) => {
          setSearchQuery(value);
          pagination.setPage(1);
        }}
        searchPlaceholder="Search title, place, excerpt..."
        searchAriaLabel="Search stories"
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'published', label: 'Published' },
          { id: 'draft', label: 'Draft' },
        ]}
        activeTab={statusFilter}
        onTabChange={(id) => {
          setStatusFilter(id as 'all' | 'published' | 'draft');
          pagination.setPage(1);
        }}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
        countText={`${filteredStories.length} of ${stories.length}`}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pagination.pageItems.length === 0 ? (
          <div className="md:col-span-2 bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-[#1B2E1F]/65">
              {stories.length === 0
                ? 'No stories added yet.'
                : 'No stories match your search or filter.'}
            </p>
            {hasActiveFilters ? <ClearFiltersButton onClick={resetFilters} /> : null}
          </div>
        ) : (
          pagination.pageItems.map((story) => (
            <article
              key={story.id}
              className="group relative rounded-2xl overflow-hidden min-h-[248px] flex flex-col justify-between bg-[#0B140E] border border-[#1B2E1F]/20 shadow-[0_14px_30px_rgba(11,20,14,0.18)]"
            >
              <VisualPlate
                imageKey={story.imageKey}
                imageUrl={story.coverImageUrl}
                title={story.title}
                className="absolute inset-0 w-full h-full"
                imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#0B140E]/68 via-[#0B140E]/38 to-[#0B140E]/94"
              />

              <div className="relative z-10 p-4 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-black/55 backdrop-blur-sm text-[#DFB567] truncate">
                  {story.location || story.kicker || 'Field Journal'}
                </span>
                <span
                  className={`font-mono text-[10px] px-2 py-0.5 rounded shrink-0 ${
                    story.published
                      ? 'bg-[#C9A35A] text-[#0B140E] font-semibold'
                      : 'bg-black/60 text-[#F4EFE5]/85 backdrop-blur-sm'
                  }`}
                >
                  {story.published ? 'Published' : 'Draft'}
                </span>
              </div>

              <div className="relative z-10 p-4 pt-10 space-y-3">
                <div className="space-y-1">
                  <h3 className="font-display text-xl text-[#FFFCF5] leading-snug line-clamp-2 drop-shadow-sm">
                    {story.title}
                  </h3>
                  <p className="text-xs text-[#F4EFE5]/84 line-clamp-2 leading-relaxed">
                    {story.excerpt}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-white/16">
                  <button
                    type="button"
                    onClick={() => startEdit(story)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-lg bg-[#FFFCF5]/92 text-[#0B140E] text-xs font-semibold hover:bg-[#C9A35A] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(story)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-[#B8613B]/78 backdrop-blur-sm border border-[#ffb8a0]/35 text-[#FFFCF5] text-xs font-medium hover:bg-[#B8613B] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <AdminPagination
        totalItems={pagination.totalItems}
        currentPage={pagination.page}
        pageSize={pagination.pageSize}
        itemLabel="stories"
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
