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
          imgClassName="scale-125 blur-3xl opacity-58 saturate-130"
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

        {/* Same-tone frosted glass cards with subtle blurred photo depth underneath */}
        <div
          className={`flex overflow-x-auto route-rail-scroll snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5 sm:overflow-visible reveal-stagger ${
            visible ? 'is-visible' : ''
          }`}
        >
          {TRUST_PILLARS.map((pillar, idx) => (
            <div
              key={pillar.index}
              className="relative overflow-hidden w-[74vw] shrink-0 snap-start sm:w-auto glass-surface glass-surface-interactive rounded-2xl p-4 sm:p-6 space-y-2 sm:space-y-2.5"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                <VisualPlate
                  imageKey={PILLAR_BACKGROUNDS[idx % PILLAR_BACKGROUNDS.length]}
                  className="w-full h-full"
                  imgClassName="scale-125 blur-2xl opacity-32 saturate-125"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#132419]/58 via-[#102016]/52 to-[#0B140E]/68" />
              </div>

              <span className="relative z-10 font-mono text-[11px] sm:text-xs text-[#C9A35A] tracking-wider tabular-nums block">
                {pillar.index}
              </span>
              <h3 className="relative z-10 font-display text-base sm:text-xl text-[#FFFCF5]">
                {pillar.title}
              </h3>
              <p className="relative z-10 text-xs sm:text-sm leading-relaxed text-[#F4EFE5]/84">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
