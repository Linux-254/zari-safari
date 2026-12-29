import { ArrowUpRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ExperienceCard } from '../components/ExperienceCard';
import { FilterTabBar } from '../components/FilterTabBar';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import { DEFAULT_TOUR_CATEGORIES, Tour } from '../lib/types';
import { useDocumentMeta } from '../lib/useDocumentMeta';

type SortMode = 'recommended' | 'price-asc' | 'rating-desc' | 'duration-asc';
type DurationFilter = 'all' | 'short' | 'mid' | 'long';
type BudgetFilter = 'all' | 'under-30k' | '30k-65k' | '65k-plus' | 'quote';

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
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>('all');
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
      if (durationFilter !== 'all') {
        const d = parseDays(t.duration);
        if (durationFilter === 'short' && d > 2) return false;
        if (durationFilter === 'mid' && (d < 3 || d > 5)) return false;
        if (durationFilter === 'long' && d < 6) return false;
      }
      if (budgetFilter !== 'all') {
        const priceNum = parseNumericPrice(t.price);
        if (budgetFilter === 'quote' && Number.isFinite(priceNum)) return false;
        if (budgetFilter === 'under-30k' && priceNum >= 30000) return false;
        if (
          budgetFilter === '30k-65k' &&
          (!Number.isFinite(priceNum) || priceNum < 30000 || priceNum > 65000)
        ) {
          return false;
        }
        if (
          budgetFilter === '65k-plus' &&
          (!Number.isFinite(priceNum) || priceNum <= 65000)
        ) {
          return false;
        }
      }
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
  }, [tours, activeCategory, searchQuery, durationFilter, budgetFilter, sortMode]);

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
          <div className="space-y-3 pb-5 sm:pb-6 mb-5 sm:mb-7 border-b border-white/10">
            <FilterTabBar
              ariaLabel="Filter journeys by category"
              labelPrefix="Browse"
              options={categories}
              activeValue={activeCategory}
              onSelect={setActiveCategory}
            />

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
                  className="w-full min-h-[38px] sm:min-h-[40px] pl-10 pr-9 rounded-xl glass-surface font-coast text-xs sm:text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/50 focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60"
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

              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-2.5">
                <label className="sr-only" htmlFor="journey-duration-filter">
                  Filter by duration
                </label>
                <select
                  id="journey-duration-filter"
                  value={durationFilter}
                  onChange={(e) => setDurationFilter(e.target.value as DurationFilter)}
                  className="min-h-[38px] sm:min-h-[40px] px-3 rounded-xl glass-surface font-coast text-xs text-[#FFFCF5] focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 cursor-pointer"
                >
                  <option value="all" className="bg-[#0E1B13]">Any duration</option>
                  <option value="short" className="bg-[#0E1B13]">1–2 days</option>
                  <option value="mid" className="bg-[#0E1B13]">3–5 days</option>
                  <option value="long" className="bg-[#0E1B13]">6+ days</option>
                </select>

                <label className="sr-only" htmlFor="journey-budget-filter">
                  Filter by starting budget
                </label>
                <select
                  id="journey-budget-filter"
                  value={budgetFilter}
                  onChange={(e) => setBudgetFilter(e.target.value as BudgetFilter)}
                  className="min-h-[38px] sm:min-h-[40px] px-3 rounded-xl glass-surface font-coast text-xs text-[#FFFCF5] focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 cursor-pointer"
                >
                  <option value="all" className="bg-[#0E1B13]">Any budget</option>
                  <option value="under-30k" className="bg-[#0E1B13]">Under KES 30K (~$230)</option>
                  <option value="30k-65k" className="bg-[#0E1B13]">KES 30K–65K (~$230–500)</option>
                  <option value="65k-plus" className="bg-[#0E1B13]">KES 65K+ (~$500+)</option>
                  <option value="quote" className="bg-[#0E1B13]">Custom quote</option>
                </select>

                <div
                  role="group"
                  aria-label="Select currency"
                  className="inline-flex items-center rounded-xl glass-surface p-1"
                >
                  {(['KES', 'USD'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-coast font-medium transition-colors cursor-pointer ${
                        currency === code
                          ? 'bg-[#FFFCF5] text-[#0B140E] font-semibold'
                          : 'text-[#F4EFE5]/75 hover:text-[#FFFCF5]'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
                <span className="font-price text-xs font-medium text-[#E5BE73]/85 whitespace-nowrap">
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
                  className="min-h-[38px] sm:min-h-[40px] px-3.5 sm:px-4 rounded-xl glass-surface font-coast text-xs sm:text-sm text-[#FFFCF5] focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 cursor-pointer"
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
                  setDurationFilter('all');
                  setBudgetFilter('all');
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
