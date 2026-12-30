import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  video?: string;
  poster: string;
  ctaLabel: string;
  ctaTo: string;
  planTopic: string;
}

const SLIDE_DURATION_MS = 8000;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'mara-big-five',
    eyebrow: 'Maasai Mara · Big Cat Country',
    title: 'Quiet Predators in the Afternoon Light',
    text: 'Roll the roof back along the Mara River luggas to spot solitary leopards perched high in fever trees and lions moving across the plains.',
    video: '/videos/hero-kenya-leopard.mp4',
    poster: '/videos/posters/hero-kenya-leopard.jpg',
    ctaLabel: 'Explore Maasai Mara',
    ctaTo: '/tours/maasai-mara-big-five-safari',
    planTopic: 'Maasai Mara Big Five Safari',
  },
  {
    id: 'buffalo-migration',
    eyebrow: 'Maasai Mara · Great Migration',
    title: 'Buffalo Herds & Savanna Crossings',
    text: 'Watch wild Cape buffalo graze across open Kenyan grasslands and migrating wildebeest herds surge through river shallows.',
    video: '/videos/hero-buffalo-migration.mp4',
    poster: '/videos/posters/hero-buffalo-migration.jpg',
    ctaLabel: 'See Migration Safari',
    ctaTo: '/tours/serengeti-ngorongoro-crater-explorer',
    planTopic: 'Buffalo & Great Migration Safari',
  },
  {
    id: 'kenya-dirt-track',
    eyebrow: 'Open Savanna Tracks · Kenya',
    title: 'Red-Earth Tracks Into the Wild',
    text: 'Set out at first light along dusty game reserve roads, radio crackle low and wide open savanna ahead at every bend.',
    video: '/videos/hero-kenya-dirt-road.mp4',
    poster: '/videos/posters/hero-kenya-dirt-road.jpg',
    ctaLabel: 'Browse Kenya Safaris',
    ctaTo: '/tours',
    planTopic: 'Custom Kenya Safari Drive',
  },
  {
    id: 'kenya-elephants',
    eyebrow: 'Mara Naboisho & Amboseli · Kenya',
    title: 'Elephant Families Under Wide Skies',
    text: 'Spend unhurried mornings in Naboisho Conservancy and Amboseli watching matriarchs and calves graze beneath coastal storm clouds.',
    video: '/videos/hero-kenya-elephants.mp4',
    poster: '/videos/posters/hero-kenya-elephants.jpg',
    ctaLabel: 'Explore Family Safari',
    ctaTo: '/tours/family-safari-amboseli-tsavo',
    planTopic: 'Family Safari: Amboseli & Tsavo',
  },
  {
    id: 'kenya-rhinos-giraffes',
    eyebrow: 'Kenya Wildlife Conservancies',
    title: 'Rhinos & Giraffes in Golden Grass',
    text: 'Track protected rhino mothers with young calves resting in tall red-oat grass while giraffes browse the thorny acacia canopy.',
    video: '/videos/hero-kenya-rhinos.mp4',
    poster: '/videos/posters/hero-kenya-rhinos.jpg',
    ctaLabel: 'Explore Destinations',
    ctaTo: '/destinations',
    planTopic: 'Kenya Rhino & Wildlife Sanctuary',
  },
  {
    id: 'kenya-plains-zebras',
    eyebrow: 'Rift Valley & Nairobi Edge · Kenya',
    title: 'Where the Wild Meets the Horizon',
    text: 'From Nairobi’s southern savanna tracks to the open Mara escarpment, zebras and gazelles cross morning trails just minutes from dawn.',
    video: '/videos/hero-kenya-zebras.mp4',
    poster: '/videos/posters/hero-kenya-zebras.jpg',
    ctaLabel: 'See Kenya Journeys',
    ctaTo: '/tours',
    planTopic: 'Kenya Wildlife & Plains Route',
  },
  {
    id: 'mombasa-sail',
    eyebrow: 'Mombasa & Tudor Creek · Kenya Coast',
    title: 'Open Water & Evening Trade Winds',
    text: 'Slip past coral headlands under tight white sail as Mombasa cools toward dusk, live Swahili melody drifting back over the wake.',
    video: '/videos/hero-yacht.mp4',
    poster: '/src/assets/images/hero_mombasa_yacht_1798560381895.jpg',
    ctaLabel: 'See Mombasa Cruise',
    ctaTo: '/tours/mombasa-sunset-dhow-cruise',
    planTopic: 'Mombasa Sunset Dhow Cruise',
  },
  {
    id: 'kilimanjaro',
    eyebrow: 'Mount Kilimanjaro · Machame Route',
    title: 'Seven Days Toward Thin Air & Gold',
    text: 'Cloud forest gives way to heather ridges, volcanic scree, and quiet starlight before the horizon burns bright below your boots.',
    video: '/videos/hero-kilimanjaro.mp4',
    poster: '/src/assets/images/tour_kilimanjaro_dawn_1797876273075.jpg',
    ctaLabel: 'See Machame Trek',
    ctaTo: '/tours/kilimanjaro-machame-route-trek',
    planTopic: 'Kilimanjaro Machame Route Trek',
  },
  {
    id: 'diani-wasini',
    eyebrow: 'Diani & Wasini Channel · South Coast',
    title: 'Dolphins in the Morning Reef Tide',
    text: 'Leave the mainland early for glassy turquoise channels, wild dolphins riding the bow wave, coral garden swims, and grilled Swahili catch.',
    video: '/videos/hero-wasini.mp4',
    poster: '/src/assets/images/bg_diani_ocean_aerial_1797879406845.jpg',
    ctaLabel: 'View Wasini Excursion',
    ctaTo: '/tours/diani-day-tour-wasini',
    planTopic: 'Diani Day Tour — Wasini Island',
  },
  {
    id: 'zanzibar',
    eyebrow: 'Zanzibar · Spice Archipelago',
    title: 'Lanterns Over a Quiet Dhow Harbour',
    text: 'Trade red savanna dust for coral-stone lanes in Stone Town, warm clove estates inland, and timber hulls settling into the amber tide.',
    video: '/videos/hero-zanzibar.mp4',
    poster: '/src/assets/images/bg_zanzibar_stonetown_1797879407566.jpg',
    ctaLabel: 'Explore Zanzibar Escape',
    ctaTo: '/tours/zanzibar-beach-spice-island-escape',
    planTopic: 'Zanzibar Beach & Spice Island Escape',
  },
];

export function Hero() {
  const { openPlanningDialog } = useSite();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  // Synchronize playback across crossfading video layers
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === activeIndex && isPlaying) {
        vid.currentTime = 0;
        const promise = vid.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => {});
        }
      } else {
        vid.pause();
      }
    });
  }, [activeIndex, isPlaying]);

  // Automatic slideshow cycle
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeIndex]);

  const activeSlide = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0];

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      aria-label="East Africa tours video slideshow"
      className="relative min-h-[64svh] sm:min-h-[85svh] flex items-end overflow-hidden bg-[#0B140E]"
    >
      {/* Crossfading HTML5 MP4 video layers matched to actual tours */}
      <div aria-hidden="true" className="absolute inset-0">
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          const isNext = idx === (activeIndex + 1) % HERO_SLIDES.length;
          return (
            <video
              key={slide.id}
              ref={(el) => {
                videoRefs.current[idx] = el;
              }}
              src={slide.video}
              poster={slide.poster}
              muted
              loop
              playsInline
              autoPlay={isCurrent && isPlaying}
              preload={idx === 0 || isCurrent ? 'auto' : isNext ? 'metadata' : 'none'}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            />
          );
        })}

        {/* Measured cinema scrims ensuring high contrast legibility */}
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#0B140E]/92 via-[#0B140E]/42 to-[#0B140E]/48" />
        <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#0B140E]/82 via-[#0B140E]/32 to-transparent" />
      </div>

      {/* Editorial foreground keeping exact site font pairing */}
      <div className="relative z-30 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-20 sm:pt-32 lg:pt-36 pb-10 sm:pb-20 md:pb-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div key={activeSlide.id} className="max-w-2xl animate-page-enter">
            <p className="font-script text-[#E5BE73] text-lg sm:text-[1.42rem] tracking-[0.015em] leading-snug inline-block pb-1 border-b border-[#DFB567]/65 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] mb-3 sm:mb-4">
              {activeSlide.eyebrow}
            </p>

            <h1
              className="font-display font-medium text-[#FFFCF5] leading-[1.06] sm:leading-[1.04] tracking-tight mb-2.5 sm:mb-4 text-balance"
              style={{ fontSize: 'clamp(1.85rem, 5.2vw, 4.4rem)' }}
            >
              {activeSlide.title}
            </h1>

            <p className="font-editorial text-[14.5px] sm:text-[17px] md:text-[19px] leading-[1.68] tracking-[0.005em] text-[#FBF7EE]/92 max-w-xl line-clamp-3 sm:line-clamp-none drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] mb-5 sm:mb-7">
              {activeSlide.text}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <Link
                to={activeSlide.ctaTo}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] sm:min-h-[46px] px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#C9A35A] transition-colors whitespace-nowrap"
              >
                {activeSlide.ctaLabel}
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Link>

              <button
                type="button"
                onClick={() => openPlanningDialog(activeSlide.planTopic)}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] sm:min-h-[46px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-white/[0.14] backdrop-blur-2xl text-[#FFFCF5] text-xs sm:text-sm font-medium hover:bg-white/[0.24] transition-colors cursor-pointer whitespace-nowrap"
              >
                Plan this trip
              </button>
            </div>
          </div>

          {/* Quiet dot & arrow switcher */}
          <div className="flex items-center gap-3 shrink-0 self-start md:self-end">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose destination slide">
              {HERO_SLIDES.map((slide, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show ${slide.eyebrow}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      active
                        ? 'w-7 bg-[#E5BE73]'
                        : 'w-2 bg-white/35 hover:bg-white/65'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous destination slide"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center bg-white/[0.12] backdrop-blur-xl text-[#FFFCF5] hover:bg-white/[0.24] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next destination slide"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center bg-white/[0.12] backdrop-blur-xl text-[#FFFCF5] hover:bg-white/[0.24] transition-colors cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
