import {
  ArrowDown,
  ArrowUp,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { removeTour, saveTour, slugify } from '../../lib/cmsService';
import { IMAGE_KEY_OPTIONS } from '../../lib/media';
import {
  DEFAULT_TOUR_CATEGORIES,
  ImageKey,
  MoodKey,
  SUGGESTED_SERVICE_CATEGORIES,
  Tour,
} from '../../lib/types';
import { VisualPlate } from '../VisualPlate';
import { AdminPagination, ClearFiltersButton, usePagination } from './AdminPagination';

interface ToursManagerProps {
  tours: Tour[];
  customCategories?: string[];
  adminUid: string;
  showcaseMode?: boolean;
  onShowcaseChange?: (next: Tour[]) => void;
  onChanged: () => Promise<void>;
  onStatus: (msg: string) => void;
}

const EMPTY_TOUR: Omit<Tour, 'id' | 'createdAt' | 'updatedAt'> = {
  slug: '',
  name: '',
  category: 'Wildlife Safari',
  offeringTag: '',
  location: '',
  country: 'Kenya',
  duration: '4 days',
  groupSize: 'Max 8',
  rating: '4.9',
  reviewCount: undefined,
  difficulty: 'Easy',
  price: '',
  priceUnit: '',
  pricingNote: '',
  summary: '',
  narrative: '',
  bestSeason: '',
  imageKey: 'mara-lion',
  coverImageUrl: '',
  highlights: [],
  included: [],
  excluded: [],
  itinerary: [],
  moodKey: 'wildlife',
  featured: false,
  published: true,
  sortOrder: 10,
};

export function ToursManager({
  tours,
  customCategories = [],
  adminUid,
  showcaseMode = false,
  onShowcaseChange,
  onChanged,
  onStatus,
}: ToursManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_TOUR);
  const [highlightsText, setHighlightsText] = useState('');
  const [includedText, setIncludedText] = useState('');
  const [excludedText, setExcludedText] = useState('');
  const [itineraryText, setItineraryText] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'draft' | 'featured'>('all');

  const allCategoryOptions = useMemo(() => {
    const merged = [
      ...DEFAULT_TOUR_CATEGORIES,
      ...customCategories,
      ...SUGGESTED_SERVICE_CATEGORIES,
      ...tours.map((t) => t.category),
    ];
    return Array.from(new Set(merged.filter(Boolean)));
  }, [customCategories, tours]);

  const filterTabs = useMemo(() => {
    return ['All', ...Array.from(new Set(tours.map((t) => t.category).filter(Boolean)))];
  }, [tours]);

  const filteredTours = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tours.filter((t) => {
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (statusFilter === 'live' && !t.published) return false;
      if (statusFilter === 'draft' && t.published) return false;
      if (statusFilter === 'featured' && !t.featured) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.offeringTag ?? '').toLowerCase().includes(q)
      );
    });
  }, [tours, searchQuery, categoryFilter, statusFilter]);

  const pagination = usePagination(filteredTours, 6);
  const hasActiveFilters =
    searchQuery.trim().length > 0 || categoryFilter !== 'All' || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setStatusFilter('all');
    pagination.setPage(1);
  };

  const startCreate = (preset?: Partial<typeof EMPTY_TOUR>) => {
    setEditingId(null);
    setForm({
      ...EMPTY_TOUR,
      sortOrder: tours.length + 1,
      ...preset,
    });
    setHighlightsText('');
    setIncludedText('');
    setExcludedText('');
    setItineraryText('');
    setError('');
    setFormOpen(true);
  };

  const startEdit = (tour: Tour) => {
    setEditingId(tour.id);
    setForm({
      slug: tour.slug,
      name: tour.name,
      category: tour.category,
      offeringTag: tour.offeringTag ?? '',
      location: tour.location,
      country: tour.country,
      duration: tour.duration,
      groupSize: tour.groupSize,
      rating: tour.rating,
      reviewCount: tour.reviewCount,
      difficulty: tour.difficulty ?? '',
      price: tour.price ?? '',
      priceUnit: tour.priceUnit ?? '',
      pricingNote: tour.pricingNote ?? '',
      summary: tour.summary,
      narrative: tour.narrative,
      bestSeason: tour.bestSeason ?? '',
      imageKey: tour.imageKey,
      coverImageUrl: tour.coverImageUrl ?? '',
      highlights: tour.highlights ?? [],
      included: tour.included ?? [],
      excluded: tour.excluded ?? [],
      itinerary: tour.itinerary ?? [],
      moodKey: tour.moodKey,
      featured: tour.featured,
      published: tour.published,
      sortOrder: tour.sortOrder,
    });
    setHighlightsText((tour.highlights ?? []).join('\n'));
    setIncludedText((tour.included ?? []).join('\n'));
    setExcludedText((tour.excluded ?? []).join('\n'));
    setItineraryText((tour.itinerary ?? []).join('\n'));
    setError('');
    setFormOpen(true);
  };

  const handleDuplicate = (tour: Tour) => {
    setEditingId(null);
    const copyName = `${tour.name} (Copy)`;
    setForm({
      slug: slugify(`${tour.slug}-copy-${Date.now().toString().slice(-3)}`),
      name: copyName,
      category: tour.category,
      offeringTag: tour.offeringTag ?? '',
      location: tour.location,
      country: tour.country,
      duration: tour.duration,
      groupSize: tour.groupSize,
      rating: tour.rating,
      reviewCount: tour.reviewCount,
      difficulty: tour.difficulty ?? '',
      price: tour.price ?? '',
      priceUnit: tour.priceUnit ?? '',
      pricingNote: tour.pricingNote ?? '',
      summary: tour.summary,
      narrative: tour.narrative,
      bestSeason: tour.bestSeason ?? '',
      imageKey: tour.imageKey,
      coverImageUrl: tour.coverImageUrl ?? '',
      highlights: tour.highlights ?? [],
      included: tour.included ?? [],
      excluded: tour.excluded ?? [],
      itinerary: tour.itinerary ?? [],
      moodKey: tour.moodKey,
      featured: false,
      published: false,
      sortOrder: tours.length + 1,
    });
    setHighlightsText((tour.highlights ?? []).join('\n'));
    setIncludedText((tour.included ?? []).join('\n'));
    setExcludedText((tour.excluded ?? []).join('\n'));
    setItineraryText((tour.itinerary ?? []).join('\n'));
    setError('');
    setFormOpen(true);
    onStatus(`Duplicated "${tour.name}" as a draft. Update details and save.`);
  };

  const handleQuickToggle = async (
    tour: Tour,
    field: 'published' | 'featured'
  ) => {
    setBusyId(tour.id);
    setError('');
    try {
      const toggled = !tour[field];
      if (showcaseMode && onShowcaseChange) {
        onShowcaseChange(
          tours.map((item) =>
            item.id === tour.id ? { ...item, [field]: toggled } : item
          )
        );
        onStatus(
          `Preview: "${tour.name}" marked as ${
            field === 'published'
              ? toggled
                ? 'Published'
                : 'Draft'
              : toggled
                ? 'Featured'
                : 'Standard'
          }.`
        );
        return;
      }

      await saveTour(
        {
          ...tour,
          [field]: toggled,
        },
        tour.id,
        adminUid
      );
      await onChanged();
      onStatus(
        `"${tour.name}" marked as ${
          field === 'published'
            ? toggled
              ? 'Published'
              : 'Draft'
            : toggled
              ? 'Featured'
              : 'Standard'
        }.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update item.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReorder = async (tour: Tour, delta: -1 | 1) => {
    setBusyId(tour.id);
    setError('');
    try {
      const nextOrder = Math.max(0, Math.min(999, (tour.sortOrder ?? 0) + delta));
      if (showcaseMode && onShowcaseChange) {
        const next = tours
          .map((item) =>
            item.id === tour.id ? { ...item, sortOrder: nextOrder } : item
          )
          .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        onShowcaseChange(next);
        onStatus(`Preview: Updated sort order for "${tour.name}" to ${nextOrder}.`);
        return;
      }

      await saveTour({ ...tour, sortOrder: nextOrder }, tour.id, adminUid);
      await onChanged();
      onStatus(`Updated sort order for "${tour.name}" to ${nextOrder}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reorder item.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2 || form.summary.trim().length < 10) {
      setError('Name and a summary of at least 10 characters are required.');
      return;
    }
    if (form.category.trim().length < 2) {
      setError('Please enter or select a service category (2+ characters).');
      return;
    }
    if (form.narrative.trim().length < 10) {
      setError('Please include a field overview narrative (10+ characters).');
      return;
    }
    if (
      form.coverImageUrl?.trim() &&
      !/^https:\/\/[^\s]+$/i.test(form.coverImageUrl.trim())
    ) {
      setError('Custom image URL must begin with https:// (no spaces).');
      return;
    }

    const prepared = {
      ...form,
      category: form.category.trim(),
      highlights: highlightsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 8),
      included: includedText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 12),
      excluded: excludedText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 12),
      itinerary: itineraryText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 14),
    };

    if (showcaseMode && onShowcaseChange) {
      const slug = slugify(prepared.slug || prepared.name) || `preview-${Date.now()}`;
      const id = editingId || slug;
      const nextTour: Tour = {
        ...prepared,
        id,
        slug,
        coverImageUrl: prepared.coverImageUrl?.trim() || undefined,
      };
      const exists = tours.some((t) => t.id === id);
      const nextList = exists
        ? tours.map((t) => (t.id === id ? nextTour : t))
        : [...tours, nextTour];
      onShowcaseChange(
        nextList.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      );
      setFormOpen(false);
      onStatus(
        editingId
          ? 'Preview updated for this session.'
          : 'New offering added to session preview.'
      );
      return;
    }

    setSaving(true);
    try {
      await saveTour(prepared, editingId || undefined, adminUid);
      await onChanged();
      setFormOpen(false);
      onStatus(editingId ? 'Offering updated.' : 'New offering created.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save offering.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tour: Tour) => {
    setBusyId(tour.id);
    setError('');
    try {
      if (showcaseMode && onShowcaseChange) {
        onShowcaseChange(tours.filter((t) => t.id !== tour.id));
        setConfirmDeleteId(null);
        onStatus(`Removed "${tour.name}" from showcase preview.`);
        return;
      }

      await removeTour(tour.id);
      setConfirmDeleteId(null);
      await onChanged();
      onStatus(`Deleted "${tour.name}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete offering.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl text-[#122117]">
            Journeys &amp; Services
          </h2>
          <p className="text-sm text-[#1B2E1F]/75">
            Manage safaris, treks, coastal tours, and launch new services like
            yacht parties, private charters, or corporate events anytime.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              startCreate({
                category: 'Yacht Parties & Charters',
                offeringTag: 'Yacht Charter',
                location: 'Mombasa / Diani Coast, Kenya',
                country: 'Kenya',
                duration: 'Half day (4 hrs)',
                groupSize: 'Up to 25 guests',
                difficulty: 'Leisure',
                priceUnit: 'per boat',
                imageKey: 'mombasa-dhow',
                moodKey: 'coast',
              })
            }
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg border border-[#1B2E1F]/22 bg-[#FFFCF5] text-[#122117] text-xs font-semibold hover:border-[#1B2E1F]/45 hover:bg-[#EAE3D5]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#B8613B]" />
            New Yacht Party
          </button>
          <button
            type="button"
            onClick={() => startCreate()}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Journey
          </button>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="text-sm text-[#8a3a1d] bg-[#B8613B]/10 border border-[#B8613B]/30 px-4 py-3"
        >
          {error}
        </p>
      ) : null}

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="bg-[#FFFCF5] border border-[#1B2E1F]/20 rounded-xl p-5 sm:p-7 space-y-5 shadow-sm"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#1B2E1F]/12">
            <div>
              <h3 className="font-display text-xl sm:text-2xl text-[#122117]">
                {editingId ? 'Edit offering' : 'New journey or service'}
              </h3>
              <p className="text-xs text-[#1B2E1F]/65 mt-0.5">
                Any new category you enter automatically appears as a filter on
                the public Journeys page.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close editor"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#1B2E1F]/20 hover:bg-[#F4EFE5] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="space-y-1 text-sm md:col-span-2 lg:col-span-2">
              <span className="font-medium">Title</span>
              <input
                type="text"
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Private Sunset Yacht Party — Tudor Creek"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">URL slug</span>
              <input
                type="text"
                maxLength={100}
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono text-xs"
              />
            </label>

            <label className="space-y-1 text-sm md:col-span-2">
              <span className="font-medium">Category / Service line (pick or type any new one)</span>
              <input
                list="service-category-options"
                required
                maxLength={60}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="e.g. Yacht Parties & Charters, Private Events, Wildlife Safari"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
              <datalist id="service-category-options">
                {allCategoryOptions.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">Display label (optional)</span>
              <input
                type="text"
                maxLength={40}
                value={form.offeringTag ?? ''}
                onChange={(e) => setForm({ ...form, offeringTag: e.target.value })}
                placeholder="e.g. Private Charter"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">Location label</span>
              <input
                type="text"
                required
                maxLength={100}
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Maasai Mara, Kenya"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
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
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Mood match (Trip Finder)</span>
              <select
                value={form.moodKey}
                onChange={(e) =>
                  setForm({ ...form, moodKey: e.target.value as MoodKey })
                }
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              >
                <option value="wildlife">Wildlife in the golden grass</option>
                <option value="coast">Salt air and slow mornings</option>
                <option value="mountain">A mountain above the clouds</option>
                <option value="rhythm">A new rhythm close up</option>
              </select>
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">Duration</span>
              <input
                type="text"
                required
                maxLength={40}
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="4 days / 4 hours"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Capacity / Group size</span>
              <input
                type="text"
                required
                maxLength={40}
                value={form.groupSize}
                onChange={(e) => setForm({ ...form, groupSize: e.target.value })}
                placeholder="Max 8 / Up to 30"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Style / Difficulty</span>
              <input
                type="text"
                maxLength={40}
                value={form.difficulty ?? ''}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                placeholder="Easy / Leisure / Challenging"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">Starting price (blank = quote)</span>
              <input
                type="text"
                maxLength={40}
                value={form.price ?? ''}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="Ksh 45,000"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-price text-base"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Price unit (optional)</span>
              <input
                type="text"
                maxLength={40}
                value={form.priceUnit ?? ''}
                onChange={(e) => setForm({ ...form, priceUnit: e.target.value })}
                placeholder="per person / per boat / per event"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Rating</span>
              <input
                type="text"
                required
                maxLength={10}
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
                placeholder="4.9"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">Review count (optional)</span>
              <input
                type="number"
                min={0}
                max={100000}
                value={form.reviewCount ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    reviewCount:
                      e.target.value === '' ? undefined : Number(e.target.value),
                  })
                }
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono"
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
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Built-in fallback plate</span>
              <select
                value={form.imageKey}
                onChange={(e) =>
                  setForm({ ...form, imageKey: e.target.value as ImageKey })
                }
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              >
                {IMAGE_KEY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start bg-[#F4EFE5]/60 border border-[#1B2E1F]/12 rounded-xl p-4">
            <label className="space-y-1 text-sm md:col-span-8">
              <span className="font-medium">Custom HTTPS photo URL (optional)</span>
              <input
                type="url"
                maxLength={500}
                value={form.coverImageUrl ?? ''}
                onChange={(e) =>
                  setForm({ ...form, coverImageUrl: e.target.value })
                }
                placeholder="https://... (ideal for new yacht party or event photos)"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#FFFCF5] border border-[#1B2E1F]/25 font-mono text-xs"
              />
              <span className="block text-[11px] text-[#1B2E1F]/65">
                If left empty or if the URL fails to load, the built-in plate
                above renders automatically.
              </span>
            </label>
            <div className="md:col-span-4 aspect-[16/10] rounded-lg overflow-hidden border border-[#1B2E1F]/15">
              <VisualPlate
                imageKey={form.imageKey}
                imageUrl={form.coverImageUrl}
                title={form.name || 'Preview'}
                className="w-full h-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Best season / availability note</span>
              <input
                type="text"
                maxLength={120}
                value={form.bestSeason ?? ''}
                onChange={(e) => setForm({ ...form, bestSeason: e.target.value })}
                placeholder="e.g. Year-round · Sunset departures daily"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Pricing note (optional tiers)</span>
              <input
                type="text"
                maxLength={200}
                value={form.pricingNote ?? ''}
                onChange={(e) =>
                  setForm({ ...form, pricingNote: e.target.value })
                }
                placeholder="e.g. Includes crew, sound system & ice cooler"
                className="w-full min-h-[44px] px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
              />
            </label>
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Short card summary</span>
            <textarea
              required
              rows={2}
              maxLength={400}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Full overview narrative</span>
            <textarea
              required
              rows={4}
              maxLength={2500}
              value={form.narrative}
              onChange={(e) => setForm({ ...form, narrative: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Highlights (one per line, max 8)</span>
              <textarea
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Schedule / Itinerary (one per line, max 14)</span>
              <textarea
                rows={4}
                value={itineraryText}
                onChange={(e) => setItineraryText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Included (one per line, max 12)</span>
              <textarea
                rows={4}
                value={includedText}
                onChange={(e) => setIncludedText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Not included (one per line, max 12)</span>
              <textarea
                rows={4}
                value={excludedText}
                onChange={(e) => setExcludedText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="w-4 h-4 accent-[#1B2E1F]"
              />
              <span>Featured on homepage</span>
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
              className="min-h-[44px] px-6 py-2 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-sm font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create offering'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[44px] px-5 py-2 rounded-lg border border-[#1B2E1F]/25 text-sm cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {/* Search & filter bar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 bg-[#FFFCF5] border border-[#1B2E1F]/14 rounded-xl p-3">
        <div className="relative flex-1 lg:max-w-sm">
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-[#1B2E1F]/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              pagination.setPage(1);
            }}
            placeholder="Search journeys, yacht charters, locations..."
            aria-label="Search offerings"
            className="w-full min-h-[38px] pl-9 pr-3 rounded-lg bg-[#F4EFE5]/60 border border-[#1B2E1F]/18 text-sm focus:outline-none focus:border-[#1B2E1F]"
          />
        </div>
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            pagination.setPage(1);
          }}
          className="min-h-[38px] px-3 rounded-lg bg-[#F4EFE5]/60 border border-[#1B2E1F]/18 text-xs sm:text-sm"
        >
          {filterTabs.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'All categories' : cat}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-1 p-1 bg-[#F4EFE5]/75 rounded-lg overflow-x-auto route-rail-scroll">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'live', label: 'Live' },
              { id: 'draft', label: 'Draft' },
              { id: 'featured', label: 'Featured' },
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
          {filteredTours.length} of {tours.length}
        </span>
      </div>

      {/* Journeys & Services Background-Image Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {pagination.pageItems.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3 bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-[#1B2E1F]/65">
              {tours.length === 0
                ? 'No journeys or services added yet. Add your first offering above.'
                : 'No items match your search or filter.'}
            </p>
            {hasActiveFilters ? <ClearFiltersButton onClick={resetFilters} /> : null}
          </div>
        ) : (
          pagination.pageItems.map((tour) => {
            const isBusy = busyId === tour.id;
            const confirming = confirmDeleteId === tour.id;
            return (
              <article
                key={tour.id}
                className="group relative rounded-2xl overflow-hidden min-h-[296px] flex flex-col justify-between bg-[#0B140E] border border-[#1B2E1F]/20 shadow-[0_14px_30px_rgba(11,20,14,0.18)]"
              >
                <VisualPlate
                  imageKey={tour.imageKey}
                  imageUrl={tour.coverImageUrl}
                  title={tour.name}
                  className="absolute inset-0 w-full h-full"
                  imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-[#0B140E]/72 via-[#0B140E]/38 to-[#0B140E]/95"
                />

                <div className="relative z-10 p-4 flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <span className="inline-block font-mono text-[10px] px-2 py-0.5 rounded bg-black/55 backdrop-blur-sm text-[#DFB567] truncate max-w-[180px]">
                      {tour.offeringTag || tour.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/55 backdrop-blur-sm text-[#F4EFE5]/80 tabular-nums">
                      #{tour.sortOrder}
                    </span>
                    <span
                      className={`font-mono text-[10px] px-2 py-0.5 rounded ${
                        tour.published
                          ? 'bg-[#C9A35A] text-[#0B140E] font-semibold'
                          : 'bg-black/60 text-[#F4EFE5]/85 backdrop-blur-sm'
                      }`}
                    >
                      {tour.published ? 'Live' : 'Draft'}
                    </span>
                  </div>
                </div>

                <div className="relative z-10 p-4 pt-10 space-y-3">
                  <div className="space-y-1">
                    <p className="font-mono text-[10px] text-[#DFB567]/90 truncate">
                      {tour.location}
                    </p>
                    <h3 className="font-display text-xl text-[#FFFCF5] leading-snug line-clamp-2 drop-shadow-sm">
                      {tour.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-sans text-[11px] text-[#F4EFE5]/82 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#DFB567]" aria-hidden="true" />
                        {tour.duration}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3 text-[#DFB567]" aria-hidden="true" />
                        {tour.groupSize}
                      </span>
                    </div>
                    <p className="font-price text-base font-semibold text-[#FFFCF5] pt-0.5">
                      {tour.price
                        ? `${tour.price}${tour.priceUnit ? ` / ${tour.priceUnit}` : ''}`
                        : 'Custom quote'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/16">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleReorder(tour, -1)}
                        aria-label={`Move ${tour.name} earlier`}
                        className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-black/45 backdrop-blur-sm border border-white/18 text-[#FFFCF5] hover:bg-black/70 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleReorder(tour, 1)}
                        aria-label={`Move ${tour.name} later`}
                        className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-black/45 backdrop-blur-sm border border-white/18 text-[#FFFCF5] hover:bg-black/70 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleQuickToggle(tour, 'published')}
                        title={tour.published ? 'Click to unpublish' : 'Click to publish'}
                        aria-label={tour.published ? `Unpublish ${tour.name}` : `Publish ${tour.name}`}
                        className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-black/45 backdrop-blur-sm border border-white/18 text-[#FFFCF5] hover:bg-black/70 disabled:opacity-40 cursor-pointer"
                      >
                        {tour.published ? (
                          <Eye className="w-3.5 h-3.5 text-[#DFB567]" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-[#F4EFE5]/65" />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleQuickToggle(tour, 'featured')}
                        title={tour.featured ? 'Remove from homepage stack' : 'Feature on homepage stack'}
                        aria-label={tour.featured ? `Unfeature ${tour.name}` : `Feature ${tour.name}`}
                        className={`w-8 h-8 inline-flex items-center justify-center rounded-lg border cursor-pointer ${
                          tour.featured
                            ? 'bg-[#C9A35A] text-[#0B140E] border-[#C9A35A]'
                            : 'bg-black/45 backdrop-blur-sm text-[#FFFCF5]/75 border-white/18 hover:border-[#C9A35A]'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" fill={tour.featured ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {confirming ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDelete(tour)}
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
                        <>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(tour)}
                            aria-label={`Duplicate ${tour.name}`}
                            title="Duplicate as draft"
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-black/45 backdrop-blur-sm border border-white/18 text-[#FFFCF5] hover:bg-black/70 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(tour)}
                            aria-label={`Edit ${tour.name}`}
                            title="Edit"
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[#FFFCF5]/92 text-[#0B140E] hover:bg-[#C9A35A] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(tour.id)}
                            aria-label={`Delete ${tour.name}`}
                            title="Delete"
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[#B8613B]/78 backdrop-blur-sm border border-[#ffb8a0]/35 text-[#FFFCF5] hover:bg-[#B8613B] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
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
        itemLabel="journeys"
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
