import { ArrowUpRight, Camera, Check, Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { updateItemCoverMedia } from '../../lib/cmsService';
import { IMAGE_KEY_OPTIONS } from '../../lib/media';
import { isSupabaseConfigured, uploadSafariMediaFile } from '../../lib/supabase';
import { Destination, ImageKey, Story, Tour } from '../../lib/types';
import { VisualPlate } from '../VisualPlate';
import { AdminFilterBar } from './AdminFilterBar';
import { AdminPagination, ClearFiltersButton, usePagination } from './AdminPagination';

type TargetKind = 'tours' | 'destinations' | 'stories';

interface CoverPhotosManagerProps {
  tours: Tour[];
  destinations: Destination[];
  stories: Story[];
  staffUid: string;
  showcaseMode?: boolean;
  onShowcaseCoverUpdate?: (
    collection: TargetKind,
    id: string,
    imageKey: ImageKey,
    coverImageUrl?: string
  ) => void;
  onChanged: () => Promise<void>;
  onStatus: (msg: string) => void;
}

interface CoverTarget {
  collection: TargetKind;
  id: string;
  title: string;
  subtitle: string;
  imageKey: ImageKey;
  coverImageUrl?: string;
}

export function CoverPhotosManager({
  tours,
  destinations,
  stories,
  staffUid,
  showcaseMode = false,
  onShowcaseCoverUpdate,
  onChanged,
  onStatus,
}: CoverPhotosManagerProps) {
  const [filterKind, setFilterKind] = useState<'all' | TargetKind>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'custom' | 'house'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<CoverTarget | null>(null);
  const [imageKey, setImageKey] = useState<ImageKey>('mara-lion');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const items = useMemo<CoverTarget[]>(() => {
    const all: CoverTarget[] = [
      ...tours.map((t) => ({
        collection: 'tours' as const,
        id: t.id,
        title: t.name,
        subtitle: `Journey · ${t.category}`,
        imageKey: t.imageKey,
        coverImageUrl: t.coverImageUrl,
      })),
      ...destinations.map((d) => ({
        collection: 'destinations' as const,
        id: d.id,
        title: d.name,
        subtitle: `Place · ${d.country}`,
        imageKey: d.imageKey,
        coverImageUrl: d.coverImageUrl,
      })),
      ...stories.map((s) => ({
        collection: 'stories' as const,
        id: s.id,
        title: s.title,
        subtitle: `Story · ${s.location || 'Field Journal'}`,
        imageKey: s.imageKey,
        coverImageUrl: s.coverImageUrl,
      })),
    ];

    const q = searchQuery.trim().toLowerCase();
    return all.filter((item) => {
      if (filterKind !== 'all' && item.collection !== filterKind) return false;
      if (sourceFilter === 'custom' && !item.coverImageUrl) return false;
      if (sourceFilter === 'house' && item.coverImageUrl) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
      );
    });
  }, [tours, destinations, stories, filterKind, sourceFilter, searchQuery]);

  const pagination = usePagination(items, 9);
  const hasActiveFilters =
    searchQuery.trim().length > 0 || filterKind !== 'all' || sourceFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setFilterKind('all');
    setSourceFilter('all');
    pagination.setPage(1);
  };

  const openEditor = (target: CoverTarget) => {
    setSelected(target);
    setImageKey(target.imageKey);
    setCoverImageUrl(target.coverImageUrl ?? '');
    setError('');
  };

  const handleUploadPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const publicUrl = await uploadSafariMediaFile(file, 'image', 'covers');
      setCoverImageUrl(publicUrl);
      onStatus('Cover photo uploaded to Supabase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (uploading) {
      setError('Please wait for the photo upload to finish before saving.');
      return;
    }
    setError('');
    const cleanUrl = coverImageUrl.trim();
    if (cleanUrl && !/^https:\/\/[^\s]+$/i.test(cleanUrl)) {
      setError('Photo web link must start with https:// and have no spaces.');
      return;
    }

    if (showcaseMode && onShowcaseCoverUpdate) {
      onShowcaseCoverUpdate(
        selected.collection,
        selected.id,
        imageKey,
        cleanUrl || undefined
      );
      onStatus(`Preview: Updated cover photo for "${selected.title}".`);
      setSelected(null);
      return;
    }

    setSaving(true);
    try {
      await updateItemCoverMedia(
        selected.collection,
        selected.id,
        imageKey,
        cleanUrl || undefined,
        staffUid
      );
      await onChanged();
      onStatus(`Updated cover photo for "${selected.title}".`);
      setSelected(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update cover photo.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl text-[#122117]">
          Cover Photos Across the Site
        </h2>
        <p className="text-sm text-[#1B2E1F]/75">
          Tap any safari, yacht charter, destination, or story below to refresh
          its main photograph—pricing and trip text stay safely untouched.
        </p>
      </div>

      {error ? (
        <p className="text-sm text-[#8a3a1d] bg-[#B8613B]/10 border border-[#B8613B]/30 rounded-xl px-4 py-3">
          {error}
        </p>
      ) : null}

      {selected ? (
        <form
          onSubmit={handleSave}
          className="bg-[#FFFCF5] border border-[#1B2E1F]/18 rounded-2xl p-3.5 sm:p-6 space-y-3 sm:space-y-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-2 pb-2 sm:pb-3 border-b border-[#1B2E1F]/10">
            <div className="min-w-0">
              <p className="font-mono text-[10px] sm:text-[11px] text-[#B8613B] truncate">
                {selected.subtitle}
              </p>
              <h3 className="font-display text-lg sm:text-2xl text-[#122117] leading-tight truncate">
                {selected.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close photo editor"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl border border-[#1B2E1F]/20 inline-flex items-center justify-center hover:bg-[#F4EFE5] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-start">
            <div className="lg:col-span-5 grid grid-cols-12 lg:block gap-2.5 items-center">
              <div className="col-span-4 lg:mb-2">
                <p className="hidden lg:block text-xs font-medium text-[#122117] mb-1.5">
                  Live Cover Preview
                </p>
                <div className="aspect-[16/10] rounded-lg sm:rounded-xl overflow-hidden bg-[#122117] border border-[#1B2E1F]/15">
                  <VisualPlate
                    imageKey={imageKey}
                    imageUrl={coverImageUrl}
                    title={selected.title}
                    className="w-full h-full"
                  />
                </div>
              </div>
              <div className="col-span-8 space-y-1 text-[11px] sm:text-sm">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <label htmlFor="cover-photo-url-input" className="font-medium text-[#122117] block">
                    Photo Link (optional https://)
                  </label>
                  {isSupabaseConfigured ? (
                    <label
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-[10px] sm:text-[11px] font-semibold hover:bg-[#122117] transition-colors ${
                        uploading ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
                      }`}
                    >
                      {uploading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3" />
                      )}
                      <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploading}
                        onChange={(e) => void handleUploadPhoto(e)}
                        className="sr-only"
                      />
                    </label>
                  ) : null}
                </div>
                <input
                  id="cover-photo-url-input"
                  type="url"
                  maxLength={500}
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="https://... (empty = house photo)"
                  className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg sm:rounded-xl bg-[#F4EFE5]/55 border border-[#1B2E1F]/20 text-xs font-mono"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-1.5">
              <p className="text-[11px] sm:text-xs font-medium text-[#122117]">
                Or Pick a House Expedition Photograph
              </p>
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2 max-h-[144px] sm:max-h-[260px] overflow-y-auto p-0.5 sm:p-1">
                {IMAGE_KEY_OPTIONS.map((opt) => {
                  const active = imageKey === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setImageKey(opt.value)}
                      className={`group relative aspect-[4/3] rounded-lg sm:rounded-xl overflow-hidden text-left border-2 transition-all cursor-pointer ${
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
                      <div className="hidden sm:block absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5">
                        <p className="text-[9px] text-[#FFFCF5] leading-tight line-clamp-1">
                          {opt.label.replace(' (Photo)', '')}
                        </p>
                      </div>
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
          </div>

          <div className="flex flex-row gap-2 sm:gap-3 pt-2 border-t border-[#1B2E1F]/10">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex-1 sm:flex-none min-h-[40px] sm:min-h-[44px] px-5 sm:px-6 rounded-lg sm:rounded-xl bg-[#1B2E1F] text-[#FFFCF5] text-xs sm:text-sm font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Updating Photo...' : 'Save New Photo'}
            </button>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="min-h-[40px] sm:min-h-[44px] px-4 sm:px-5 rounded-lg sm:rounded-xl border border-[#1B2E1F]/20 text-xs sm:text-sm cursor-pointer"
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
        searchPlaceholder="Find a safari, place, or story..."
        searchAriaLabel="Search cover targets"
        selectFilter={{
          ariaLabel: 'Filter by photo source',
          value: sourceFilter,
          onChange: (value) => {
            setSourceFilter(value as 'all' | 'custom' | 'house');
            pagination.setPage(1);
          },
          options: [
            { value: 'all', label: 'All sources' },
            { value: 'custom', label: 'Custom URL' },
            { value: 'house', label: 'House photo' },
          ],
        }}
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'tours', label: 'Journeys' },
          { id: 'destinations', label: 'Places' },
          { id: 'stories', label: 'Stories' },
        ]}
        activeTab={filterKind}
        onTabChange={(id) => {
          setFilterKind(id as 'all' | TargetKind);
          pagination.setPage(1);
        }}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
        countText={`${items.length} of ${tours.length + destinations.length + stories.length}`}
      />

      {pagination.pageItems.length === 0 ? (
        <div className="bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-xl p-8 text-center space-y-3">
          <p className="text-sm text-[#1B2E1F]/65">
            No pages match your current filter.
          </p>
          {hasActiveFilters ? <ClearFiltersButton onClick={resetFilters} /> : null}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pagination.pageItems.map((item) => (
            <button
              key={`${item.collection}-${item.id}`}
              type="button"
              onClick={() => openEditor(item)}
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] w-full text-left bg-[#0B140E] border border-[#1B2E1F]/20 shadow-[0_14px_28px_rgba(11,20,14,0.18)] cursor-pointer focus-visible:outline-[#C9A35A]"
            >
              <VisualPlate
                imageKey={item.imageKey}
                imageUrl={item.coverImageUrl}
                title={item.title}
                className="absolute inset-0 w-full h-full"
                imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#0B140E]/55 via-[#0B140E]/20 to-[#0B140E]/92 group-hover:from-[#0B140E]/45 transition-colors"
              />
              <div className="relative z-10 h-full p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/55 backdrop-blur-sm font-mono text-[10px] text-[#DFB567] truncate">
                    {item.coverImageUrl ? (
                      <Camera className="w-3 h-3 shrink-0" />
                    ) : (
                      <ImageIcon className="w-3 h-3 shrink-0" />
                    )}
                    {item.coverImageUrl ? 'Custom URL' : 'House photo'}
                  </span>
                  <span className="w-8 h-8 rounded-lg bg-black/45 backdrop-blur-sm border border-white/18 text-[#FFFCF5] inline-flex items-center justify-center group-hover:bg-[#C9A35A] group-hover:text-[#0B140E] group-hover:border-[#C9A35A] transition-colors shrink-0">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="space-y-0.5">
                  <p className="font-mono text-[10px] text-[#DFB567]/95 truncate">
                    {item.subtitle}
                  </p>
                  <p className="font-display text-xl text-[#FFFCF5] leading-snug line-clamp-2 drop-shadow-sm">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[#F4EFE5]/78 pt-0.5">
                    Tap to swap cover photo
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <AdminPagination
        totalItems={pagination.totalItems}
        currentPage={pagination.page}
        pageSize={pagination.pageSize}
        pageSizeOptions={[9, 18, 36]}
        itemLabel="covers"
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
