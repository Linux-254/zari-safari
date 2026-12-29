import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { useVerticalScrollProgress } from '../lib/useVerticalScrollProgress';
import { VisualPlate } from './VisualPlate';

export function DestinationRail() {
  const { destinations } = useSite();
  const [stickyTop, setStickyTop] = useState(80);
  const [stickyViewportH, setStickyViewportH] = useState(640);
  const [maxShift, setMaxShift] = useState(0);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const { ref: sectionRef, pinProgress, reducedMotion } =
    useVerticalScrollProgress<HTMLElement>(stickyTop);

  const railPlaces = destinations.filter((d) => d.featuredInRail);
  const supportingPlaces = destinations.filter((d) => !d.featuredInRail);

  useEffect(() => {
    const updateMetrics = () => {
      const w = window.innerWidth;
      setIsMobileViewport(w < 640);
      const headerH = w >= 1024 ? 96 : w >= 640 ? 80 : 64;
      setStickyTop(headerH);
      setStickyViewportH(Math.max(400, window.innerHeight - headerH));

      if (viewportRef.current && trackRef.current) {
        const shift = Math.max(
          0,
          trackRef.current.scrollWidth - viewportRef.current.clientWidth
        );
        setMaxShift(shift);
      }
    };

    updateMetrics();
    window.addEventListener('resize', updateMetrics, { passive: true });
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateMetrics);
      if (viewportRef.current) observer.observe(viewportRef.current);
      if (trackRef.current) observer.observe(trackRef.current);
    }
    return () => {
      window.removeEventListener('resize', updateMetrics);
      observer?.disconnect();
    };
  }, [railPlaces.length]);

  const pinScrollSpan = !reducedMotion && maxShift > 0
    ? isMobileViewport
      ? Math.min(460, Math.max(220, Math.round(maxShift * 0.28)))
      : Math.min(760, Math.max(280, Math.round(maxShift * 0.42)))
    : 0;

  const nudgeVerticalScroll = (direction: -1 | 1) => {
    if (reducedMotion && viewportRef.current) {
      viewportRef.current.scrollBy({ left: direction * 260, behavior: 'smooth' });
      return;
    }
    const step = Math.max(150, Math.round(pinScrollSpan * 0.34));
    window.scrollBy({ top: direction * step, behavior: 'smooth' });
  };

  const translateX = reducedMotion ? 0 : pinProgress * maxShift;
  const innerPhotoShift = reducedMotion ? 0 : (0.5 - pinProgress) * 10;

  return (
    <section
      id="sectionPin"
      ref={sectionRef}
      aria-labelledby="destination-rail-heading"
      style={
        pinScrollSpan > 0
          ? { height: `${stickyViewportH + pinScrollSpan}px` }
          : undefined
      }
      className="relative -mt-6 sm:-mt-8 rounded-t-[1.5rem] sm:rounded-t-[2rem] md:rounded-t-[2.5rem] bg-[#0B140E] text-[#F4EFE5] z-20 shadow-[0_-24px_60px_rgba(0,0,0,0.45)]"
    >
      <div
        className={
          pinScrollSpan > 0
            ? 'sticky top-16 sm:top-20 lg:top-24 min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-5rem)] lg:min-h-[calc(100svh-6rem)] overflow-hidden flex flex-col justify-center py-4 sm:py-6 md:py-8'
            : 'relative overflow-hidden py-8 sm:py-10 md:py-12'
        }
      >
        {/* Blurred coastal horizon & matching frosted wash */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <VisualPlate
            imageKey="diani-aerial"
            className="w-full h-full"
            imgClassName="scale-115 blur-xl opacity-48 saturate-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0D1A12]/66 via-[#132419]/46 to-[#0B140E]/78" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-2.5 sm:gap-4 mb-4 sm:mb-6">
            <div className="space-y-0.5 sm:space-y-1.5 max-w-2xl">
              <p className="script-kicker mb-1">
                Mapped Places
              </p>
              <h2
                id="destination-rail-heading"
                className="font-display text-xl sm:text-4xl text-[#FFFCF5] leading-tight"
              >
                Savanna, peaks, and coral tide lines.
              </h2>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => nudgeVerticalScroll(-1)}
                aria-label="Step back along places track"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center bg-[#15281C]/58 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,252,245,0.14)] text-[#FFFCF5] hover:bg-[#1E3627]/78 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                onClick={() => nudgeVerticalScroll(1)}
                aria-label="Step forward along places track"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center bg-[#15281C]/58 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,252,245,0.14)] text-[#FFFCF5] hover:bg-[#1E3627]/78 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <Link
                to="/destinations"
                className="ml-0.5 sm:ml-1 inline-flex items-center gap-1.5 min-h-[34px] sm:min-h-[36px] px-3 sm:px-4 rounded-full bg-[#15281C]/58 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,252,245,0.14)] text-[11px] sm:text-xs font-medium text-[#FFFCF5] hover:bg-[#FFFCF5] hover:text-[#0B140E] transition-colors whitespace-nowrap"
              >
                All {destinations.length} places
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Borderless smoked glass destination cards with bottom floor reflection */}
        <div
          ref={viewportRef}
          role="region"
          aria-label="Featured destinations scroll track"
          className={
            reducedMotion
              ? 'relative z-10 route-rail-scroll overflow-x-auto pb-5 sm:pb-8'
              : 'relative z-10 overflow-hidden pb-5 sm:pb-8'
          }
        >
          <div
            ref={trackRef}
            className="flex gap-3 sm:gap-4 px-4 sm:px-8 w-max will-change-transform"
            style={
              reducedMotion
                ? undefined
                : { transform: `translate3d(${-translateX}px, 0, 0)` }
            }
          >
            {railPlaces.map((place) => (
              <Link
                key={place.id}
                to={`/destinations/${place.slug}`}
                className="group shrink-0 w-[54vw] sm:w-[238px] lg:w-[258px] rounded-2xl overflow-hidden glass-surface glass-surface-interactive card-reflect-subtle hover:-translate-y-1 flex flex-col"
              >
                <div className="aspect-[16/9] overflow-hidden relative">
                  <VisualPlate
                    imageKey={place.imageKey}
                    imageUrl={place.coverImageUrl}
                    title={place.name}
                    className="w-full h-full"
                    imgClassName="will-change-transform"
                    imgStyle={
                      reducedMotion
                        ? undefined
                        : {
                            transform: `scale(1.14) translate3d(${innerPhotoShift}%, 0, 0)`,
                          }
                    }
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0B140E]/60 to-transparent"
                  />
                </div>
                <div className="p-3 sm:p-3.5 flex flex-col flex-1 justify-between gap-1">
                  <div className="space-y-0.5">
                    <p className="flex items-center justify-between gap-2 min-w-0">
                      <span className="font-journal text-base sm:text-[17px] font-semibold text-[#E5BE73] leading-none truncate">
                        {place.country}
                      </span>
                      <span className="font-coast text-[10px] tracking-[0.06em] uppercase text-[#8DA58A] truncate shrink-0">
                        {place.region}
                      </span>
                    </p>
                    <h3 className="font-display text-base sm:text-lg text-[#FFFCF5] leading-snug">
                      {place.name}
                    </h3>
                    <p className="font-coast text-[11px] sm:text-xs leading-relaxed text-[#F4EFE5]/74 line-clamp-2">
                      {place.summary}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Borderless supporting directory */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-8">
          <div className="pt-1 sm:pt-2 flex items-center gap-x-4 sm:gap-x-6 gap-y-2 overflow-x-auto route-rail-scroll sm:flex-wrap pb-1 sm:pb-0">
            <span className="font-mono text-[11px] text-[#C9A35A] whitespace-nowrap shrink-0">
              Also on our route map:
            </span>
            {supportingPlaces.map((place) => (
              <Link
                key={place.id}
                to={`/destinations/${place.slug}`}
                className="text-xs sm:text-sm text-[#F4EFE5]/80 hover:text-[#C9A35A] transition-colors whitespace-nowrap shrink-0"
              >
                {place.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
