import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TRUST_PILLARS } from '../lib/siteData';
import { ImageKey } from '../lib/types';
import { useScrollReveal } from '../lib/useScrollReveal';
import { VisualPlate } from './VisualPlate';

const PILLAR_BACKGROUNDS: ImageKey[] = [
  'amboseli',
  'mara-lion',
  'mombasa-dhow',
  'zanzibar',
];

export function TrustList() {
  const { ref, visible } = useScrollReveal<HTMLElement>();

  return (
    <section
      ref={ref}
      aria-labelledby="trust-list-heading"
      className={`relative -mt-6 sm:-mt-8 rounded-t-[1.5rem] sm:rounded-t-[2rem] md:rounded-t-[2.5rem] overflow-hidden bg-[#0E1912] text-[#F4EFE5] py-10 sm:py-14 md:py-18 z-30 shadow-[0_-24px_60px_rgba(0,0,0,0.45)] reveal-section ${
        visible ? 'is-visible' : ''
      }`}
    >
      {/* Luminous blurred Amboseli background synchronized with same-tone frosted glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <VisualPlate
          imageKey="amboseli"
          className="w-full h-full"
          imgClassName="scale-115 blur-xl opacity-54 saturate-125"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D1A12]/62 via-[#14261A]/44 to-[#0B140E]/78" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 mb-5 sm:mb-9">
          <div className="space-y-1 sm:space-y-1.5 max-w-2xl">
            <p className="script-kicker mb-1">
              Why travel with us
            </p>
            <h2
              id="trust-list-heading"
              className="font-display text-xl sm:text-4xl text-[#FFFCF5] leading-tight"
            >
              Built on plain logistics and local ground knowledge.
            </h2>
          </div>
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-[#F4EFE5] hover:text-[#C9A35A] transition-colors shrink-0 group"
          >
            How we plan trips
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Asymmetric editorial bento layout: each pillar uses a distinct visual placement */}
        <div
          className={`grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 reveal-stagger ${
            visible ? 'is-visible' : ''
          }`}
        >
          {TRUST_PILLARS.map((pillar, idx) => {
            const bgKey = PILLAR_BACKGROUNDS[idx % PILLAR_BACKGROUNDS.length];

            // Pillar 01: Wide card, sharp framed image on the LEFT
            if (idx === 0) {
              return (
                <article
                  key={pillar.index}
                  className="md:col-span-7 glass-surface glass-surface-interactive rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5 relative aspect-[16/10] sm:aspect-auto sm:min-h-[210px] overflow-hidden">
                    <VisualPlate
                      imageKey={bgKey}
                      className="w-full h-full"
                      imgClassName="transition-transform duration-500 ease-out hover:scale-[1.04]"
                    />
                  </div>
                  <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-center space-y-2">
                    <span className="font-mono text-[11px] text-[#C9A35A] tracking-wider tabular-nums">
                      {pillar.index}
                    </span>
                    <h3 className="font-display text-lg sm:text-2xl text-[#FFFCF5] leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#F4EFE5]/84">
                      {pillar.description}
                    </p>
                  </div>
                </article>
              );
            }

            // Pillar 02: Compact card, visual placed on TOP
            if (idx === 1) {
              return (
                <article
                  key={pillar.index}
                  className="md:col-span-5 glass-surface glass-surface-interactive rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="relative h-32 sm:h-36 overflow-hidden">
                    <VisualPlate
                      imageKey={bgKey}
                      className="w-full h-full"
                      imgClassName="transition-transform duration-500 ease-out hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-5 sm:p-6 space-y-1.5 flex-1">
                    <span className="font-mono text-[11px] text-[#C9A35A] tracking-wider tabular-nums">
                      {pillar.index}
                    </span>
                    <h3 className="font-display text-lg sm:text-xl text-[#FFFCF5] leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#F4EFE5]/84">
                      {pillar.description}
                    </p>
                  </div>
                </article>
              );
            }

            // Pillar 03: Compact card, text first with visual anchored at the BOTTOM
            if (idx === 2) {
              return (
                <article
                  key={pillar.index}
                  className="md:col-span-5 glass-surface glass-surface-interactive rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-5 sm:p-6 space-y-1.5">
                    <span className="font-mono text-[11px] text-[#C9A35A] tracking-wider tabular-nums">
                      {pillar.index}
                    </span>
                    <h3 className="font-display text-lg sm:text-xl text-[#FFFCF5] leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#F4EFE5]/84">
                      {pillar.description}
                    </p>
                  </div>
                  <div className="px-4 pb-4">
                    <div className="relative h-28 sm:h-32 rounded-xl overflow-hidden">
                      <VisualPlate
                        imageKey={bgKey}
                        className="w-full h-full"
                        imgClassName="transition-transform duration-500 ease-out hover:scale-[1.04]"
                      />
                    </div>
                  </div>
                </article>
              );
            }

            // Pillar 04: Wide card, reversed split with visual placed on the RIGHT
            return (
              <article
                key={pillar.index}
                className="md:col-span-7 glass-surface glass-surface-interactive rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12"
              >
                <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-center space-y-2 order-2 sm:order-1">
                  <span className="font-mono text-[11px] text-[#C9A35A] tracking-wider tabular-nums">
                    {pillar.index}
                  </span>
                  <h3 className="font-display text-lg sm:text-2xl text-[#FFFCF5] leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#F4EFE5]/84">
                    {pillar.description}
                  </p>
                </div>
                <div className="sm:col-span-5 relative aspect-[16/10] sm:aspect-auto sm:min-h-[210px] overflow-hidden order-1 sm:order-2">
                  <VisualPlate
                    imageKey={bgKey}
                    className="w-full h-full"
                    imgClassName="transition-transform duration-500 ease-out hover:scale-[1.04]"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
