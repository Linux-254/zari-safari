import { Camera, Check, Image as ImageIcon, Search, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { updateItemCoverMedia } from '../../lib/cmsService';
import { IMAGE_KEY_OPTIONS } from '../../lib/media';
import { Destination, ImageKey, Story, Tour } from '../../lib/types';
import { VisualPlate } from '../VisualPlate';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<CoverTarget | null>(null);
  const [imageKey, setImageKey] = useState<ImageKey>('mara-lion');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [saving, setSaving] = useState(false);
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
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
      );
    });
  }, [tours, destinations, stories, filterKind, searchQuery]);

  const openEditor = (target: CoverTarget) => {
    setSelected(target);
    setImageKey(target.imageKey);
    setCoverImageUrl(target.coverImageUrl ?? '');
    setError('');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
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
          className="bg-[#FFFCF5] border border-[#1B2E1F]/18 rounded-2xl p-5 sm:p-6 space-y-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#1B2E1F]/10">
            <div>
              <p className="font-mono text-[11px] text-[#B8613B]">
                {selected.subtitle}
              </p>
              <h3 className="font-display text-xl sm:text-2xl text-[#122117]">
                {selected.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close photo editor"
              className="w-10 h-10 rounded-xl border border-[#1B2E1F]/20 inline-flex items-center justify-center hover:bg-[#F4EFE5] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-2">
              <p className="text-xs font-medium text-[#122117]">
                Live Cover Preview
              </p>
              <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#122117] border border-[#1B2E1F]/15">
                <VisualPlate
                  imageKey={imageKey}
                  imageUrl={coverImageUrl}
                  title={selected.title}
                  className="w-full h-full"
                />
              </div>
              <label className="block space-y-1 pt-2 text-xs sm:text-sm">
                <span className="font-medium text-[#122117]">
                  Paste a Photo Link (optional https:// link)
                </span>
                <input
                  type="url"
                  maxLength={500}
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="https://... (leave empty to use chosen house photo)"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4EFE5]/55 border border-[#1B2E1F]/20 text-xs font-mono"
                />
              </label>
            </div>

            <div className="lg:col-span-7 space-y-2">
              <p className="text-xs font-medium text-[#122117]">
                Or Pick a House Expedition Photograph
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[260px] overflow-y-auto p-1">
                {IMAGE_KEY_OPTIONS.map((opt) => {
                  const active = imageKey === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setImageKey(opt.value)}
                      className={`group relative aspect-[4/3] rounded-xl overflow-hidden text-left border-2 transition-all cursor-pointer ${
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
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5">
                        <p className="text-[9px] text-[#FFFCF5] leading-tight line-clamp-1">
                          {opt.label.replace(' (Photo)', '')}
                        </p>
                      </div>
                      {active ? (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#B8613B] text-[#FFFCF5] inline-flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-[#1B2E1F]/10">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-6 rounded-xl bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Updating Photo...' : 'Save New Photo'}
            </button>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="min-h-[44px] px-5 rounded-xl border border-[#1B2E1F]/20 text-sm cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-2xl p-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 text-[#1B2E1F]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find a safari, place, or story..."
            className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-[#F4EFE5]/55 border border-[#1B2E1F]/15 text-sm"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All Pages' },
            { id: 'tours', label: 'Journeys' },
            { id: 'destinations', label: 'Places' },
            { id: 'stories', label: 'Stories' },
          ].map((tab) => {
            const active = filterKind === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterKind(tab.id as 'all' | TargetKind)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1B2E1F] text-[#FFFCF5]'
                    : 'bg-[#F4EFE5]/70 text-[#122117] hover:bg-[#EAE3D5]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {items.map((item) => (
          <button
            key={`${item.collection}-${item.id}`}
            type="button"
            onClick={() => openEditor(item)}
            className="group bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-2xl p-3.5 flex items-center gap-3.5 text-left hover:border-[#B8613B] transition-colors cursor-pointer"
          >
            <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#122117] shrink-0">
              <VisualPlate
                imageKey={item.imageKey}
                imageUrl={item.coverImageUrl}
                title={item.title}
                className="w-full h-full"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="font-mono text-[10px] text-[#B8613B] truncate flex items-center gap-1">
                {item.coverImageUrl ? (
                  <Camera className="w-3 h-3 shrink-0" />
                ) : (
                  <ImageIcon className="w-3 h-3 shrink-0" />
                )}
                {item.subtitle}
              </p>
              <p className="font-display text-base text-[#122117] truncate">
                {item.title}
              </p>
              <p className="text-[11px] text-[#1B2E1F]/65">
                Tap to swap photo
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
