import { Loader2, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { removeDestination, saveDestination, slugify } from '../../lib/cmsService';
import { IMAGE_KEY_OPTIONS } from '../../lib/media';
import { isSupabaseConfigured, uploadSafariMediaFile } from '../../lib/supabase';
import { Destination, DestinationRegion, ImageKey } from '../../lib/types';
import { VisualPlate } from '../VisualPlate';
import { AdminFilterBar } from './AdminFilterBar';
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
  const [uploadingCover, setUploadingCover] = useState(false);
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

  const handleUploadCover = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setUploadingCover(true);
    try {
      const publicUrl = await uploadSafariMediaFile(file, 'image', 'destinations');
      setForm((prev) => ({ ...prev, coverImageUrl: publicUrl }));
      onStatus('Destination cover photo uploaded to Supabase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (uploadingCover) {
      setError('Please wait for the photo upload to finish before saving.');
      return;
    }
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
          className="bg-[#FFFCF5] border border-[#1B2E1F]/18 rounded-xl p-3.5 sm:p-6 space-y-2.5 sm:space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-[#1B2E1F]/12">
            <h3 className="font-display text-lg sm:text-xl text-[#122117]">
              {editingId ? 'Edit place' : 'New place'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close destination editor"
              className="w-8 h-8 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-lg border border-[#1B2E1F]/20 hover:bg-[#F4EFE5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-4">
            <label className="space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Name</span>
              <input
                type="text"
                required
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              />
            </label>
            <label className="space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Country</span>
              <input
                type="text"
                required
                maxLength={60}
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              />
            </label>
            <label className="space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Region</span>
              <select
                value={form.region}
                onChange={(e) =>
                  setForm({
                    ...form,
                    region: e.target.value as DestinationRegion,
                  })
                }
                className="w-full min-h-[36px] sm:min-h-[44px] px-2 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              >
                <option value="Kenya Savanna">Kenya Savanna</option>
                <option value="Tanzania">Tanzania</option>
                <option value="High Peaks">High Peaks</option>
                <option value="Coast & Islands">Coast &amp; Islands</option>
              </select>
            </label>
            <label className="space-y-1 text-[11px] sm:text-sm">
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
            <label className="space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Coordinates</span>
              <input
                type="text"
                maxLength={60}
                value={form.coordinates ?? ''}
                onChange={(e) =>
                  setForm({ ...form, coordinates: e.target.value })
                }
                placeholder="1.4061° S · 35.0085° E"
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono text-xs"
              />
            </label>
            <label className="space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Best timing</span>
              <input
                type="text"
                maxLength={120}
                value={form.bestTiming ?? ''}
                onChange={(e) =>
                  setForm({ ...form, bestTiming: e.target.value })
                }
                placeholder="Jun to Oct"
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              />
            </label>
            <label className="space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Terrain note</span>
              <input
                type="text"
                maxLength={100}
                value={form.terrain ?? ''}
                onChange={(e) => setForm({ ...form, terrain: e.target.value })}
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              />
            </label>
            <label className="space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Sort order</span>
              <input
                type="number"
                min={0}
                max={999}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
                }
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono text-xs sm:text-sm"
              />
            </label>
            <div className="col-span-2 space-y-1 text-[11px] sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <label htmlFor="dest-cover-photo-url" className="font-medium block">
                  Custom cover photo URL (optional https://)
                </label>
                {isSupabaseConfigured ? (
                  <label
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-[10px] sm:text-[11px] font-semibold hover:bg-[#122117] transition-colors ${
                      uploadingCover ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
                    }`}
                  >
                    {uploadingCover ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Upload className="w-3 h-3" />
                    )}
                    <span>{uploadingCover ? 'Uploading...' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingCover}
                      onChange={(e) => void handleUploadCover(e)}
                      className="sr-only"
                    />
                  </label>
                ) : null}
              </div>
              <input
                id="dest-cover-photo-url"
                type="url"
                maxLength={500}
                value={form.coverImageUrl ?? ''}
                onChange={(e) =>
                  setForm({ ...form, coverImageUrl: e.target.value })
                }
                placeholder="https://images.example.com/destination-cover.jpg"
                className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
            <label className="block space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Summary</span>
              <textarea
                required
                rows={2}
                maxLength={400}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              />
            </label>

            <label className="block space-y-1 text-[11px] sm:text-sm">
              <span className="font-medium block">Field note quote (optional)</span>
              <textarea
                rows={2}
                maxLength={1500}
                value={form.fieldNote ?? ''}
                onChange={(e) => setForm({ ...form, fieldNote: e.target.value })}
                className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featuredInRail}
                onChange={(e) =>
                  setForm({ ...form, featuredInRail: e.target.checked })
                }
                className="w-4 h-4 accent-[#1B2E1F]"
              />
              <span>Show in homepage rail</span>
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

          <div className="flex flex-row gap-2 sm:gap-3 pt-1">
            <button
              type="submit"
              disabled={saving || uploadingCover}
              className="flex-1 sm:flex-none min-h-[40px] sm:min-h-[42px] px-5 py-2 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-xs sm:text-sm font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save place'}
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
        searchPlaceholder="Search place, country, region..."
        searchAriaLabel="Search destinations"
        selectFilter={{
          ariaLabel: 'Filter by region',
          value: regionFilter,
          onChange: (value) => {
            setRegionFilter(value as 'All' | DestinationRegion);
            pagination.setPage(1);
          },
          options: [
            { value: 'All', label: 'All regions' },
            { value: 'Kenya Savanna', label: 'Kenya Savanna' },
            { value: 'Tanzania', label: 'Tanzania' },
            { value: 'High Peaks', label: 'High Peaks' },
            { value: 'Coast & Islands', label: 'Coast & Islands' },
          ],
        }}
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'published', label: 'Published' },
          { id: 'draft', label: 'Draft' },
          { id: 'rail', label: 'Route Rail' },
        ]}
        activeTab={statusFilter}
        onTabChange={(id) => {
          setStatusFilter(id as 'all' | 'published' | 'draft' | 'rail');
          pagination.setPage(1);
        }}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
        countText={`${filteredDestinations.length} of ${destinations.length}`}
      />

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
