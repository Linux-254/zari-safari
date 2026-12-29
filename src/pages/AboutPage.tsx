import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { BrandMark } from '../components/BrandMark';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { TrustList } from '../components/TrustList';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import { GENERAL_FAQS } from '../lib/siteData';
import { useDocumentMeta } from '../lib/useDocumentMeta';
import { buildWhatsappUrl } from '../lib/whatsapp';

export function AboutPage() {
  const { settings, openPlanningDialog } = useSite();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useDocumentMeta(
    "Why Us — Zane Malik's Safari Adventures",
    'Meet Zane Malik’s Safari Adventures in Nyali, Mombasa: local guides, wildlife conservation, small groups, and transparent East Africa trip planning.'
  );

  return (
    <div className="pt-16 sm:pt-20 lg:pt-24 bg-[#0B140E] text-[#F4EFE5]">
      <section className="relative bg-[#0B140E] text-[#FFFCF5] py-8 sm:py-16 md:py-24 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          <VisualPlate
            imageKey="mombasa-dhow"
            eager
            className="w-full h-full"
            imgClassName="animate-ken-burns-slow opacity-55"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B140E]/92 via-[#0B140E]/55 to-[#0B140E]/70"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Why us' }]} />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-8">
            <div className="max-w-3xl space-y-2 sm:space-y-4">
              <h1 className="font-display text-2xl sm:text-5xl md:text-6xl leading-tight">
                Planned directly from Mombasa.
              </h1>
              <p className="text-xs sm:text-base md:text-lg text-[#F4EFE5]/84 leading-relaxed">
                Zane Malik&apos;s Safari Adventures focuses on wildlife safaris,
                Mount Kilimanjaro climbs, Swahili coast days, family holidays,
                and tailored journeys across Kenya, Tanzania, Zanzibar, and
                South Africa.
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-4 sm:gap-5">
              <BrandMark className="h-16 sm:h-28 md:h-32 w-auto shrink-0" />
              <div className="text-xs space-y-1">
                <p className="font-mono text-[#C9A35A]">Office</p>
                <p className="text-[#FFFCF5] max-w-[220px] leading-snug">
                  {settings.locationText ||
                    'Niaz Court, Off Makongeni Rd, Nyali, Room 04, Mombasa, Kenya'}
                </p>
                <p className="font-mono text-[11px] text-[#F4EFE5]/70">
                  {settings.businessHours || 'Mon–Sat | 8:00 AM–6:00 PM (EAT)'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TrustList />

      {/* FAQ & CTA section over blurred Ngorongoro horizon */}
      <section className="relative -mt-4 sm:-mt-6 rounded-t-[1.5rem] sm:rounded-t-[2rem] overflow-hidden bg-[#0E1912] text-[#F4EFE5] py-10 sm:py-16 md:py-22 shadow-[0_-22px_55px_rgba(0,0,0,0.45)] z-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <VisualPlate
            imageKey="ngorongoro"
            className="w-full h-full"
            imgClassName="scale-125 blur-3xl opacity-24 saturate-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E1912]/84 via-[#122218]/76 to-[#0B140E]/96" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8">
          <div className="space-y-1.5 sm:space-y-2.5 mb-6 sm:mb-10">
            <p className="script-kicker mb-1">
              Practical questions
            </p>
            <h2 className="font-display text-2xl sm:text-4xl text-[#FFFCF5]">
              Before you message us
            </h2>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            {GENERAL_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="glass-surface rounded-2xl px-4 sm:px-6 transition-colors"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-3.5 sm:py-5 flex items-center justify-between gap-3 sm:gap-4 text-left min-h-[48px] sm:min-h-[56px] cursor-pointer"
                  >
                    <span className="font-display text-base sm:text-xl text-[#FFFCF5]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#C9A35A] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <div className="pb-4 sm:pb-5 pr-4 sm:pr-8 text-xs sm:text-base leading-relaxed text-[#F4EFE5]/78">
                      {faq.answer}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="mt-8 sm:mt-12 rounded-2xl glass-surface text-[#FFFCF5] p-5 sm:p-8 md:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
            <div className="space-y-1.5 sm:space-y-2 max-w-md">
              <h3 className="font-display text-xl sm:text-2xl">Ready to talk through dates?</h3>
              <p className="text-xs sm:text-sm text-[#F4EFE5]/78">
                {settings.responsePromise}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => openPlanningDialog('General trip planning')}
                className="inline-flex items-center gap-2 min-h-[42px] sm:min-h-[44px] px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#C9A35A] transition-colors cursor-pointer"
              >
                Open planner
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <a
                href={buildWhatsappUrl({ whatsappNumber: settings.whatsappNumber })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[42px] sm:min-h-[44px] px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-white/[0.1] backdrop-blur-xl text-[#FFFCF5] text-xs sm:text-sm font-medium hover:bg-white/[0.2] transition-colors"
              >
                WhatsApp directly
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
