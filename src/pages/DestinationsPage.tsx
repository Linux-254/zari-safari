import { ArrowUpRight, ChevronDown, Maximize2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { LightboxSlide, PhotoLightbox } from '../components/PhotoLightbox';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import { formatPackageRate } from '../lib/currency';
import { DESTINATION_HOTEL_PACKAGES } from '../lib/siteData';
import { DestinationRegion } from '../lib/types';
import { useDocumentMeta } from '../lib/useDocumentMeta';

const REGIONS: ('All' | DestinationRegion)[] = [
  'All',
  'Kenya Savanna',
  'Tanzania',
  'High Peaks',
  'Coast & Islands',
];

export function DestinationsPage() {
  const { destinations, currency, openPlanningDialog } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get('region') as DestinationRegion | null;
  const [activeRegion, setActiveRegion] = useState<'All' | DestinationRegion>(
    initialParam && REGIONS.includes(initialParam) ? initialParam : 'All'
  );
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  useEffect(() => {
    const param = searchParams.get('region') as DestinationRegion | null;
    if (param && REGIONS.includes(param)) {
      setActiveRegion(param);
    }
  }, [searchParams]);

  useDocumentMeta(
    'Places Atlas — Zane Malik Safaris',
    'Explore all 13 mapped destinations across Kenya and Tanzania: The Mara, Tsavo, Amboseli, Samburu, Serengeti, Mount Kenya, Kilimanjaro, Diani, Watamu, Malindi, Zanzibar, and Chale Island.'
  );

  const handleSelectRegion = (region: 'All' | DestinationRegion) => {
    setActiveRegion(region);
    if (region === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ region });
    }
  };

  const filtered =
    activeRegion === 'All'
      ? destinations
      : destinations.filter((d) => d.region === activeRegion);

  const slides: LightboxSlide[] = filtered.map((d) => ({
    imageKey: d.imageKey,
    imageUrl: d.coverImageUrl,
    title: d.name,
    location: `${d.country} · ${d.region}`,
    caption: d.fieldNote || d.summary,
    coordinates: d.coordinates,
  }));

  return (
    <div className="pt-16 sm:pt-20 lg:pt-24 bg-[#0B140E] text-[#F4EFE5]">
      <section className="relative bg-[#0B140E] text-[#FFFCF5] py-6 sm:py-10 md:py-14 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          <VisualPlate
            imageKey="amboseli"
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
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Places' }]} />
          <div className="max-w-3xl space-y-1.5 sm:space-y-2.5">
            <p className="script-kicker mb-1">East Africa &amp; Indian Ocean</p>
            <h1 className="font-display text-2xl sm:text-4xl md:text-5xl leading-tight">
              The East African Atlas
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-[#F4EFE5]/84 leading-relaxed">
              Savanna reserves, alpine ridges, and Indian Ocean islands with
              verified lodge and hotel packages inside each destination card.
            </p>
          </div>
        </div>
      </section>

      <section className="relative -mt-4 sm:-mt-6 rounded-t-[1.5rem] sm:rounded-t-[2rem] overflow-hidden bg-[#0E1B13] text-[#F4EFE5] py-7 sm:py-10 md:py-14 z-20 shadow-[0_-22px_55px_rgba(0,0,0,0.45)]">
        {/* Blurred Serengeti horizon behind borderless glass cards */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <VisualPlate
            imageKey="serengeti"
            className="w-full h-full"
            imgClassName="scale-125 blur-3xl opacity-26 saturate-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E1B13]/82 via-[#122218]/72 to-[#0B140E]/94" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
          <div className="mb-5 sm:mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter destinations by region"
              className="inline-flex max-w-full items-center gap-1 overflow-x-auto route-rail-scroll sm:flex-wrap rounded-2xl bg-[#0B140E]/55 backdrop-blur-xl border border-white/10 p-1.5"
            >
              {REGIONS.map((region) => {
                const selected = activeRegion === region;
                const count =
                  region === 'All'
                    ? destinations.length
                    : destinations.filter((d) => d.region === region).length;
                return (
                  <button
                    key={region}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleSelectRegion(region)}
                    className={`inline-flex items-center gap-2 min-h-[36px] sm:min-h-[38px] px-3.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-[#FFFCF5] text-[#0B140E] shadow-sm'
                        : 'text-[#F4EFE5]/82 hover:text-[#FFFCF5] hover:bg-white/[0.08]'
                    }`}
                  >
                    <span>{region}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        selected ? 'text-[#0B140E]/65' : 'text-[#C9A35A]/85'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="font-mono text-[11px] text-[#F4EFE5]/65 tabular-nums whitespace-nowrap">
              {filtered.length} {filtered.length === 1 ? 'place' : 'places'}
            </p>
          </div>

          <div
            key={activeRegion}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5 animate-page-enter"
          >
            {filtered.map((place, idx) => (
              <article
                key={place.id}
                className="group rounded-2xl glass-surface glass-surface-interactive flex flex-col overflow-hidden hover:-translate-y-1"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`View ${place.name} photograph fullscreen`}
                  className="relative aspect-[21/9] sm:aspect-[16/10] overflow-hidden cursor-pointer text-left"
                >
                  <VisualPlate
                    imageKey={place.imageKey}
                    imageUrl={place.coverImageUrl}
                    title={place.name}
                    className="w-full h-full"
                    imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0B140E]/65 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md text-[#FFFCF5] inline-flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </button>

                <div className="p-3.5 sm:p-5 flex flex-col flex-1 justify-between gap-2.5 sm:gap-3.5">
                  <div className="space-y-1 sm:space-y-1.5">
                    <p className="font-mono text-[10px] sm:text-[11px] text-[#C9A35A] flex items-center justify-between gap-2">
                      <span>{place.country}</span>
                      <span className="text-[#8DA58A] truncate">{place.region}</span>
                    </p>
                    <h2 className="font-display text-lg sm:text-xl text-[#FFFCF5]">
                      <Link
                        to={`/destinations/${place.slug}`}
                        className="hover:text-[#C9A35A] transition-colors"
                      >
                        {place.name}
                      </Link>
                    </h2>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#F4EFE5]/76 line-clamp-2">
                      {place.summary}
                    </p>
                  </div>

                  <div className="pt-2 space-y-2.5">
                    {place.bestTiming ? (
                      <p className="font-mono text-[10px] text-[#8DA58A] truncate">
                        Best timing: <span className="text-[#F4EFE5]/85">{place.bestTiming}</span>
                      </p>
                    ) : null}

                    {DESTINATION_HOTEL_PACKAGES[place.slug]?.length ? (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSlug((prev) =>
                              prev === place.slug ? null : place.slug
                            )
                          }
                          aria-expanded={expandedSlug === place.slug}
                          className="w-full flex items-center justify-between text-[11px] font-mono text-[#F4EFE5]/85 hover:text-[#C9A35A] py-1 transition-colors cursor-pointer"
                        >
                          <span>
                            {DESTINATION_HOTEL_PACKAGES[place.slug].length} hotel packages
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              expandedSlug === place.slug ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {expandedSlug === place.slug ? (
                          <ul className="mt-2 space-y-1.5 text-[11px]">
                            {DESTINATION_HOTEL_PACKAGES[place.slug].map((pkg) => (
                              <li
                                key={pkg.hotel}
                                className="flex items-start justify-between gap-2 py-1 border-b border-white/6 last:border-b-0"
                              >
                                <div className="min-w-0">
                                  <p className="text-[#FFFCF5] leading-snug">
                                    {pkg.hotel}
                                  </p>
                                  <p className="font-mono text-[10px] text-[#8DA58A]">
                                    {pkg.days}D / {pkg.nights}N
                                  </p>
                                </div>
                                <span className="font-mono text-[10px] text-[#C9A35A] whitespace-nowrap tabular-nums shrink-0">
                                  {formatPackageRate(pkg.price, pkg.priceNote, currency)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <Link
                        to={`/destinations/${place.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFFCF5] hover:text-[#C9A35A] transition-colors"
                      >
                        Open guide
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openPlanningDialog(`${place.name} (${place.country})`)}
                        className="text-xs font-medium text-[#C9A35A] hover:text-[#FFFCF5] transition-colors cursor-pointer"
                      >
                        Plan trip
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PhotoLightbox
        slides={slides}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
