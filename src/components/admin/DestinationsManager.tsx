import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { removeDestination, saveDestination, slugify } from '../../lib/cmsService';
import { IMAGE_KEY_OPTIONS } from '../../lib/media';
import { Destination, DestinationRegion, ImageKey } from '../../lib/types';
import { VisualPlate } from '../VisualPlate';
import { AdminPagination, ClearFiltersButton, usePagination } from './AdminPagination';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | DestinationRegion>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'rail'>('all');

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return destinations.filter((d) => {
      if (regionFilter !== 'All' && d.region !== regionFilter) return false;
      if (statusFilter === 'published' && !d.published) return false;
      if (statusFilter === 'draft' && d.published) return false;
      if (statusFilter === 'rail' && !d.featuredInRail) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        (d.coordinates ?? '').toLowerCase().includes(q)
      );
    });
  }, [destinations, searchQuery, regionFilter, statusFilter]);

  const pagination = usePagination(filteredDestinations, 6);
  const hasActiveFilters =
    searchQuery.trim().length > 0 || regionFilter !== 'All' || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setRegionFilter('All');
    setStatusFilter('all');
    pagination.setPage(1);
  };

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
          className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
          className="bg-[#FFFCF5] border border-[#1B2E1F]/18 rounded-xl p-6 space-y-4 shadow-sm"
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
              className="min-h-[42px] px-5 py-2 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save place'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-[#1B2E1F]/22 text-sm hover:bg-[#F4EFE5] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {/* Search & filters */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 bg-[#FFFCF5] border border-[#1B2E1F]/14 rounded-xl p-3">
        <div className="relative flex-1 lg:max-w-sm">
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-[#1B2E1F]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              pagination.setPage(1);
            }}
            placeholder="Search place, country, region..."
            aria-label="Search destinations"
            className="w-full min-h-[38px] pl-9 pr-3 rounded-lg bg-[#F4EFE5]/60 border border-[#1B2E1F]/18 text-sm focus:outline-none focus:border-[#1B2E1F]"
          />
        </div>
        <select
          aria-label="Filter by region"
          value={regionFilter}
          onChange={(e) => {
            setRegionFilter(e.target.value as 'All' | DestinationRegion);
            pagination.setPage(1);
          }}
          className="min-h-[38px] px-3 rounded-lg bg-[#F4EFE5]/60 border border-[#1B2E1F]/18 text-xs sm:text-sm"
        >
          <option value="All">All regions</option>
          <option value="Kenya Savanna">Kenya Savanna</option>
          <option value="Tanzania">Tanzania</option>
          <option value="High Peaks">High Peaks</option>
          <option value="Coast & Islands">Coast &amp; Islands</option>
        </select>
        <div className="flex items-center gap-1 p-1 bg-[#F4EFE5]/75 rounded-lg overflow-x-auto route-rail-scroll">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'published', label: 'Published' },
              { id: 'draft', label: 'Draft' },
              { id: 'rail', label: 'Route Rail' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setStatusFilter(opt.id);
                pagination.setPage(1);
              }}
              className={`min-h-[30px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === opt.id
                  ? 'bg-[#1B2E1F] text-[#FFFCF5]'
                  : 'text-[#1B2E1F]/72 hover:text-[#122117]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {hasActiveFilters ? <ClearFiltersButton onClick={resetFilters} /> : null}
        <span className="font-mono text-[11px] text-[#1B2E1F]/65 tabular-nums lg:ml-auto whitespace-nowrap">
          {filteredDestinations.length} of {destinations.length}
        </span>
      </div>

      {/* Destinations Background-Image Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {pagination.pageItems.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3 bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-[#1B2E1F]/65">
              {destinations.length === 0
                ? 'No places added yet.'
                : 'No places match your search or filter.'}
            </p>
            {hasActiveFilters ? <ClearFiltersButton onClick={resetFilters} /> : null}
          </div>
        ) : (
          pagination.pageItems.map((dest) => (
            <article
              key={dest.id}
              className="group relative rounded-2xl overflow-hidden min-h-[248px] flex flex-col justify-between bg-[#0B140E] border border-[#1B2E1F]/20 shadow-[0_14px_30px_rgba(11,20,14,0.18)]"
            >
              <VisualPlate
                imageKey={dest.imageKey}
                imageUrl={dest.coverImageUrl}
                title={dest.name}
                className="absolute inset-0 w-full h-full"
                imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#0B140E]/68 via-[#0B140E]/34 to-[#0B140E]/92"
              />

              <div className="relative z-10 p-4 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-black/55 backdrop-blur-sm text-[#DFB567] truncate">
                  {dest.region}
                </span>
                <span
                  className={`font-mono text-[10px] px-2 py-0.5 rounded shrink-0 ${
                    dest.published
                      ? 'bg-[#C9A35A] text-[#0B140E] font-semibold'
                      : 'bg-black/60 text-[#F4EFE5]/85 backdrop-blur-sm'
                  }`}
                >
                  {dest.published ? 'Live' : 'Draft'}
                  {dest.featuredInRail ? ' · Rail' : ''}
                </span>
              </div>

              <div className="relative z-10 p-4 pt-10 space-y-3">
                <div className="space-y-0.5">
                  <p className="font-mono text-[10px] text-[#F4EFE5]/78 truncate">
                    {dest.country}
                    {dest.coordinates ? ` · ${dest.coordinates}` : ''}
                  </p>
                  <h3 className="font-display text-xl text-[#FFFCF5] leading-snug drop-shadow-sm truncate">
                    {dest.name}
                  </h3>
                  {dest.bestTiming ? (
                    <p className="text-[11px] text-[#F4EFE5]/80 truncate">
                      Best timing: {dest.bestTiming}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-3 border-t border-white/16">
                  <button
                    type="button"
                    onClick={() => startEdit(dest)}
                    aria-label={`Edit ${dest.name}`}
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-[#FFFCF5]/92 text-[#0B140E] text-xs font-semibold hover:bg-[#C9A35A] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(dest)}
                    aria-label={`Delete ${dest.name}`}
                    className="w-[34px] h-[34px] rounded-lg bg-[#B8613B]/78 backdrop-blur-sm border border-[#ffb8a0]/35 text-[#FFFCF5] inline-flex items-center justify-center hover:bg-[#B8613B] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
        itemLabel="places"
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
