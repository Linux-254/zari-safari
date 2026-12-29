import { ArrowLeft, ArrowRight, ArrowUpRight, Clock, MapPin, Maximize2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ExperienceCard } from '../components/ExperienceCard';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import { formatPackageRate } from '../lib/currency';
import { DESTINATION_HOTEL_PACKAGES } from '../lib/siteData';
import { useDocumentMeta } from '../lib/useDocumentMeta';
import { buildWhatsappUrl } from '../lib/whatsapp';

export function DestinationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    destinations,
    tours,
    settings,
    currency,
    setCurrency,
    openPlanningDialog,
  } = useSite();
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const place = destinations.find((d) => d.slug === slug);

  useDocumentMeta(
    place
      ? `${place.name} (${place.country}) — Zane Malik Safaris`
      : 'Destination — Zane Malik Safaris',
    place
      ? place.summary
      : 'Explore mapped East Africa safari parks, peaks, and coastal escapes.'
  );

  const hotelPackages = place ? DESTINATION_HOTEL_PACKAGES[place.slug] ?? [] : [];

  const matchingTours = useMemo(() => {
    if (!place) return [];
    const tokens = place.name
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    const regionFirst = place.region.toLowerCase().split(' ')[0];
    return tours.filter((t) => {
      const haystack =
        `${t.name} ${t.location} ${t.country} ${t.summary}`.toLowerCase();
      if (tokens.some((tok) => haystack.includes(tok))) return true;
      if (place.country.toLowerCase() === 'tanzania' && haystack.includes('tanzania')) {
        return true;
      }
      return regionFirst ? haystack.includes(regionFirst) : false;
    });
  }, [place, tours]);

  if (!place) {
    return (
      <div className="relative pt-28 pb-24 bg-[#0B140E] text-[#FFFCF5] min-h-[75vh] px-5 sm:px-8 overflow-hidden flex items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <VisualPlate
            imageKey="amboseli"
            className="w-full h-full"
            imgClassName="scale-125 blur-3xl opacity-25"
          />
          <div className="absolute inset-0 bg-[#0B140E]/84" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <h1 className="font-display text-4xl">We could not find that place.</h1>
          <p className="text-base text-[#F4EFE5]/78">
            Browse all mapped safari reserves, peaks, and Indian Ocean islands
            below.
          </p>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All destinations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 sm:pt-20 lg:pt-24 bg-[#0B140E] text-[#F4EFE5]">
      {/* Full-bleed atmospheric destination hero */}
      <section className="relative bg-[#0B140E] text-[#FFFCF5] min-h-[48svh] sm:min-h-[58vh] flex items-end overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          <VisualPlate
            imageKey={place.imageKey}
            imageUrl={place.coverImageUrl}
            title={place.name}
            eager
            className="w-full h-full"
            imgClassName="animate-ken-burns-slow"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B140E]/94 via-[#0B140E]/48 to-[#0B140E]/40" />
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Inspect ${place.name} photograph fullscreen`}
          className="absolute top-6 right-5 sm:right-8 z-20 inline-flex items-center gap-2 min-h-[38px] px-3.5 rounded-full bg-black/45 backdrop-blur-xl text-[#FFFCF5] text-xs hover:bg-black/65 transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">View full plate</span>
        </button>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-14 md:py-20">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Places', to: '/destinations' },
              { label: place.name },
            ]}
          />
          <div className="max-w-3xl space-y-3 sm:space-y-4">
            <p className="script-kicker">
              {place.country} · {place.region}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl leading-tight">
              {place.name}
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-[#F4EFE5]/84 leading-relaxed max-w-2xl">
              {place.summary}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-[#C9A35A] tabular-nums">
              {place.bestTiming ? <span>Best timing: {place.bestTiming}</span> : null}
              {place.coordinates ? (
                <span className="inline-flex items-center gap-1.5 text-[#8DA58A]">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  {place.coordinates}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Blurred atmospheric backdrop body */}
      <section className="relative -mt-6 rounded-t-[2rem] overflow-hidden bg-[#0E1912] py-12 md:py-18 shadow-[0_-24px_60px_rgba(0,0,0,0.48)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <VisualPlate
            imageKey={place.imageKey}
            imageUrl={place.coverImageUrl}
            className="w-full h-full"
            imgClassName="scale-125 blur-3xl opacity-26 saturate-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E1912]/84 via-[#122218]/78 to-[#0B140E]/96" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-8">
              {place.fieldNote ? (
                <div className="glass-surface rounded-2xl p-6 sm:p-8 space-y-3">
                  <p className="script-kicker">Field Dispatch</p>
                  <p className="text-base sm:text-lg leading-relaxed text-[#F4EFE5]/86">
                    {place.fieldNote}
                  </p>
                </div>
              ) : null}

              {hotelPackages.length > 0 ? (
                <div className="glass-surface rounded-2xl p-5 sm:p-8 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="script-kicker mb-1">Curated Stays</p>
                      <h2 className="font-display text-2xl sm:text-3xl text-[#FFFCF5]">
                        Lodge &amp; hotel packages
                      </h2>
                    </div>

                    <div
                      role="group"
                      aria-label="Currency selector"
                      className="inline-flex items-center rounded-xl bg-white/[0.06] p-1"
                    >
                      {(['KES', 'USD'] as const).map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setCurrency(code)}
                          className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                            currency === code
                              ? 'bg-[#FFFCF5] text-[#0B140E] font-semibold'
                              : 'text-[#F4EFE5]/75 hover:text-[#FFFCF5]'
                          }`}
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  </div>

                  <ul className="divide-y divide-white/8">
                    {hotelPackages.map((pkg) => (
                      <li
                        key={pkg.hotel}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="font-display text-lg text-[#FFFCF5]">
                            {pkg.hotel}
                          </p>
                          <p className="inline-flex items-center gap-1.5 font-sans text-xs text-[#8DA58A] tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-[#C9A35A]" aria-hidden="true" />
                            {pkg.days} Days / {pkg.nights} Nights
                          </p>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                          <span className="font-price text-base sm:text-lg font-semibold text-[#E5BE73]">
                            {formatPackageRate(pkg.price, pkg.priceNote, currency)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              openPlanningDialog(`${place.name} · ${pkg.hotel}`)
                            }
                            className="inline-flex items-center gap-1 min-h-[36px] px-3.5 rounded-full bg-white/[0.08] text-[#FFFCF5] text-xs hover:bg-[#FFFCF5] hover:text-[#0B140E] transition-colors cursor-pointer"
                          >
                            Plan stay
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <aside className="lg:col-span-5">
              <div className="glass-surface rounded-3xl p-6 sm:p-8 space-y-4">
                <p className="script-kicker">Tailor This Route</p>
                <h2 className="font-display text-2xl sm:text-3xl text-[#FFFCF5]">
                  Plan {place.name} with our Mombasa desk
                </h2>
                <p className="text-sm text-[#F4EFE5]/78 leading-relaxed">
                  Share your travel dates and preferred lodge standard. We pair{' '}
                  {place.name} seamlessly with parks, flights, SGR train
                  transfers, or coastal extensions.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      openPlanningDialog(`${place.name} (${place.country})`)
                    }
                    className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors cursor-pointer"
                  >
                    Start planning
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <a
                    href={buildWhatsappUrl({
                      interest: `${place.name} (${place.country})`,
                      whatsappNumber: settings.whatsappNumber,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-white/[0.1] text-[#FFFCF5] text-sm font-medium hover:bg-white/[0.2] transition-colors"
                  >
                    WhatsApp directly
                  </a>
                </div>
              </div>
            </aside>
          </div>

          {matchingTours.length > 0 ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="script-kicker mb-1">Journeys Passing Through</p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#FFFCF5]">
                    Routes featuring {place.name}
                  </h2>
                </div>
                <Link
                  to="/tours"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#C9A35A] hover:text-[#FFFCF5] transition-colors"
                >
                  Browse all {tours.length} routes
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {matchingTours.slice(0, 6).map((tour) => (
                  <ExperienceCard key={tour.id} tour={tour} compact />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <PhotoLightbox
        slides={[
          {
            imageKey: place.imageKey,
            imageUrl: place.coverImageUrl,
            title: place.name,
            location: `${place.country} · ${place.region}`,
            caption: place.fieldNote || place.summary,
            coordinates: place.coordinates,
          },
        ]}
        index={lightboxOpen ? 0 : null}
        onClose={() => setLightboxOpen(false)}
        onChangeIndex={() => undefined}
      />
    </div>
  );
}
