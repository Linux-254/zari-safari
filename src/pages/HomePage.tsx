import { ArrowUpRight } from 'lucide-react';
import { CoverFlowShowcase } from '../components/CoverFlowShowcase';
import { DestinationRail } from '../components/DestinationRail';
import { Hero } from '../components/Hero';
import { TrustList } from '../components/TrustList';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import { useDocumentMeta } from '../lib/useDocumentMeta';
import { useParallax } from '../lib/useParallax';
import { useScrollReveal } from '../lib/useScrollReveal';
import { buildWhatsappUrl } from '../lib/whatsapp';

export function HomePage() {
  const { tours, settings, openPlanningDialog } = useSite();
  const ctaReveal = useScrollReveal<HTMLElement>();
  const { ref: ctaParallaxRef, offsetY: ctaOffsetY } = useParallax(28);

  useDocumentMeta(
    "Zane Malik's Safari Adventures — Kenya & East Africa Travel",
    'Explore Kenya and East Africa across wildlife safaris, mountain treks, coastal tours, and tailor-made planning. Choose a feeling, discover a route, and plan directly on WhatsApp.'
  );

  const featuredTours = tours.filter((t) => t.featured);
  const deckTours = featuredTours.length >= 4 ? featuredTours : tours;
  const directWhatsappUrl = buildWhatsappUrl({
    whatsappNumber: settings.whatsappNumber,
  });

  return (
    <>
      <Hero />
      <CoverFlowShowcase tours={deckTours} totalCount={tours.length} />
      <DestinationRail />
      <TrustList />

      {/* Compact Final Planning & Quote Band */}
      <section
        id="trip-finder"
        ref={(el) => {
          ctaReveal.ref.current = el;
          ctaParallaxRef.current = el as HTMLDivElement | null;
        }}
        aria-labelledby="closing-cta-heading"
        className={`relative overflow-hidden bg-[#0B140E] text-[#FFFCF5] py-10 sm:py-14 md:py-18 scroll-mt-24 reveal-section ${
          ctaReveal.visible ? 'is-visible' : ''
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute -inset-y-12 inset-x-0"
          style={{ transform: `translate3d(0, ${ctaOffsetY}px, 0)` }}
        >
          <VisualPlate
            imageKey="serengeti"
            className="w-full h-full"
            imgClassName="animate-ken-burns-slow opacity-45"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B140E]/92 via-[#0B140E]/68 to-[#0B140E]/82"
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-3 sm:space-y-4">
          <h2
            id="closing-cta-heading"
            className="font-display text-2xl sm:text-4xl md:text-[2.75rem] text-[#FFFCF5] leading-[1.08]"
          >
            Tell us when you want to travel. We will shape the road with you.
          </h2>
          <p className="text-xs sm:text-base text-[#F4EFE5]/84 max-w-xl mx-auto leading-relaxed">
            {settings.responsePromise ||
              'We read every message personally and aim to reply within one business day on WhatsApp or email.'}
          </p>
          <div className="pt-1 sm:pt-2 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => openPlanningDialog('Custom East Africa Safari')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] sm:min-h-[46px] px-5 sm:px-7 py-2 sm:py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#C9A35A] transition-colors cursor-pointer"
            >
              Open quick planner
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <a
              href={directWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[42px] sm:min-h-[46px] px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-white/[0.12] backdrop-blur-2xl text-[#FFFCF5] text-xs sm:text-sm font-medium hover:bg-white/[0.22] transition-colors"
            >
              WhatsApp {settings.whatsappNumber}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
