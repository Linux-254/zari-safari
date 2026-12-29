import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { ImageKey } from '../lib/types';
import { BrandMark } from './BrandMark';
import { VisualPlate } from './VisualPlate';

const NAV_ITEMS = [
  { to: '/tours', label: 'Journeys' },
  { to: '/destinations', label: 'Places' },
  { to: '/scrapbook', label: 'Scrapbook' },
  { to: '/stories', label: 'Stories' },
  { to: '/about', label: 'Why us' },
  { to: '/admin', label: 'Desk' },
];

interface RouteTheme {
  backdropKey: ImageKey;
  buttonBg: string;
  buttonHoverBg: string;
  accentHex: string;
  drawerTint: string;
}

function getRouteTheme(pathname: string): RouteTheme {
  if (pathname.startsWith('/tours')) {
    return {
      backdropKey: 'mara-lion',
      buttonBg: '#D4A853',
      buttonHoverBg: '#E6BF6E',
      accentHex: '#D4A853',
      drawerTint: 'from-[#141E14]/76 via-[#192416]/68 to-[#0B140E]/88',
    };
  }
  if (pathname.startsWith('/destinations')) {
    return {
      backdropKey: 'diani-aerial',
      buttonBg: '#73C7B8',
      buttonHoverBg: '#90DACD',
      accentHex: '#73C7B8',
      drawerTint: 'from-[#0D1E1D]/76 via-[#122927]/68 to-[#091413]/88',
    };
  }
  if (pathname.startsWith('/scrapbook') || pathname.startsWith('/memories')) {
    return {
      backdropKey: 'serengeti',
      buttonBg: '#E0AA6E',
      buttonHoverBg: '#EDC08B',
      accentHex: '#E0AA6E',
      drawerTint: 'from-[#1C160E]/76 via-[#241B11]/68 to-[#0E0B08]/88',
    };
  }
  if (pathname.startsWith('/stories')) {
    return {
      backdropKey: 'kilimanjaro',
      buttonBg: '#8CBAD0',
      buttonHoverBg: '#A8CFE2',
      accentHex: '#8CBAD0',
      drawerTint: 'from-[#10191E]/76 via-[#152228]/68 to-[#0A1014]/88',
    };
  }
  if (pathname.startsWith('/about')) {
    return {
      backdropKey: 'mombasa-dhow',
      buttonBg: '#DE8A63',
      buttonHoverBg: '#EDA27E',
      accentHex: '#DE8A63',
      drawerTint: 'from-[#1B1310]/76 via-[#231914]/68 to-[#0F0B09]/88',
    };
  }
  if (pathname.startsWith('/quote') || pathname.startsWith('/contact')) {
    return {
      backdropKey: 'zanzibar',
      buttonBg: '#FFFCF5',
      buttonHoverBg: '#C9A35A',
      accentHex: '#C9A35A',
      drawerTint: 'from-[#121E17]/76 via-[#16261D]/68 to-[#0B140E]/88',
    };
  }
  if (pathname.startsWith('/admin')) {
    return {
      backdropKey: 'amboseli',
      buttonBg: '#C9A35A',
      buttonHoverBg: '#DFBC74',
      accentHex: '#C9A35A',
      drawerTint: 'from-[#0F1B13]/76 via-[#14251A]/68 to-[#0A130D]/88',
    };
  }
  return {
    backdropKey: 'mara-hero',
    buttonBg: '#FFFCF5',
    buttonHoverBg: '#C9A35A',
    accentHex: '#C9A35A',
    drawerTint: 'from-[#101E15]/74 via-[#15281C]/66 to-[#0B140E]/86',
  };
}

export function SiteHeader() {
  const { settings } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [ctaHovered, setCtaHovered] = useState(false);
  const location = useLocation();

  const isHome = location.pathname === '/';
  const routeTheme = getRouteTheme(location.pathname);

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
      ? 'bg-gradient-to-b from-[#0B140E]/72 to-transparent'
      : 'bg-[#0B140E]/72 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.34)]';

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

        {/* Zone 2: Concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-3.5 lg:gap-6"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) =>
                isActive ? { borderColor: routeTheme.accentHex } : undefined
              }
              className={({ isActive }) =>
                `text-[13px] tracking-wide whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive
                    ? 'text-[#FFFCF5]'
                    : 'text-[#F4EFE5]/75 border-transparent hover:text-[#FFFCF5] hover:border-white/30'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Route-reactive primary action + frosted mobile menu button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/quote"
            onMouseEnter={() => setCtaHovered(true)}
            onMouseLeave={() => setCtaHovered(false)}
            style={{
              backgroundColor: ctaHovered
                ? routeTheme.buttonHoverBg
                : routeTheme.buttonBg,
            }}
            className="hidden md:inline-flex items-center justify-center min-h-[38px] px-5 py-1.5 rounded-full text-[#0B140E] text-[13px] font-semibold transition-colors duration-300 whitespace-nowrap shrink-0 shadow-[0_6px_20px_rgba(0,0,0,0.28)]"
          >
            Get a quote
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            style={{
              backgroundColor: mobileOpen ? routeTheme.buttonBg : undefined,
              color: mobileOpen ? '#0B140E' : undefined,
            }}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#15281C]/62 backdrop-blur-lg shadow-[inset_0_1px_0_rgba(255,252,245,0.16)] text-[#FFFCF5] hover:bg-[#1E3627]/80 transition-colors duration-200 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Frosted Safari-Backdrop Mobile Navigation Drawer */}
      {mobileOpen ? (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden relative overflow-hidden rounded-b-3xl shadow-[0_28px_60px_rgba(0,0,0,0.58)] px-4 pt-3 pb-6 animate-page-enter"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <VisualPlate
              imageKey={routeTheme.backdropKey}
              className="w-full h-full"
              imgClassName="scale-115 blur-xl opacity-52 saturate-125"
            />
            <div
              className={`absolute inset-0 bg-gradient-to-b ${routeTheme.drawerTint} backdrop-blur-lg`}
            />
          </div>

          <div className="relative z-10 space-y-1.5">
            {NAV_ITEMS.map((item, idx) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between min-h-[48px] px-4 rounded-2xl transition-colors ${
                    isActive
                      ? 'bg-[#16291D]/72 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,252,245,0.16)] text-[#FFFCF5]'
                      : 'text-[#F4EFE5]/88 hover:bg-white/[0.06] hover:text-[#FFFCF5]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3.5">
                      <span
                        className="font-mono text-[11px] tabular-nums"
                        style={{
                          color: isActive ? routeTheme.accentHex : 'rgba(244,239,229,0.52)',
                        }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-lg">
                        {item.label === 'Desk' ? 'Safari Team Desk' : item.label}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform"
                      style={{
                        color: isActive ? routeTheme.accentHex : 'rgba(244,239,229,0.45)',
                      }}
                    />
                  </>
                )}
              </NavLink>
            ))}

            <div className="pt-3 px-1">
              <Link
                to="/quote"
                style={{ backgroundColor: routeTheme.buttonBg }}
                className="flex items-center justify-center gap-2 w-full min-h-[46px] rounded-full text-[#0B140E] font-semibold text-sm shadow-[0_12px_28px_rgba(0,0,0,0.35)] transition-colors duration-300"
              >
                Get a quote
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
