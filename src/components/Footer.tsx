import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { buildWhatsappUrl } from '../lib/whatsapp';
import { BrandMark } from './BrandMark';
import { VisualPlate } from './VisualPlate';

export function Footer() {
  const { settings } = useSite();
  const whatsappUrl = buildWhatsappUrl({
    whatsappNumber: settings.whatsappNumber,
  });

  return (
    <footer className="relative overflow-hidden bg-[#0A130D] text-[#F4EFE5]">
      {/* Soft blurred coastal backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <VisualPlate
          imageKey="mombasa-dhow"
          className="w-full h-full"
          imgClassName="scale-125 blur-3xl opacity-16"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A130D]/88 via-[#0E1A12]/86 to-[#070E09]/96" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-14 md:py-18">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 pb-8 sm:pb-12 border-b border-white/8">
          <div className="md:col-span-5 space-y-3.5 sm:space-y-5">
            <Link
              to="/"
              className="inline-flex items-center gap-3 sm:gap-4 text-[#FFFCF5]"
            >
              <BrandMark className="h-14 sm:h-24 md:h-28 w-auto shrink-0 transition-transform duration-300 hover:scale-[1.03]" />
              <span className="font-display text-lg sm:text-2xl font-medium leading-tight">
                Zane Malik&apos;s Safari Adventures
              </span>
            </Link>
            <p className="text-xs sm:text-sm leading-relaxed text-[#F4EFE5]/74 max-w-sm">
              Wildlife safaris, Mount Kilimanjaro expeditions, Indian Ocean dhow
              cruises, and tailor-made journeys across Kenya, Tanzania, Zanzibar,
              and South Africa.
            </p>
            {settings.tiktokUrl ? (
              <div className="pt-0.5 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] sm:min-h-[42px] px-4 sm:px-5 py-2 rounded-full bg-white/[0.08] backdrop-blur-xl text-[#F4EFE5] text-xs sm:text-sm font-medium hover:bg-white/[0.16] transition-colors"
                >
                  TikTok
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-6 md:contents">
            <div className="md:col-span-2 space-y-2.5 sm:space-y-4">
              <h2 className="font-mono text-xs tracking-wider text-[#C9A35A]">
                Explore
              </h2>
              <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-[#F4EFE5]/80">
                <li>
                  <Link to="/tours" className="hover:text-[#FFFCF5] transition-colors">
                    Journeys
                  </Link>
                </li>
                <li>
                  <Link
                    to="/destinations"
                    className="hover:text-[#FFFCF5] transition-colors"
                  >
                    Places
                  </Link>
                </li>
                <li>
                  <Link to="/scrapbook" className="hover:text-[#FFFCF5] transition-colors">
                    Client scrapbook
                  </Link>
                </li>
                <li>
                  <Link to="/stories" className="hover:text-[#FFFCF5] transition-colors">
                    Field stories
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-[#FFFCF5] transition-colors">
                    Why us
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5 sm:space-y-4">
              <h2 className="font-mono text-xs tracking-wider text-[#C9A35A]">
                Plan
              </h2>
              <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-[#F4EFE5]/80">
                <li>
                  <Link
                    to="/#trip-finder"
                    className="hover:text-[#FFFCF5] transition-colors"
                  >
                    Trip finder
                  </Link>
                </li>
                <li>
                  <Link to="/quote" className="hover:text-[#FFFCF5] transition-colors">
                    Request a quote
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-[#FFFCF5] transition-colors">
                    Safari team desk
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 sm:space-y-4">
            <h2 className="font-mono text-xs tracking-wider text-[#C9A35A]">
              Contact
            </h2>
            <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-[#F4EFE5]/80">
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono tabular-nums hover:text-[#FFFCF5] transition-colors"
                >
                  {settings.whatsappNumber}
                </a>
              </li>
              {settings.email ? (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-[#FFFCF5] transition-colors break-all"
                  >
                    {settings.email}
                  </a>
                </li>
              ) : null}
              <li className="text-[#F4EFE5]/70 leading-relaxed">
                {settings.locationText ||
                  'Niaz Court, Off Makongeni Rd, Nyali, Room 04, Mombasa, Kenya'}
              </li>
              {settings.businessHours ? (
                <li className="font-mono text-[11px] sm:text-xs text-[#F4EFE5]/60">
                  {settings.businessHours}
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 text-xs text-[#F4EFE5]/60">
          <p>
            © {new Date().getFullYear()} Zane Malik&apos;s Safari Adventures. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5 sm:gap-6">
            <Link to="/privacy" className="hover:text-[#F4EFE5] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#F4EFE5] transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
