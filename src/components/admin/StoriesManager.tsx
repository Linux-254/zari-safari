import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { removeStory, saveStory, slugify } from '../../lib/cmsService';
import { IMAGE_KEY_OPTIONS } from '../../lib/media';
import { ImageKey, Story } from '../../lib/types';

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
  const [error, setError] = useState('');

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
      published: story.published,
      sortOrder: story.sortOrder,
    });
    setError('');
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.title.trim().length < 3 || form.body.trim().length < 20) {
      setError('Title (3+ chars) and story text (20+ chars) are required.');
      return;
    }

    if (showcaseMode && onShowcaseChange) {
      const slug = slugify(form.slug || form.title) || `story-${Date.now()}`;
      const id = editingId || slug;
      const nextStory: Story = {
        ...form,
        id,
        slug,
        coverImageUrl: form.coverImageUrl?.trim() || undefined,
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
      await saveStory(form, editingId || undefined, adminUid);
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
          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] transition-colors cursor-pointer"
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
          className="bg-[#FFFCF5] border border-[#1B2E1F]/20 p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#1B2E1F]/12">
            <h3 className="font-display text-xl text-[#122117]">
              {editingId ? 'Edit story' : 'Write field story'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close story editor"
              className="w-10 h-10 inline-flex items-center justify-center border border-[#1B2E1F]/20 hover:bg-[#F4EFE5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1 text-sm">
              <span className="font-medium">Title</span>
              <input
                type="text"
                required
                maxLength={140}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Kicker</span>
              <input
                type="text"
                maxLength={60}
                value={form.kicker ?? ''}
                onChange={(e) => setForm({ ...form, kicker: e.target.value })}
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Location</span>
              <input
                type="text"
                maxLength={80}
                value={form.location ?? ''}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Visual plate</span>
              <select
                value={form.imageKey}
                onChange={(e) =>
                  setForm({ ...form, imageKey: e.target.value as ImageKey })
                }
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              >
                {IMAGE_KEY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="md:col-span-2 space-y-1 text-sm">
              <span className="font-medium">Custom cover photo URL (optional https://)</span>
              <input
                type="url"
                maxLength={500}
                value={form.coverImageUrl ?? ''}
                onChange={(e) =>
                  setForm({ ...form, coverImageUrl: e.target.value })
                }
                placeholder="https://images.example.com/field-dispatch.jpg"
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono text-xs"
              />
            </label>
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Excerpt</span>
            <textarea
              required
              rows={2}
              maxLength={400}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="w-full px-3 py-2 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">
              Body copy (separate paragraphs with blank lines)
            </span>
            <textarea
              required
              rows={7}
              maxLength={4000}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              className="w-full px-3 py-2 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="w-4 h-4 accent-[#1B2E1F]"
            />
            <span>Published publicly</span>
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-6 py-2 bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save story'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[44px] px-5 py-2 border border-[#1B2E1F]/25 text-sm cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stories.length === 0 ? (
          <p className="text-sm text-[#1B2E1F]/65 bg-[#FFFCF5] border border-[#1B2E1F]/15 p-6">
            No stories saved in Firestore yet.
          </p>
        ) : (
          stories.map((story) => (
            <article
              key={story.id}
              className="bg-[#FFFCF5] border border-[#1B2E1F]/15 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="font-mono text-xs text-[#B8613B]">
                  {story.published ? 'Published' : 'Draft'}
                  {story.location ? ` · ${story.location}` : ''}
                </p>
                <h3 className="font-display text-xl text-[#122117]">
                  {story.title}
                </h3>
                <p className="text-sm text-[#1B2E1F]/78">{story.excerpt}</p>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-[#1B2E1F]/10">
                <button
                  type="button"
                  onClick={() => startEdit(story)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 border border-[#1B2E1F]/20 text-xs font-medium hover:bg-[#F4EFE5] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(story)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 border border-[#B8613B]/35 text-[#8a3a1d] text-xs font-medium hover:bg-[#B8613B]/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
