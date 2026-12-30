import { ArrowLeft, ArrowRight, Maximize2 } from 'lucide-react';
import { TouchEvent, useEffect, useRef, useState } from 'react';
import { ImageKey } from '../lib/types';
import { useVerticalScrollProgress } from '../lib/useVerticalScrollProgress';
import { LightboxSlide, PhotoLightbox } from './PhotoLightbox';
import { VisualPlate } from './VisualPlate';

interface WindowSlide {
  imageKey: ImageKey;
  title: string;
  location: string;
  caption: string;
  coordinates: string;
}

const WINDOW_SLIDES: WindowSlide[] = [
  {
    imageKey: 'dirt-road-ride',
    title: '4x4 Cruiser on the Dirt Track',
    location: 'Maasai Mara, Kenya',
    caption: 'Pop-top roof open as guests stand for morning sightings along the red-earth game track.',
    coordinates: '1.4061° S · 35.0169° E',
  },
  {
    imageKey: 'buffalo-migration',
    title: 'Buffalo Herd at Crossing Pace',
    location: 'Serengeti & Mara Corridor',
    caption: 'Heavy ochre dust rising behind a migrating cape buffalo herd bound for river pasture.',
    coordinates: '1.4824° S · 35.0412° E',
  },
  {
    imageKey: 'mara-lion',
    title: 'First Light in the Mara',
    location: 'Maasai Mara, Kenya',
    caption: 'Low amber light across wet oat grass as morning drives move quietly from camp.',
    coordinates: '1.4061° S · 35.0169° E',
  },
  {
    imageKey: 'diani-aerial',
    title: 'Coral Reefs of Diani',
    location: 'South Coast, Kenya',
    caption: 'Shallow turquoise shelves inside the barrier reef at slack low tide.',
    coordinates: '4.3167° S · 39.5667° E',
  },
  {
    imageKey: 'kilimanjaro',
    title: 'Above the Cloud Line',
    location: 'Kilimanjaro, Tanzania',
    caption: 'Stepping slowly from mossy heather onto crisp volcanic scree near dawn.',
    coordinates: '3.0674° S · 37.3556° E',
  },
  {
    imageKey: 'mombasa-dhow',
    title: 'Late Wind Off Mombasa',
    location: 'Indian Ocean, Kenya',
    caption: 'Hand-stitched canvas sails catching the afternoon trade wind across Tudor Creek.',
    coordinates: '4.0435° S · 39.6682° E',
  },
  {
    imageKey: 'amboseli',
    title: 'Snow Melt in Amboseli',
    location: 'Southern Kenya',
    caption: 'At dawn the basin stays mirror-still before clouds wrap Kilimanjaro.',
    coordinates: '2.6527° S · 37.2606° E',
  },
  {
    imageKey: 'ngorongoro',
    title: 'Caldera Rim Morning',
    location: 'Ngorongoro, Tanzania',
    caption: 'Sunlight clearing the crater wall onto soda lakes and acacia flats.',
    coordinates: '3.1618° S · 35.5877° E',
  },
  {
    imageKey: 'zanzibar',
    title: 'Stone Town Alleys',
    location: 'Zanzibar Archipelago',
    caption: 'Carved timber doors and cool coral-rag corridors above the channel.',
    coordinates: '6.1659° S · 39.2026° E',
  },
];

function clamp01(val: number): number {
  return Math.min(1, Math.max(0, val));
}

export function ParallaxWindowGallery() {
  const { ref: sectionRef, traverseProgress, reducedMotion } =
    useVerticalScrollProgress<HTMLElement>();
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [maxShift, setMaxShift] = useState(0);
  const [manualBias, setManualBias] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const lastTraverseRef = useRef(traverseProgress);

  useEffect(() => {
    const delta = Math.abs(traverseProgress - lastTraverseRef.current);
    lastTraverseRef.current = traverseProgress;
    if (delta > 0.004) {
      setManualBias((prev) => {
        if (prev === 0) return 0;
        const next = prev * Math.max(0, 1 - delta * 5);
        return Math.abs(next) < 0.01 ? 0 : next;
      });
    }
  }, [traverseProgress]);

  useEffect(() => {
    const measure = () => {
      const vp = viewportRef.current;
      const track = trackRef.current;
      if (!vp || !track) return;
      setMaxShift(Math.max(0, track.scrollWidth - vp.clientWidth));
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      if (viewportRef.current) observer.observe(viewportRef.current);
      if (trackRef.current) observer.observe(trackRef.current);
    }
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, []);

  const autoRatio = clamp01((traverseProgress - 0.08) / 0.84);
  const effectiveRatio = reducedMotion
    ? 0
    : clamp01(autoRatio + manualBias);
  const translateX = effectiveRatio * maxShift;
  const imgShiftPct = reducedMotion ? 0 : (0.5 - effectiveRatio) * 12;

  const stepScroll = (dir: -1 | 1) => {
    if (reducedMotion && viewportRef.current) {
      viewportRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
      return;
    }
    setManualBias((prev) => {
      const nextRatio = clamp01(autoRatio + prev + dir * 0.24);
      return nextRatio - autoRatio;
    });
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || maxShift <= 0) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(dx) > 28) {
      stepScroll(dx > 0 ? 1 : -1);
    }
  };

  const slides: LightboxSlide[] = WINDOW_SLIDES.map((s) => ({
    imageKey: s.imageKey,
    title: s.title,
    location: s.location,
    caption: s.caption,
    coordinates: s.coordinates,
  }));

  return (
    <section
      ref={sectionRef}
      aria-labelledby="window-gallery-heading"
      className="relative -mt-6 sm:-mt-8 rounded-t-[1.5rem] sm:rounded-t-[2rem] md:rounded-t-[2.5rem] overflow-hidden bg-[#0E1912] text-[#FFFCF5] py-8 sm:py-12 md:py-16 z-20 shadow-[0_-22px_55px_rgba(0,0,0,0.4)]"
    >
      {/* Blurred crater backdrop behind floating window frames */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <VisualPlate
          imageKey="ngorongoro"
          className="w-full h-full"
          imgClassName="scale-125 blur-3xl opacity-28 saturate-125"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1912]/82 via-[#122117]/68 to-[#0B140E]/92" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-2.5 sm:gap-4 mb-5 sm:mb-7">
          <div className="space-y-0.5 sm:space-y-1.5 max-w-2xl">
            <p className="script-kicker mb-1">
              Through the Lens
            </p>
            <h2
              id="window-gallery-heading"
              className="font-display text-xl sm:text-4xl text-[#FFFCF5] leading-tight"
            >
              Slide across East Africa’s light.
            </h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => stepScroll(-1)}
              aria-label="Slide window gallery left"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center bg-white/[0.08] backdrop-blur-xl text-[#FFFCF5] hover:bg-white/[0.18] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={() => stepScroll(1)}
              aria-label="Slide window gallery right"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center bg-white/[0.08] backdrop-blur-xl text-[#FFFCF5] hover:bg-white/[0.18] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal borderless parallax window strip with lower glass reflection */}
        <div
          ref={viewportRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={
            reducedMotion
              ? 'route-rail-scroll overflow-x-auto pb-5 sm:pb-8'
              : 'overflow-hidden pb-5 sm:pb-8'
          }
        >
          <div
            ref={trackRef}
            className="flex gap-3.5 sm:gap-5 w-max will-change-transform transition-transform duration-150 ease-out"
            style={
              reducedMotion
                ? undefined
                : { transform: `translate3d(${-translateX}px, 0, 0)` }
            }
          >
            {WINDOW_SLIDES.map((slide, idx) => (
              <button
                key={slide.imageKey}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Open ${slide.title} fullscreen`}
                className="group relative shrink-0 w-[56vw] sm:w-[250px] md:w-[280px] aspect-[3/4] rounded-2xl overflow-hidden shadow-[0_24px_55px_rgba(0,0,0,0.52)] card-reflect-subtle text-left cursor-pointer transition-transform duration-300 hover:-translate-y-1"
              >
                <VisualPlate
                  imageKey={slide.imageKey}
                  title={slide.title}
                  className="w-full h-full"
                  imgClassName="will-change-transform"
                  imgStyle={
                    reducedMotion
                      ? undefined
                      : {
                          transform: `scale(1.18) translate3d(${imgShiftPct}%, 0, 0)`,
                        }
                  }
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B140E]/90 via-[#0B140E]/15 to-transparent"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/40 backdrop-blur-md text-[#FFFCF5] opacity-80 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>
                <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4 space-y-0.5">
                  <p className="font-mono text-[9px] sm:text-[10px] text-[#C9A35A] truncate">
                    {String(idx + 1).padStart(2, '0')} · {slide.location}
                  </p>
                  <h3 className="font-display text-base sm:text-xl text-[#FFFCF5] leading-snug">
                    {slide.title}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <PhotoLightbox
        slides={slides}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </section>
  );
}
