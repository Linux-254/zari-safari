import { ArrowLeft, ArrowRight, Clock, Compass, Users } from 'lucide-react';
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
            ? 'sticky top-16 sm:top-20 lg:top-24 min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-5rem)] lg:min-h-[calc(100svh-6rem)] overflow-hidden flex flex-col justify-start gap-4 sm:gap-5 pt-4 sm:pt-7 pb-14 sm:pb-20 md:pb-24'
            : 'relative overflow-hidden flex flex-col gap-5 py-9 pb-14 md:py-16 md:pb-20'
        }
      >
        {/* Blurred atmospheric backdrop shifting with centered route + matching frosted wash */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {activeTour ? (
            <VisualPlate
              imageKey={activeTour.imageKey}
              imageUrl={activeTour.coverImageUrl}
              className="w-full h-full"
              imgClassName="scale-115 blur-xl opacity-58 saturate-130 transition-opacity duration-500"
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
          className="relative z-10 h-[220px] sm:h-[296px] md:h-[318px] w-full flex items-center justify-center overflow-hidden select-none"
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
                  <p className="flex items-center gap-1.5 min-w-0 truncate mb-0.5">
                    <span className="font-script text-[11px] sm:text-[13.5px] text-[#E5BE73] tracking-[0.015em] leading-none truncate">
                      {tour.offeringTag || tour.category}
                    </span>
                    <span aria-hidden="true" className="text-[#F4EFE5]/45 text-[10px]">
                      ·
                    </span>
                    <span className="font-sans text-[10px] sm:text-[11px] font-medium text-[#FBF7EE]/88 tabular-nums shrink-0">
                      {tour.duration}
                    </span>
                  </p>
                  <p className="font-display text-sm sm:text-xl text-[#FFFCF5] leading-snug line-clamp-2 mt-0.5">
                    {tour.name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Elevated frosted smoked-glass route readout */}
        <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-8 -mt-1 sm:-mt-2">
          {activeTour ? (
            <div className="glass-surface rounded-2xl px-4 sm:px-6 py-3.5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-5">
              <div className="min-w-0 space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-script text-sm sm:text-base text-[#E5BE73] leading-none">
                    {activeTour.location}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 font-sans text-[11px] font-medium text-[#FBF7EE]/85 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#C9A35A]" aria-hidden="true" />
                    {activeTour.duration}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 font-sans text-[11px] font-medium text-[#FBF7EE]/85 tabular-nums">
                    <Users className="w-3.5 h-3.5 text-[#C9A35A]" aria-hidden="true" />
                    {activeTour.groupSize}
                  </span>
                  {activeTour.difficulty ? (
                    <span className="hidden md:inline-flex items-center gap-1 font-sans text-[11px] font-medium text-[#FBF7EE]/78">
                      <Compass className="w-3.5 h-3.5 text-[#8DA58A]" aria-hidden="true" />
                      {activeTour.difficulty}
                    </span>
                  ) : null}
                </div>
                <p className="font-editorial text-xs sm:text-[14px] text-[#FBF7EE]/88 line-clamp-2 lg:line-clamp-1 max-w-2xl leading-relaxed">
                  {activeTour.summary}
                </p>
                <div className="flex sm:hidden flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#FBF7EE]/84 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#C9A35A]" aria-hidden="true" />
                    {activeTour.duration}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3 h-3 text-[#C9A35A]" aria-hidden="true" />
                    {activeTour.groupSize}
                  </span>
                  {activeTour.difficulty ? (
                    <span className="inline-flex items-center gap-1 text-[#FBF7EE]/72">
                      <Compass className="w-3 h-3 text-[#8DA58A]" aria-hidden="true" />
                      {activeTour.difficulty}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center justify-between lg:justify-end gap-4 sm:gap-5 pt-2.5 lg:pt-0 border-t border-white/10 lg:border-t-0 shrink-0">
                <div className="lg:text-right">
                  <p className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#F4EFE5]/60 leading-none mb-0.5">
                    {activeTour.price ? 'Starting rate' : 'Tailored quote'}
                  </p>
                  <p className="font-price text-base sm:text-xl font-semibold text-[#FFFCF5] leading-tight">
                    {formatSafariPrice(
                      activeTour.price,
                      currency,
                      activeTour.priceUnit
                    )}
                  </p>
                </div>
                <Link
                  to={`/tours/${activeTour.slug}`}
                  className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[42px] px-4 sm:px-5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs font-semibold hover:bg-[#C9A35A] transition-colors whitespace-nowrap"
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
