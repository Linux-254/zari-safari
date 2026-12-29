import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { BrandMark } from './BrandMark';

const NAV_ITEMS = [
  { to: '/tours', label: 'Journeys' },
  { to: '/destinations', label: 'Places' },
  { to: '/scrapbook', label: 'Scrapbook' },
  { to: '/stories', label: 'Stories' },
  { to: '/about', label: 'Why us' },
  { to: '/admin', label: 'Desk' },
];

export function SiteHeader() {
  const { settings } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const isHome = location.pathname === '/';

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  const surfaceClass =
    isHome && !scrolled && !mobileOpen
      ? 'bg-gradient-to-b from-[#0B140E]/75 to-transparent'
      : 'bg-[#0B140E]/78 backdrop-blur-2xl shadow-[0_12px_36px_rgba(0,0,0,0.38)]';

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${surfaceClass}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-20 lg:h-24 flex items-center justify-between gap-2.5 md:gap-5 lg:gap-8">
        {/* Zone 1: Official transparent brand logo + full brand name */}
        <Link
          to="/"
          className="flex items-center gap-2 sm:gap-3.5 text-[#FFFCF5] whitespace-nowrap shrink-0 min-h-[44px]"
          aria-label={`${settings.brandName} home`}
        >
          <BrandMark
            className="h-11 sm:h-16 md:h-[72px] lg:h-20 xl:h-[88px] w-auto shrink-0 transition-transform duration-300 hover:scale-[1.03]"
            alt=""
          />
          <span className="font-display text-[13px] sm:text-base md:text-[15px] lg:text-lg xl:text-xl font-medium tracking-tight whitespace-nowrap truncate max-w-[195px] sm:max-w-none">
            {settings.brandName}
          </span>
        </Link>

        {/* Zone 2: 6 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-3.5 lg:gap-6"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-[13px] tracking-wide whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive
                    ? 'text-[#FFFCF5] border-[#C9A35A]'
                    : 'text-[#F4EFE5]/75 border-transparent hover:text-[#FFFCF5] hover:border-white/30'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile disclosure */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/quote"
            className="hidden md:inline-flex items-center justify-center min-h-[38px] px-5 py-1.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-[13px] font-semibold hover:bg-[#C9A35A] transition-colors whitespace-nowrap shrink-0"
          >
            Get a quote
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 backdrop-blur-md text-[#FFFCF5] border border-white/15 hover:bg-white/20 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden bg-[#0B140E]/96 backdrop-blur-2xl border-t border-white/10 px-5 pt-2 pb-6 space-y-0.5 animate-page-enter"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center min-h-[46px] text-lg font-display border-b border-white/10 ${
                  isActive ? 'text-[#C9A35A]' : 'text-[#F4EFE5]'
                }`
              }
            >
              {item.label === 'Desk' ? 'Safari Team Desk' : item.label}
            </NavLink>
          ))}
          <div className="pt-4">
            <Link
              to="/quote"
              className="flex items-center justify-center w-full min-h-[44px] rounded-full bg-[#FFFCF5] text-[#0B140E] font-semibold text-sm hover:bg-[#C9A35A] transition-colors"
            >
              Get a quote
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
