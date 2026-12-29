import { ArrowUpRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ExperienceCard } from '../components/ExperienceCard';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import { DEFAULT_TOUR_CATEGORIES, Tour } from '../lib/types';
import { useDocumentMeta } from '../lib/useDocumentMeta';

type SortMode = 'recommended' | 'price-asc' | 'rating-desc' | 'duration-asc';

function parseNumericPrice(price?: string | null): number {
  if (!price) return Number.POSITIVE_INFINITY;
  const digits = price.replace(/[^0-9]/g, '');
  return digits ? Number(digits) : Number.POSITIVE_INFINITY;
}

function parseDays(duration: string): number {
  const m = duration.match(/\d+/);
  return m ? Number(m[0]) : 99;
}

export function JourneysPage() {
  const { tours, settings, currency, setCurrency, openPlanningDialog } = useSite();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('recommended');

  useDocumentMeta(
    "All Journeys & Experiences — Zane Malik's Safari Adventures",
    'Browse wildlife safaris, Kilimanjaro treks, family adventures, Zanzibar escapes, coastal day tours, and custom charters across Kenya, Tanzania, and South Africa.'
  );

  const categories = useMemo(() => {
    const present = tours.map((t) => t.category).filter(Boolean);
    const custom = settings.customCategories ?? [];
    const ordered = Array.from(
      new Set([
        ...DEFAULT_TOUR_CATEGORIES.filter((c) => present.includes(c)),
        ...custom.filter((c) => present.includes(c)),
        ...present,
      ])
    );
    return [
      { label: 'All', count: tours.length },
      ...ordered.map((label) => ({
        label,
        count: tours.filter((t) => t.category === label).length,
      })),
    ];
  }, [tours, settings.customCategories]);

  const visibleTours = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = tours.filter((t) => {
      if (activeCategory !== 'All' && t.category !== activeCategory) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.country.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.offeringTag ?? '').toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q)
      );
    });

    const sorted: Tour[] = [...filtered];
    if (sortMode === 'price-asc') {
      sorted.sort((a, b) => parseNumericPrice(a.price) - parseNumericPrice(b.price));
    } else if (sortMode === 'rating-desc') {
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    } else if (sortMode === 'duration-asc') {
      sorted.sort((a, b) => parseDays(a.duration) - parseDays(b.duration));
    }
    return sorted;
  }, [tours, activeCategory, searchQuery, sortMode]);

  return (
    <div className="pt-16 sm:pt-20 lg:pt-24 bg-[#0B140E] text-[#F4EFE5]">
      <section className="relative bg-[#0B140E] text-[#FFFCF5] overflow-hidden py-6 sm:py-10 md:py-14">
        <div aria-hidden="true" className="absolute inset-0">
          <VisualPlate
            imageKey="mara-lion"
            eager
            className="w-full h-full"
            imgClassName="animate-ken-burns-slow opacity-55"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B140E]/92 via-[#0B140E]/58 to-[#0B140E]/75"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Journeys' }]} />
          <div className="max-w-3xl space-y-1.5 sm:space-y-2.5">
            <p className="script-kicker mb-1">Curated Routes</p>
            <h1 className="font-display text-2xl sm:text-4xl md:text-5xl text-[#FFFCF5] leading-tight">
              Routes &amp; experiences across East Africa.
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-[#F4EFE5]/84 leading-relaxed">
              Verified durations, group sizes, and published starting rates arranged
              for quick comparison.
            </p>
          </div>
        </div>
      </section>

      <section className="relative -mt-4 sm:-mt-6 rounded-t-[1.5rem] sm:rounded-t-[2rem] overflow-hidden bg-[#0E1B13] text-[#F4EFE5] py-7 sm:py-10 md:py-14 shadow-[0_-22px_55px_rgba(0,0,0,0.45)] z-20">
        {/* Blurred horizon background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <VisualPlate
            imageKey="mara-hero"
            className="w-full h-full"
            imgClassName="scale-125 blur-3xl opacity-28 saturate-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E1B13]/82 via-[#122218]/72 to-[#0B140E]/94" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
          <div className="space-y-3 sm:space-y-4 pb-5 sm:pb-6 mb-5 sm:mb-7 border-b border-white/10">
            <div className="w-full max-w-full">
              <div
                role="tablist"
                aria-label="Filter journeys by category"
                className="inline-flex max-w-full items-center gap-1 overflow-x-auto route-rail-scroll sm:flex-wrap rounded-2xl bg-[#0B140E]/55 backdrop-blur-xl border border-white/10 p-1.5"
              >
                {categories.map(({ label, count }) => {
                  const isSelected = activeCategory === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveCategory(label)}
                      className={`inline-flex items-center gap-2 min-h-[36px] sm:min-h-[38px] px-3.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[#FFFCF5] text-[#0B140E] shadow-sm'
                          : 'text-[#F4EFE5]/82 hover:text-[#FFFCF5] hover:bg-white/[0.08]'
                      }`}
                    >
                      <span>{label}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          isSelected ? 'text-[#0B140E]/65' : 'text-[#C9A35A]/85'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
              <div className="relative w-full sm:max-w-xs">
                <Search
                  aria-hidden="true"
                  className="w-4 h-4 text-[#F4EFE5]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search destination or package..."
                  aria-label="Search journeys"
                  className="w-full min-h-[38px] sm:min-h-[40px] pl-10 pr-9 rounded-xl bg-[#0B140E]/45 backdrop-blur-xl border border-white/10 text-xs sm:text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/50 focus:outline-none focus:border-[#C9A35A]/60"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F4EFE5]/60 hover:text-[#FFFCF5] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
                <div
                  role="group"
                  aria-label="Select currency"
                  className="inline-flex items-center rounded-xl bg-[#0B140E]/45 backdrop-blur-xl border border-white/10 p-1"
                >
                  {(['KES', 'USD'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors cursor-pointer ${
                        currency === code
                          ? 'bg-[#FFFCF5] text-[#0B140E] font-semibold'
                          : 'text-[#F4EFE5]/75 hover:text-[#FFFCF5]'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-[#F4EFE5]/65 tabular-nums whitespace-nowrap">
                  {visibleTours.length}{' '}
                  {visibleTours.length === 1 ? 'listing' : 'listings'}
                </span>
                <label className="sr-only" htmlFor="journey-sort">
                  Sort journeys
                </label>
                <select
                  id="journey-sort"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="min-h-[38px] sm:min-h-[40px] px-3.5 sm:px-4 rounded-xl bg-[#0B140E]/45 backdrop-blur-xl border border-white/10 text-xs sm:text-sm text-[#FFFCF5] focus:outline-none focus:border-[#C9A35A]/60 cursor-pointer"
                >
                  <option value="recommended" className="bg-[#0E1B13]">Recommended</option>
                  <option value="price-asc" className="bg-[#0E1B13]">Lowest published price</option>
                  <option value="rating-desc" className="bg-[#0E1B13]">Highest rated</option>
                  <option value="duration-asc" className="bg-[#0E1B13]">Shortest duration</option>
                </select>
              </div>
            </div>
          </div>

          {visibleTours.length === 0 ? (
            <div className="rounded-2xl glass-surface p-8 sm:p-10 text-center space-y-4">
              <p className="font-display text-xl sm:text-2xl text-[#FFFCF5]">
                No routes match this filter right now.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="min-h-[42px] px-6 py-2 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#C9A35A] transition-colors cursor-pointer"
              >
                Show all journeys
              </button>
            </div>
          ) : (
            <div
              key={`${activeCategory}-${sortMode}`}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 animate-page-enter"
            >
              {visibleTours.map((tour) => (
                <ExperienceCard key={tour.id} tour={tour} compact />
              ))}
            </div>
          )}

          {/* Borderless smoked glass banner over blurred Diani aerial */}
          <div className="relative overflow-hidden mt-8 sm:mt-12 rounded-2xl glass-surface text-[#FFFCF5] p-5 sm:p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
            <div aria-hidden="true" className="absolute inset-0">
              <VisualPlate
                imageKey="diani-aerial"
                className="w-full h-full"
                imgClassName="scale-110 blur-md opacity-40"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B140E]/90 via-[#0B140E]/70 to-[#0B140E]/50" />
            </div>
            <div className="relative z-10 space-y-1 sm:space-y-1.5 max-w-xl">
              <p className="font-mono text-[11px] sm:text-xs text-[#C9A35A]">Tailor-made routes</p>
              <h2 className="font-display text-lg sm:text-2xl">
                Planning a private charter, celebration, or safari combo?
              </h2>
              <p className="text-xs sm:text-sm text-[#F4EFE5]/82">
                Share your dates and group size and we will build an itinerary
                directly on WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openPlanningDialog('Custom safari, coast, or private event')}
              className="relative z-10 inline-flex items-center justify-center gap-2 min-h-[42px] sm:min-h-[44px] px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#C9A35A] transition-colors shrink-0 cursor-pointer self-start md:self-auto"
            >
              Start planning
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
