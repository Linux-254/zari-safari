import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { removeDestination, saveDestination, slugify } from '../../lib/cmsService';
import { IMAGE_KEY_OPTIONS } from '../../lib/media';
import { Destination, DestinationRegion, ImageKey } from '../../lib/types';

interface DestinationsManagerProps {
  destinations: Destination[];
  adminUid: string;
  showcaseMode?: boolean;
  onShowcaseChange?: (next: Destination[]) => void;
  onChanged: () => Promise<void>;
  onStatus: (msg: string) => void;
}

const EMPTY_DEST: Omit<Destination, 'id' | 'createdAt' | 'updatedAt'> = {
  slug: '',
  name: '',
  country: 'Kenya',
  region: 'Kenya Savanna',
  coordinates: '',
  terrain: '',
  bestTiming: '',
  summary: '',
  fieldNote: '',
  imageKey: 'topo-savanna',
  coverImageUrl: '',
  featuredInRail: false,
  published: true,
  sortOrder: 20,
};

export function DestinationsManager({
  destinations,
  adminUid,
  showcaseMode = false,
  onShowcaseChange,
  onChanged,
  onStatus,
}: DestinationsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_DEST);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const startCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_DEST, sortOrder: destinations.length + 1 });
    setError('');
    setFormOpen(true);
  };

  const startEdit = (dest: Destination) => {
    setEditingId(dest.id);
    setForm({
      slug: dest.slug,
      name: dest.name,
      country: dest.country,
      region: dest.region,
      coordinates: dest.coordinates ?? '',
      terrain: dest.terrain ?? '',
      bestTiming: dest.bestTiming ?? '',
      summary: dest.summary,
      fieldNote: dest.fieldNote ?? '',
      imageKey: dest.imageKey,
      coverImageUrl: dest.coverImageUrl ?? '',
      featuredInRail: dest.featuredInRail,
      published: dest.published,
      sortOrder: dest.sortOrder,
    });
    setError('');
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2 || form.summary.trim().length < 10) {
      setError('Name and a summary (10+ characters) are required.');
      return;
    }

    if (showcaseMode && onShowcaseChange) {
      const slug = slugify(form.slug || form.name) || `place-${Date.now()}`;
      const id = editingId || slug;
      const nextDest: Destination = {
        ...form,
        id,
        slug,
        coverImageUrl: form.coverImageUrl?.trim() || undefined,
      };
      const exists = destinations.some((d) => d.id === id);
      const nextList = exists
        ? destinations.map((d) => (d.id === id ? nextDest : d))
        : [...destinations, nextDest];
      onShowcaseChange(
        nextList.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      );
      setFormOpen(false);
      onStatus(
        editingId
          ? 'Preview: Destination updated locally.'
          : 'Preview: Destination added locally.'
      );
      return;
    }

    setSaving(true);
    try {
      await saveDestination(form, editingId || undefined, adminUid);
      await onChanged();
      setFormOpen(false);
      onStatus(editingId ? 'Destination updated.' : 'Destination added.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save destination.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (dest: Destination) => {
    setError('');
    try {
      if (showcaseMode && onShowcaseChange) {
        onShowcaseChange(destinations.filter((d) => d.id !== dest.id));
        onStatus(`Removed "${dest.name}" from showcase preview.`);
        return;
      }

      await removeDestination(dest.id);
      await onChanged();
      onStatus(`Deleted "${dest.name}".`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete destination.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#122117]">Places Atlas</h2>
          <p className="text-sm text-[#1B2E1F]/75">
            Manage mapped destinations, coordinates, rail highlights, and field
            notes.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add place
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
              {editingId ? 'Edit place' : 'New place'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close destination editor"
              className="w-10 h-10 inline-flex items-center justify-center border border-[#1B2E1F]/20 hover:bg-[#F4EFE5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1 text-sm">
              <span className="font-medium">Name</span>
              <input
                type="text"
                required
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Country</span>
              <input
                type="text"
                required
                maxLength={60}
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Region</span>
              <select
                value={form.region}
                onChange={(e) =>
                  setForm({
                    ...form,
                    region: e.target.value as DestinationRegion,
                  })
                }
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              >
                <option value="Kenya Savanna">Kenya Savanna</option>
                <option value="Tanzania">Tanzania</option>
                <option value="High Peaks">High Peaks</option>
                <option value="Coast & Islands">Coast &amp; Islands</option>
              </select>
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
            <label className="space-y-1 text-sm">
              <span className="font-medium">Coordinates</span>
              <input
                type="text"
                maxLength={60}
                value={form.coordinates ?? ''}
                onChange={(e) =>
                  setForm({ ...form, coordinates: e.target.value })
                }
                placeholder="1.4061° S · 35.0085° E"
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono text-xs"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Best timing</span>
              <input
                type="text"
                maxLength={120}
                value={form.bestTiming ?? ''}
                onChange={(e) =>
                  setForm({ ...form, bestTiming: e.target.value })
                }
                placeholder="Jun to Oct"
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Terrain note</span>
              <input
                type="text"
                maxLength={100}
                value={form.terrain ?? ''}
                onChange={(e) => setForm({ ...form, terrain: e.target.value })}
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Sort order</span>
              <input
                type="number"
                min={0}
                max={999}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
                }
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono"
              />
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
                placeholder="https://images.example.com/destination-cover.jpg"
                className="w-full min-h-[44px] px-3 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono text-xs"
              />
            </label>
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Summary</span>
            <textarea
              required
              rows={2}
              maxLength={400}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="w-full px-3 py-2 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Field note quote (optional)</span>
            <textarea
              rows={2}
              maxLength={1500}
              value={form.fieldNote ?? ''}
              onChange={(e) => setForm({ ...form, fieldNote: e.target.value })}
              className="w-full px-3 py-2 bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
            />
          </label>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featuredInRail}
                onChange={(e) =>
                  setForm({ ...form, featuredInRail: e.target.checked })
                }
                className="w-4 h-4 accent-[#1B2E1F]"
              />
              <span>Show in homepage route rail</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) =>
                  setForm({ ...form, published: e.target.checked })
                }
                className="w-4 h-4 accent-[#1B2E1F]"
              />
              <span>Published publicly</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-6 py-2 bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save place'}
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

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {destinations.length === 0 ? (
          <p className="bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-2xl p-6 text-center text-sm text-[#1B2E1F]/65">
            No places stored in Firestore yet.
          </p>
        ) : (
          destinations.map((dest) => (
            <article
              key={dest.id}
              className="bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-2xl p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="font-mono text-[10px] text-[#B8613B]">
                  {dest.country} · {dest.region}
                </p>
                <h3 className="font-display text-lg text-[#122117] truncate">
                  {dest.name}
                </h3>
                <p className="text-xs text-[#1B2E1F]/65">
                  {dest.published ? 'Published' : 'Draft'}
                  {dest.featuredInRail ? ' · Route rail' : ''}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(dest)}
                  aria-label={`Edit ${dest.name}`}
                  className="w-10 h-10 rounded-xl border border-[#1B2E1F]/20 inline-flex items-center justify-center hover:bg-[#F4EFE5] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(dest)}
                  aria-label={`Delete ${dest.name}`}
                  className="w-10 h-10 rounded-xl border border-[#B8613B]/35 text-[#8a3a1d] inline-flex items-center justify-center hover:bg-[#B8613B]/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-2xl">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#1B2E1F]/12 font-mono text-xs text-[#1B2E1F]/70 bg-[#F4EFE5]/45">
              <th className="py-3 px-4 font-medium">Place</th>
              <th className="py-3 px-4 font-medium">Region</th>
              <th className="py-3 px-4 font-medium">Coordinates</th>
              <th className="py-3 px-4 font-medium">Placement</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1B2E1F]/10">
            {destinations.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 px-4 text-center text-[#1B2E1F]/65">
                  No places stored in Firestore yet.
                </td>
              </tr>
            ) : (
              destinations.map((dest) => (
                <tr key={dest.id} className="hover:bg-[#F4EFE5]/50">
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#122117]">{dest.name}</p>
                    <p className="font-mono text-xs text-[#1B2E1F]/65">
                      {dest.country}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-[#1B2E1F]/80">{dest.region}</td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#1B2E1F]/75">
                    {dest.coordinates || '—'}
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {dest.published ? 'Published' : 'Draft'}
                    {dest.featuredInRail ? ' · Route rail' : ''}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => startEdit(dest)}
                      aria-label={`Edit ${dest.name}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#1B2E1F]/20 hover:bg-[#F4EFE5] mr-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(dest)}
                      aria-label={`Delete ${dest.name}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#B8613B]/35 text-[#8a3a1d] hover:bg-[#B8613B]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
