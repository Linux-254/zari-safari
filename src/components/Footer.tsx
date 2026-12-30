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
  const socialLinks = [
    { label: 'TikTok', url: settings.tiktokUrl },
    { label: 'Instagram', url: settings.instagramUrl },
    { label: 'Facebook', url: settings.facebookUrl },
    { label: 'YouTube', url: settings.youtubeUrl },
    { label: 'X', url: settings.xUrl },
    { label: 'LinkedIn', url: settings.linkedinUrl },
  ].filter((item): item is { label: string; url: string } =>
    Boolean(item.url && /^https:\/\/[^\s]+$/i.test(item.url.trim()))
  );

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

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-7 sm:py-9">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-6 pb-5 sm:pb-6 border-b border-white/8 items-start">
          <div className="sm:col-span-2 lg:col-span-4 space-y-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 sm:gap-3 text-[#FFFCF5]"
            >
              <BrandMark className="h-10 sm:h-12 md:h-14 w-auto shrink-0 transition-transform duration-300 hover:scale-[1.03]" />
              <span className="font-display text-base sm:text-lg font-medium leading-tight">
                Zane Malik&apos;s Safari Adventures
              </span>
            </Link>
            <p className="font-coast text-xs leading-relaxed text-[#F4EFE5]/72 max-w-xs">
              Wildlife safaris, Kilimanjaro treks, dhow cruises, and tailor-made
              journeys across Kenya, Tanzania, Zanzibar, and South Africa.
            </p>
            {socialLinks.length > 0 ? (
              <div className="pt-0.5 flex flex-wrap items-center gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.url.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[32px] px-3 py-1 rounded-full bg-white/[0.08] backdrop-blur-xl font-coast text-xs font-medium text-[#F4EFE5] hover:bg-white/[0.16] transition-colors"
                  >
                    {social.label}
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-6 sm:col-span-2 lg:contents">
            <div className="lg:col-span-2 space-y-2">
              <h2 className="font-journal text-xl font-semibold text-[#E5BE73] leading-none">
                Explore
              </h2>
              <ul className="space-y-1.5 font-coast text-xs sm:text-[13px] text-[#F4EFE5]/80">
                <li>
                  <Link to="/tours" className="hover:text-[#FFFCF5] transition-colors">
                    Journeys
                  </Link>
                </li>
                <li>
                  <Link to="/destinations" className="hover:text-[#FFFCF5] transition-colors">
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

            <div className="lg:col-span-2 space-y-2">
              <h2 className="font-journal text-xl font-semibold text-[#E5BE73] leading-none">
                Plan
              </h2>
              <ul className="space-y-1.5 font-coast text-xs sm:text-[13px] text-[#F4EFE5]/80">
                <li>
                  <Link to="/#trip-finder" className="hover:text-[#FFFCF5] transition-colors">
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

          <div className="sm:col-span-2 lg:col-span-4 space-y-2">
            <h2 className="font-journal text-xl font-semibold text-[#E5BE73] leading-none">
              Contact
            </h2>
            <div className="space-y-1.5 font-coast text-xs sm:text-[13px] text-[#F4EFE5]/80">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-price text-sm font-medium text-[#FFFCF5] hover:text-[#E5BE73] transition-colors"
                >
                  {settings.whatsappNumber}
                </a>
                {settings.email ? (
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-[#FFFCF5] transition-colors break-all"
                  >
                    {settings.email}
                  </a>
                ) : null}
              </div>
              <p className="text-[#F4EFE5]/68 leading-snug">
                {settings.locationText ||
                  'Niaz Court, Off Makongeni Rd, Nyali, Room 04, Mombasa, Kenya'}
              </p>
              {settings.businessHours ? (
                <p className="text-[11px] text-[#8DA58A]">
                  {settings.businessHours}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-coast text-[11px] sm:text-xs text-[#F4EFE5]/58">
          <p>
            © {new Date().getFullYear()} Zane Malik&apos;s Safari Adventures. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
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
