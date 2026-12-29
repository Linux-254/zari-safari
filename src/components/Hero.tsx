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

const SLIDE_DURATION_MS = 7500;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'safari',
    eyebrow: 'Maasai Mara · Rift Valley',
    title: 'First Light Across the Open Mara',
    text: 'Cold coffee before sunrise, canvas roofs rolled back, and lion tracks still fresh in the dew along the Talek and Mara plains.',
    video: '/videos/hero-safari.mp4',
    poster: '/src/assets/images/hero_maasai_mara_1797876271312.jpg',
    ctaLabel: 'Browse Kenya Safaris',
    ctaTo: '/tours',
    planTopic: 'Maasai Mara Wildlife Safari',
  },
  {
    id: 'mombasa-yacht',
    eyebrow: 'Diani & Mombasa · Indian Ocean',
    title: 'Private Catamarans Beyond the Reef',
    text: 'Cast off from Mombasa Old Harbour or Diani’s south channel for private yacht afternoons, sandbar stops, and slow sails home at dusk.',
    poster: '/src/assets/images/hero_mombasa_yacht_1798560381895.jpg',
    ctaLabel: 'Explore Coast & Yachts',
    ctaTo: '/tours?category=Beach%20%26%20Coast',
    planTopic: 'Private Yacht Charter (Mombasa / Diani)',
  },
  {
    id: 'amboseli',
    eyebrow: 'Amboseli Basin · Kenya',
    title: 'Where Tuskers Cross Below Snow',
    text: 'Spring-fed marshes mirror Kilimanjaro’s peak while elephant families move single file from acacia groves out onto the open flats.',
    poster: '/src/assets/images/hero_amboseli_dusk_1798560382384.jpg',
    ctaLabel: 'See Amboseli Routes',
    ctaTo: '/destinations/amboseli',
    planTopic: 'Amboseli Elephant Safari',
  },
  {
    id: 'kilimanjaro',
    eyebrow: 'Kilimanjaro · Machame & Lemosho',
    title: 'Slow Rhythm Above the Cloudline',
    text: 'Seven days through mossy forest, volcanic ridges, and clear alpine starlight before morning breaks across the crater rim.',
    video: '/videos/hero-kilimanjaro.mp4',
    poster: '/src/assets/images/tour_kilimanjaro_dawn_1797876273075.jpg',
    ctaLabel: 'View Mountain Treks',
    ctaTo: '/tours?category=Mountain%20%26%20Trekking',
    planTopic: 'Mount Kilimanjaro Trek',
  },
  {
    id: 'ngorongoro',
    eyebrow: 'Ngorongoro · Northern Tanzania',
    title: 'Morning Mist Over the Caldera Floor',
    text: 'Drop off the cedar-shaded rim as low clouds clear over soda lakes, black rhino country, and sunlit short-grass plains.',
    poster: '/src/assets/images/hero_ngorongoro_caldera_1798560382098.jpg',
    ctaLabel: 'Explore Tanzania Atlas',
    ctaTo: '/destinations?region=Tanzania',
    planTopic: 'Serengeti & Ngorongoro Circuit',
  },
  {
    id: 'zanzibar',
    eyebrow: 'Zanzibar · Spice Archipelago',
    title: 'Carved Doors, Salt Air, Timber Sails',
    text: 'Trade bush dust for coral-stone lanes in Stone Town, fragrant spice farms, and wooden dhows drifting along the turquoise shelf.',
    video: '/videos/hero-zanzibar.mp4',
    poster: '/src/assets/images/bg_zanzibar_stonetown_1797879407566.jpg',
    ctaLabel: 'Explore Island Stays',
    ctaTo: '/destinations?region=Coast%20%26%20Islands',
    planTopic: 'Zanzibar Coast & Spice Escape',
  },
  {
    id: 'samburu',
    eyebrow: "Samburu · Ewaso Ng'iro",
    title: 'Red Earth & Quieter Northern Trails',
    text: 'Doum palms curve along sandy riverbeds where reticulated giraffe, Grevy’s zebra, and Samburu herders share unhurried country.',
    poster: '/src/assets/images/hero_samburu_river_1798560382447.jpg',
    ctaLabel: 'Discover Northern Kenya',
    ctaTo: '/destinations/samburu',
    planTopic: 'Samburu Northern Kenya Safari',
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
      aria-label="East Africa destinations and experiences slideshow"
      className="relative min-h-[64svh] sm:min-h-[85svh] flex items-end overflow-hidden bg-[#0B140E]"
    >
      {/* Crossfading HTML5 MP4 video & editorial photography layers */}
      <div aria-hidden="true" className="absolute inset-0">
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          if (slide.video) {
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
                preload={idx === 0 || isCurrent ? 'auto' : 'none'}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
                  isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              />
            );
          }

          return (
            <img
              key={slide.id}
              src={slide.poster}
              alt=""
              loading={idx <= 1 ? 'eager' : 'lazy'}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
                isCurrent ? 'opacity-100 z-10 animate-ken-burns-slow' : 'opacity-0 z-0'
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
