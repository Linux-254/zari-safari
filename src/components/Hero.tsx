import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  video: string;
  poster: string;
  ctaLabel: string;
  ctaTo: string;
}

const SLIDE_DURATION_MS = 8500;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'safari',
    eyebrow: 'Maasai Mara, Kenya',
    title: "Experience Africa's Greatest Wildlife Safari",
    text: 'Journey across the legendary Maasai Mara in custom 4×4 safari vehicles, witness the Big Five, breathtaking landscapes, and unforgettable wildlife encounters led by experienced local guides.',
    video: '/videos/hero-safari.mp4',
    poster: '/src/assets/images/hero_maasai_mara_1797876271312.jpg',
    ctaLabel: 'Explore Wildlife Safaris',
    ctaTo: '/tours',
  },
  {
    id: 'kilimanjaro',
    eyebrow: 'Mount Kilimanjaro, Tanzania',
    title: "Conquer Africa's Highest Peak",
    text: 'Challenge yourself on an expertly guided Kilimanjaro expedition through diverse ecosystems, ending with an unforgettable sunrise above the clouds.',
    video: '/videos/hero-kilimanjaro.mp4',
    poster: '/src/assets/images/tour_kilimanjaro_dawn_1797876273075.jpg',
    ctaLabel: 'Explore Kilimanjaro Treks',
    ctaTo: '/tours',
  },
  {
    id: 'zanzibar',
    eyebrow: 'Zanzibar, Tanzania',
    title: 'Escape to the Indian Ocean Paradise',
    text: 'Relax on pristine white-sand beaches, discover historic Stone Town, enjoy world-famous spice tours, and experience spectacular dhow sunsets.',
    video: '/videos/hero-zanzibar.mp4',
    poster: '/src/assets/images/bg_zanzibar_stonetown_1797879407566.jpg',
    ctaLabel: 'Discover Beach Holidays',
    ctaTo: '/destinations?region=Coast%20%26%20Islands',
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

  // Automatic video slideshow cycle
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeIndex]);

  const activeSlide = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0];

  return (
    <section
      aria-label="Experience video slideshow"
      className="relative min-h-[64svh] sm:min-h-[85svh] flex items-end overflow-hidden bg-[#0B140E]"
    >
      {/* Crossfading HTML5 MP4 video layers from zanemaliksafaris.com */}
      <div aria-hidden="true" className="absolute inset-0">
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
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
        })}

        {/* Measured cinema scrims ensuring high contrast legibility */}
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#0B140E]/92 via-[#0B140E]/42 to-[#0B140E]/48" />
        <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#0B140E]/82 via-[#0B140E]/32 to-transparent" />
      </div>

      {/* Minimal iOS editorial foreground */}
      <div className="relative z-30 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-20 sm:pt-32 lg:pt-36 pb-10 sm:pb-20 md:pb-24">
        <div key={activeSlide.id} className="max-w-2xl animate-page-enter">
          <p className="font-script text-[#E5BE73] text-lg sm:text-[1.42rem] tracking-[0.015em] leading-snug inline-block pb-1 border-b border-[#DFB567]/65 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] mb-3 sm:mb-4">
            {activeSlide.eyebrow}
          </p>

          <h1
            className="font-display font-medium text-[#FFFCF5] leading-[1.06] sm:leading-[1.04] tracking-tight mb-2.5 sm:mb-4"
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
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] sm:min-h-[46px] px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#C9A35A] transition-colors"
            >
              {activeSlide.ctaLabel}
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>

            <button
              type="button"
              onClick={() => openPlanningDialog(activeSlide.eyebrow)}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] sm:min-h-[46px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-white/[0.14] backdrop-blur-2xl text-[#FFFCF5] text-xs sm:text-sm font-medium hover:bg-white/[0.24] transition-colors cursor-pointer"
            >
              Plan this trip
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
