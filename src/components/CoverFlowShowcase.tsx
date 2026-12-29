import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TouchEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tour } from '../lib/types';
import { formatSafariPrice } from '../lib/currency';
import { useSite } from '../context/SiteContext';
import { useVerticalScrollProgress } from '../lib/useVerticalScrollProgress';
import { VisualPlate } from './VisualPlate';

interface CoverFlowShowcaseProps {
  tours: Tour[];
  totalCount: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function CoverFlowShowcase({ tours, totalCount }: CoverFlowShowcaseProps) {
  const navigate = useNavigate();
  const { currency } = useSite();
  const [stickyTop, setStickyTop] = useState(80);
  const [stickyViewportH, setStickyViewportH] = useState(640);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState(960);
  const touchStartX = useRef<number | null>(null);

  const flowTours = tours.slice(0, 8);
  const maxIdx = Math.max(0, flowTours.length - 1);

  const { ref: sectionRef, pinProgress, reducedMotion } =
    useVerticalScrollProgress<HTMLElement>(stickyTop);

  useEffect(() => {
    const updateMetrics = () => {
      const w = window.innerWidth;
      const headerH = w >= 1024 ? 96 : w >= 640 ? 80 : 64;
      setStickyTop(headerH);
      setStickyViewportH(Math.max(410, window.innerHeight - headerH));
      if (stageRef.current) {
        setStageWidth(stageRef.current.clientWidth || w);
      }
    };

    updateMetrics();
    window.addEventListener('resize', updateMetrics, { passive: true });
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && stageRef.current) {
      observer = new ResizeObserver(updateMetrics);
      observer.observe(stageRef.current);
    }
    return () => {
      window.removeEventListener('resize', updateMetrics);
      observer?.disconnect();
    };
  }, []);

  if (flowTours.length === 0) return null;

  const isCompact = stageWidth < 640;

  const pinScrollSpan =
    !reducedMotion && maxIdx > 0
      ? isCompact
        ? Math.min(430, Math.max(250, maxIdx * 56))
        : Math.min(760, Math.max(440, maxIdx * 105))
      : 0;

  const focusFloat = reducedMotion
    ? Math.min(1, maxIdx)
    : clamp(pinProgress, 0, 1) * maxIdx;
  const activeIndex = clamp(Math.round(focusFloat), 0, maxIdx);
  const activeTour = flowTours[activeIndex] ?? flowTours[0];

  const scrollToCover = (targetIdx: number) => {
    const clampedIdx = clamp(targetIdx, 0, maxIdx);
    const el = sectionRef.current;
    if (!el || pinScrollSpan <= 0 || maxIdx === 0) return;

    const sectionTopDoc = window.scrollY + el.getBoundingClientRect().top;
    const pinStartDoc = sectionTopDoc - stickyTop;
    const targetProgress = clampedIdx / maxIdx;
    const targetScrollY = pinStartDoc + targetProgress * pinScrollSpan;

    window.scrollTo({
      top: Math.max(0, Math.round(targetScrollY)),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(dx) > 28) {
      scrollToCover(activeIndex + (dx > 0 ? 1 : -1));
    }
  };

  const cardWidth = isCompact ? Math.min(184, Math.round(stageWidth * 0.50)) : 264;
  const stepGap = isCompact ? Math.round(cardWidth * 0.58) : 188;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="journeys-heading"
      style={
        pinScrollSpan > 0
          ? { height: `${stickyViewportH + pinScrollSpan}px` }
          : undefined
      }
      className="relative -mt-6 sm:-mt-8 rounded-t-[1.5rem] sm:rounded-t-[2rem] md:rounded-t-[2.5rem] bg-[#0B140E] text-[#FFFCF5] z-20 shadow-[0_-24px_60px_rgba(0,0,0,0.45)]"
    >
      <div
        className={
          pinScrollSpan > 0
            ? 'sticky top-16 sm:top-20 lg:top-24 min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-5rem)] lg:min-h-[calc(100svh-6rem)] overflow-hidden flex flex-col justify-between py-4 sm:py-8'
            : 'relative overflow-hidden py-9 md:py-16'
        }
      >
        {/* Blurred atmospheric backdrop shifting with centered route + matching frosted wash */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {activeTour ? (
            <VisualPlate
              imageKey={activeTour.imageKey}
              imageUrl={activeTour.coverImageUrl}
              className="w-full h-full"
              imgClassName="scale-125 blur-3xl opacity-62 saturate-135 transition-opacity duration-500"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0D1A12]/62 via-[#132419]/42 to-[#0B140E]/76" />
          <div className="absolute inset-x-0 bottom-20 h-36 bg-[radial-gradient(ellipse_at_center,rgba(201,163,90,0.16)_0%,transparent_68%)]" />
        </div>

        {/* Minimalist header */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-2.5 sm:gap-3">
            <div className="space-y-0.5 sm:space-y-1 max-w-xl">
              <p className="script-kicker mb-1">
                Featured Experiences
              </p>
              <h2
                id="journeys-heading"
                className="font-display text-xl sm:text-4xl text-[#FFFCF5] leading-tight"
              >
                Journeys in motion.
              </h2>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollToCover(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous journey cover"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center bg-[#15281C]/58 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,252,245,0.14)] text-[#FFFCF5] hover:bg-[#1E3627]/78 disabled:opacity-25 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToCover(activeIndex + 1)}
                disabled={activeIndex >= maxIdx}
                aria-label="Next journey cover"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center bg-[#15281C]/58 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,252,245,0.14)] text-[#FFFCF5] hover:bg-[#1E3627]/78 disabled:opacity-25 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <Link
                to="/tours"
                className="ml-0.5 sm:ml-1 inline-flex items-center gap-1.5 min-h-[34px] sm:min-h-[36px] px-3 sm:px-4 rounded-full bg-[#15281C]/58 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,252,245,0.14)] text-[11px] sm:text-xs font-medium text-[#FFFCF5] hover:bg-[#FFFCF5] hover:text-[#0B140E] transition-colors whitespace-nowrap"
              >
                All {totalCount} routes
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Borderless 3D Cover Flow Stage floating in blurred light with floor reflection */}
        <div
          ref={stageRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          aria-label="Scroll-driven Cover Flow route showcase"
          className="relative z-10 h-[230px] sm:h-[335px] md:h-[360px] w-full flex items-center justify-center overflow-hidden select-none my-auto"
          style={{ perspective: '1150px' }}
        >
          {flowTours.map((tour, idx) => {
            const delta = idx - focusFloat;
            const absDelta = Math.abs(delta);
            if (absDelta > 4.2) return null;

            const rotateY = clamp(-delta * 26, -44, 44);
            const translateX =
              delta * stepGap + Math.sign(delta) * Math.min(28, absDelta * 18);
            const translateZ = -Math.min(190, absDelta * 78);
            const scale = Math.max(0.72, 1 - absDelta * 0.12);
            const opacity = Math.max(0.24, 1 - absDelta * 0.24);
            const zIndex = Math.round(50 - absDelta * 10);
            const isCentered = idx === activeIndex;

            return (
              <button
                key={tour.id}
                type="button"
                onClick={() => {
                  if (isCentered) {
                    navigate(`/tours/${tour.slug}`);
                  } else {
                    scrollToCover(idx);
                  }
                }}
                aria-label={
                  isCentered
                    ? `Open ${tour.name}`
                    : `Focus ${tour.name} in Cover Flow`
                }
                style={{
                  width: `${cardWidth}px`,
                  zIndex,
                  opacity,
                  transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  transformStyle: 'preserve-3d',
                }}
                className="coverflow-reflect absolute aspect-square rounded-2xl overflow-hidden shadow-[0_26px_55px_rgba(0,0,0,0.62)] text-left cursor-pointer will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A35A]"
              >
                <VisualPlate
                  imageKey={tour.imageKey}
                  imageUrl={tour.coverImageUrl}
                  title={tour.name}
                  className="w-full h-full"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B140E]/90 via-[#0B140E]/18 to-transparent"
                />
                <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4">
                  <p className="font-mono text-[9px] sm:text-[10px] text-[#C9A35A] truncate">
                    {tour.offeringTag || tour.category} · {tour.duration}
                  </p>
                  <p className="font-display text-sm sm:text-xl text-[#FFFCF5] leading-snug line-clamp-2 mt-0.5">
                    {tour.name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean borderless route readout */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-8">
          {activeTour ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 pt-1 sm:pt-2">
              <div className="min-w-0">
                <p className="font-mono text-[10px] sm:text-[11px] text-[#C9A35A] tabular-nums truncate">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(flowTours.length).padStart(2, '0')} · {activeTour.location}
                </p>
                <p className="text-xs sm:text-sm text-[#F4EFE5]/82 truncate mt-0.5 max-w-xl">
                  {activeTour.summary}
                </p>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
                <span className="font-mono text-[11px] sm:text-xs text-[#F4EFE5]/90 tabular-nums">
                  {formatSafariPrice(
                    activeTour.price,
                    currency,
                    activeTour.priceUnit
                  )}
                </span>
                <Link
                  to={`/tours/${activeTour.slug}`}
                  className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-[38px] px-4 sm:px-5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs font-semibold hover:bg-[#C9A35A] transition-colors whitespace-nowrap"
                >
                  Open route
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
