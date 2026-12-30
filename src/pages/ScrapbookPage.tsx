import { ArrowUpRight, Layers, Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  AmbientVideoBackdrop,
  AmbientVideoSource,
} from '../components/AmbientVideoBackdrop';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FilterTabBar } from '../components/FilterTabBar';
import { LightboxSlide, PhotoLightbox } from '../components/PhotoLightbox';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import { MEDIA_ASSETS } from '../lib/media';
import { ImageKey, ScrapbookFrameRatio, ScrapbookItem, ScrapbookTilt } from '../lib/types';
import { useDocumentMeta } from '../lib/useDocumentMeta';
import { normalizeWhatsappDigits } from '../lib/whatsapp';

type ThemeKind = 'safari' | 'marine' | 'mountain' | 'coast' | 'folio';

interface ChapterTheme {
  kind: ThemeKind;
  chapterLabel: string;
  subtitle: string;
  backdropKey: ImageKey;
  backdropVideos: AmbientVideoSource[];
  scrimClass: string;
}

const SCRAPBOOK_HERO_VIDEOS: AmbientVideoSource[] = [
  {
    src: '/videos/scrapbook-lions-cruisers.mp4',
    poster: '/videos/posters/scrapbook-lions-cruisers.jpg',
  },
  {
    src: '/videos/hero-kenya-dirt-road.mp4',
    poster: '/videos/posters/hero-kenya-dirt-road.jpg',
  },
  {
    src: '/videos/scrapbook-kenya-crossing.mp4',
    poster: '/videos/posters/scrapbook-kenya-crossing.jpg',
  },
  {
    src: '/videos/scrapbook-mombasa-sunset.mp4',
    poster: '/videos/posters/scrapbook-mombasa-sunset.jpg',
  },
];

const TILT_CLASSES: Record<ScrapbookTilt, string> = {
  'left-lg': '-rotate-[3.2deg] translate-y-1',
  'left-sm': '-rotate-[1.6deg] -translate-y-1',
  'right-sm': 'rotate-[1.8deg] translate-y-1.5',
  'right-lg': 'rotate-[3.4deg] -translate-y-1',
};

const RATIO_CLASSES: Record<ScrapbookFrameRatio, string> = {
  portrait: 'aspect-[4/5]',
  square: 'aspect-square',
  landscape: 'aspect-[5/4]',
};

function resolveChapterTheme(categoryTag: string): ChapterTheme {
  const lower = categoryTag.toLowerCase();
  if (
    lower.includes('yacht') ||
    lower.includes('dhow') ||
    lower.includes('boat') ||
    lower.includes('cruise') ||
    lower.includes('marine')
  ) {
    return {
      kind: 'marine',
      chapterLabel: 'Indian Ocean Deck & Dhow Chronicles',
      subtitle: 'Salt air, timber sails, and sunset charters pinned from coastal decks.',
      backdropKey: 'mombasa-dhow',
      backdropVideos: [
        {
          src: '/videos/scrapbook-mombasa-sunset.mp4',
          poster: '/videos/posters/scrapbook-mombasa-sunset.jpg',
        },
        {
          src: '/videos/hero-yacht.mp4',
          poster: '/src/assets/images/hero_mombasa_yacht_1798560381895.jpg',
        },
      ],
      scrimClass: 'bg-gradient-to-b from-[#08151B]/82 via-[#0D2129]/62 to-[#071117]/90',
    };
  }
  if (
    lower.includes('mountain') ||
    lower.includes('trek') ||
    lower.includes('kilimanjaro') ||
    lower.includes('peak')
  ) {
    return {
      kind: 'mountain',
      chapterLabel: 'High-Altitude 35mm Darkroom Strip',
      subtitle: 'Exposed above the cloud deck along glacial ridges and moorland camps.',
      backdropKey: 'kilimanjaro',
      backdropVideos: [
        {
          src: '/videos/hero-kilimanjaro.mp4',
          poster: '/src/assets/images/tour_kilimanjaro_dawn_1797876273075.jpg',
        },
      ],
      scrimClass: 'bg-gradient-to-b from-[#0E1314]/82 via-[#172122]/64 to-[#0B1011]/90',
    };
  }
  if (
    lower.includes('beach') ||
    lower.includes('coast') ||
    lower.includes('honeymoon') ||
    lower.includes('island') ||
    lower.includes('zanzibar')
  ) {
    return {
      kind: 'coast',
      chapterLabel: 'Reef & Spice Island Keepsakes',
      subtitle: 'Turquoise sandbars, coral alleys, and unhurried shoreline afternoons.',
      backdropKey: 'diani-aerial',
      backdropVideos: [
        {
          src: '/videos/hero-wasini.mp4',
          poster: '/src/assets/images/bg_diani_ocean_aerial_1797879406845.jpg',
        },
        {
          src: '/videos/hero-zanzibar.mp4',
          poster: '/src/assets/images/bg_zanzibar_stonetown_1797879407566.jpg',
        },
      ],
      scrimClass: 'bg-gradient-to-b from-[#0B1D1B]/80 via-[#102925]/60 to-[#091614]/90',
    };
  }
  if (
    lower.includes('safari') ||
    lower.includes('wildlife') ||
    lower.includes('family') ||
    lower.includes('mara') ||
    lower.includes('samburu')
  ) {
    return {
      kind: 'safari',
      chapterLabel: 'Savanna Dust Field Polaroids',
      subtitle: 'Red dirt tracks, buffalo crossings, and guest sightings from open 4×4 cruisers.',
      backdropKey: 'mara-hero',
      backdropVideos: [
        {
          src: '/videos/scrapbook-lions-cruisers.mp4',
          poster: '/videos/posters/scrapbook-lions-cruisers.jpg',
        },
        {
          src: '/videos/safari-cruiser-dirt-road.mp4',
          poster: '/videos/posters/hero-kenya-dirt-road.jpg',
        },
        {
          src: '/videos/hero-kenya-elephants.mp4',
          poster: '/videos/posters/hero-kenya-elephants.jpg',
        },
        {
          src: '/videos/scrapbook-kenya-crossing.mp4',
          poster: '/videos/posters/scrapbook-kenya-crossing.jpg',
        },
      ],
      scrimClass: 'bg-gradient-to-b from-[#17120A]/80 via-[#221A0E]/60 to-[#110D08]/90',
    };
  }
  return {
    kind: 'folio',
    chapterLabel: `${categoryTag || 'Curated'} Collector Folio`,
    subtitle: 'Hand-mounted keepsakes brought back from bespoke journeys across East Africa.',
    backdropKey: 'ngorongoro',
    backdropVideos: [
      {
        src: '/videos/scrapbook-kenya-crossing.mp4',
        poster: '/videos/posters/scrapbook-kenya-crossing.jpg',
      },
      {
        src: '/videos/safari-cruiser-dirt-road.mp4',
        poster: '/videos/posters/hero-kenya-dirt-road.jpg',
      },
    ],
    scrimClass: 'bg-gradient-to-b from-[#0F1A12]/82 via-[#16261B]/64 to-[#0B140E]/90',
  };
}

function isAllowedImagePath(url: string): boolean {
  return (
    /^https:\/\/[^\s]+$/i.test(url) ||
    /^\/images\/[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*\.(?:jpg|jpeg|png|webp)$/i.test(url) ||
    /^\/videos\/posters\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(url)
  );
}

function getValidStackExtras(shot: ScrapbookItem): string[] {
  return (shot.galleryUrls ?? [])
    .map((u) => u.trim())
    .filter((u) => isAllowedImagePath(u))
    .slice(0, 4);
}

function getValidVideoUrl(shot: ScrapbookItem): string | null {
  const trimmed = shot.videoUrl?.trim();
  if (!trimmed) return null;
  if (
    /^\/videos\/[a-zA-Z0-9_-]+\.(mp4|webm|mov|m4v)$/i.test(trimmed) ||
    /^https:\/\/[^\s]+$/i.test(trimmed)
  ) {
    return trimmed;
  }
  return null;
}

function isDirectMp4Video(url: string | null): url is string {
  if (!url) return false;
  return (
    /^\/videos\/[a-zA-Z0-9_-]+\.(mp4|webm|mov|m4v)$/i.test(url) ||
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)
  );
}

function StackMediaBadges({
  stackCount,
  hasVideo,
}: {
  stackCount: number;
  hasVideo: boolean;
}) {
  if (stackCount <= 1 && !hasVideo) return null;
  return (
    <div className="pointer-events-none absolute top-2 left-2 z-20 flex items-center gap-1">
      {stackCount > 1 ? (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/70 text-[#FFFCF5] font-mono text-[9px] tabular-nums">
          <Layers className="w-2.5 h-2.5" />
          {stackCount}
        </span>
      ) : null}
      {hasVideo ? (
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#C9A35A] text-[#0B140E] shadow-xs">
          <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
        </span>
      ) : null}
    </div>
  );
}

function ScrapbookCardStackWrap({
  stackCount,
  hasVideo,
  frameBgClass,
  children,
}: {
  stackCount: number;
  hasVideo: boolean;
  frameBgClass: string;
  children: React.ReactNode;
}) {
  const showTwo = stackCount >= 3 || (stackCount >= 2 && hasVideo);
  const showOne = stackCount >= 2 || hasVideo;
  if (!showOne) return <>{children}</>;
  return (
    <div className="relative w-full">
      {showTwo ? (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-md ${frameBgClass} opacity-65 shadow-[0_14px_30px_rgba(0,0,0,0.42)] -rotate-[5deg] translate-x-1.5 translate-y-2`}
        />
      ) : null}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-md ${frameBgClass} opacity-85 shadow-[0_18px_36px_rgba(0,0,0,0.45)] rotate-[3.5deg] -translate-x-1 translate-y-1.5`}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

function ScrapbookCardMedia({
  shot,
  allowMotion,
  imgClassName,
}: {
  shot: ScrapbookItem;
  allowMotion: boolean;
  imgClassName: string;
}) {
  const videoUrl = getValidVideoUrl(shot);
  const posterSrc = shot.imageUrl || MEDIA_ASSETS[shot.imageKey]?.src;
  if (allowMotion && isDirectMp4Video(videoUrl)) {
    return (
      <video
        src={videoUrl}
        poster={posterSrc}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    );
  }
  return (
    <VisualPlate
      imageKey={shot.imageKey}
      imageUrl={shot.imageUrl}
      title={shot.location}
      className="w-full h-full"
      imgClassName={imgClassName}
    />
  );
}

function ScrapbookMemoryCard({
  shot,
  themeKind,
  index,
  allowMotion,
  onInspect,
}: {
  shot: ScrapbookItem;
  themeKind: ThemeKind;
  index: number;
  allowMotion: boolean;
  onInspect: () => void;
}) {
  const tiltClass = TILT_CLASSES[shot.tilt] ?? TILT_CLASSES['left-sm'];
  const ratioClass =
    RATIO_CLASSES[shot.frameRatio ?? 'portrait'] ?? RATIO_CLASSES.portrait;
  const extras = getValidStackExtras(shot);
  const stackCount = 1 + extras.length;
  const hasVideo = Boolean(getValidVideoUrl(shot));

  if (themeKind === 'mountain') {
    return (
      <ScrapbookCardStackWrap
        stackCount={stackCount}
        hasVideo={hasVideo}
        frameBgClass="bg-[#1F2724]"
      >
      <button
        type="button"
        onClick={onInspect}
        aria-label={`Inspect ${shot.location} expedition film frame`}
        className={`group relative w-full text-left rounded-xl bg-[#161B19]/90 backdrop-blur-xl text-[#F4EFE5] p-3 pb-4 shadow-[0_24px_50px_rgba(0,0,0,0.6)] card-reflect-subtle transition-all duration-300 ease-out hover:rotate-0 hover:-translate-y-1.5 hover:scale-[1.03] hover:z-30 cursor-pointer ${tiltClass}`}
      >
        <div
          aria-hidden="true"
          className="flex items-center justify-between gap-1.5 pb-2 px-0.5 opacity-55"
        >
          {Array.from({ length: 7 }).map((_, i) => (
            <span
              key={i}
              className="w-2.5 h-1.5 rounded-[1px] bg-[#070A09]"
            />
          ))}
        </div>

        <div className={`relative w-full ${ratioClass} rounded-sm overflow-hidden bg-black`}>
          <ScrapbookCardMedia
            shot={shot}
            allowMotion={allowMotion}
            imgClassName="contrast-[1.08] saturate-[0.9] transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
          <StackMediaBadges stackCount={stackCount} hasVideo={hasVideo} />
          <span className="pointer-events-none absolute bottom-1.5 left-1.5 font-mono text-[9px] tracking-wider px-1.5 py-0.5 bg-black/70 text-[#C9A35A] tabular-nums">
            {shot.frameCode || `EXP · #${String(index + 1).padStart(2, '0')}`}
          </span>
        </div>

        <div
          aria-hidden="true"
          className="flex items-center justify-between gap-1.5 pt-2 px-0.5 opacity-55"
        >
          {Array.from({ length: 7 }).map((_, i) => (
            <span
              key={i}
              className="w-2.5 h-1.5 rounded-[1px] bg-[#070A09]"
            />
          ))}
        </div>

        <div className="pt-2 space-y-0.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#C9A35A] truncate">
            {shot.location}
          </p>
          <p className="font-display text-xs sm:text-sm leading-snug text-[#FFFCF5] line-clamp-2">
            {shot.caption}
          </p>
        </div>
      </button>
      </ScrapbookCardStackWrap>
    );
  }

  if (themeKind === 'marine') {
    return (
      <ScrapbookCardStackWrap
        stackCount={stackCount}
        hasVideo={hasVideo}
        frameBgClass="bg-[#DFEAE8]"
      >
      <button
        type="button"
        onClick={onInspect}
        aria-label={`Inspect ${shot.location} deck postcard`}
        className={`group relative w-full text-left rounded-lg bg-[#EFF4F3] text-[#0E242B] p-2.5 pb-4 shadow-[0_24px_50px_rgba(0,0,0,0.55)] card-reflect-subtle transition-all duration-300 ease-out hover:rotate-0 hover:-translate-y-1.5 hover:scale-[1.03] hover:z-30 cursor-pointer ${tiltClass}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 -left-2 w-10 h-3.5 -rotate-[32deg] bg-[#DFC893]/85 shadow-xs z-20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 -right-2 w-10 h-3.5 -rotate-[32deg] bg-[#DFC893]/85 shadow-xs z-20"
        />

        <div className={`relative w-full ${ratioClass} rounded-sm overflow-hidden bg-[#0A1E24]`}>
          <ScrapbookCardMedia
            shot={shot}
            allowMotion={allowMotion}
            imgClassName="saturate-[1.06] contrast-[1.03] transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
          <StackMediaBadges stackCount={stackCount} hasVideo={hasVideo} />
          <span className="pointer-events-none absolute top-2 right-2 font-mono text-[9px] tracking-wider px-2 py-0.5 bg-[#08151B]/70 text-[#F2F5F4] tabular-nums">
            {shot.frameCode || `LOG · #${String(index + 1).padStart(2, '0')}`}
          </span>
        </div>

        <div className="pt-2.5 space-y-0.5 mt-1">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#1B4958] truncate">
            {shot.location}
          </p>
          <p className="font-display text-xs sm:text-sm leading-snug text-[#0E242B] line-clamp-2">
            {shot.caption}
          </p>
        </div>
      </button>
      </ScrapbookCardStackWrap>
    );
  }

  if (themeKind === 'coast') {
    return (
      <ScrapbookCardStackWrap
        stackCount={stackCount}
        hasVideo={hasVideo}
        frameBgClass="bg-[#ECE5D5]"
      >
      <button
        type="button"
        onClick={onInspect}
        aria-label={`Inspect ${shot.location} coastal print`}
        className={`group relative w-full text-left bg-[#FCF8F0] text-[#172824] rounded-lg p-3 pb-4 shadow-[0_24px_50px_rgba(0,0,0,0.48)] card-reflect-subtle transition-all duration-300 ease-out hover:rotate-0 hover:-translate-y-1.5 hover:scale-[1.03] hover:z-30 cursor-pointer ${tiltClass}`}
      >
        <div className={`relative w-full ${ratioClass} rounded-sm overflow-hidden bg-[#102925]`}>
          <ScrapbookCardMedia
            shot={shot}
            allowMotion={allowMotion}
            imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
          <StackMediaBadges stackCount={stackCount} hasVideo={hasVideo} />
          <span className="pointer-events-none absolute bottom-1.5 right-1.5 font-mono text-[9px] tracking-wider px-1.5 py-0.5 bg-[#091614]/65 text-[#FCF8F0] tabular-nums">
            {shot.frameCode || `COAST · #${String(index + 1).padStart(2, '0')}`}
          </span>
        </div>

        <div className="pt-2.5 space-y-0.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#266155] truncate">
            {shot.location}
          </p>
          <p className="font-display text-xs sm:text-sm leading-snug text-[#172824] line-clamp-2">
            {shot.caption}
          </p>
        </div>
      </button>
      </ScrapbookCardStackWrap>
    );
  }

  // Default & Savanna ('safari' / 'folio') — Borderless pinned Polaroid print
  return (
    <ScrapbookCardStackWrap
      stackCount={stackCount}
      hasVideo={hasVideo}
      frameBgClass="bg-[#EDE4CF]"
    >
    <button
      type="button"
      onClick={onInspect}
      aria-label={`Inspect ${shot.location} safari print`}
      className={`group relative w-full text-left rounded-md bg-[#FAF5E8] text-[#1A1710] p-2.5 pb-4 shadow-[0_24px_50px_rgba(0,0,0,0.55)] card-reflect-subtle transition-all duration-300 ease-out hover:rotate-0 hover:-translate-y-1.5 hover:scale-[1.03] hover:z-30 cursor-pointer ${tiltClass}`}
    >
      {themeKind === 'safari' ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#ECCE85] to-[#8F6822] shadow-[0_3px_6px_rgba(0,0,0,0.55)] z-20"
        />
      ) : (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 -rotate-2 w-12 h-3.5 bg-[#E3C98B]/80 shadow-xs z-20"
        />
      )}

      <div className={`relative w-full ${ratioClass} rounded-xs overflow-hidden bg-[#1B160E]`}>
        <ScrapbookCardMedia
          shot={shot}
          allowMotion={allowMotion}
          imgClassName="sepia-[0.1] contrast-[1.05] transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
        <StackMediaBadges stackCount={stackCount} hasVideo={hasVideo} />
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 font-mono text-[9px] tracking-wider px-1.5 py-0.5 bg-[#110D08]/70 text-[#FAF5E8] tabular-nums">
          {shot.frameCode || `35MM · #${String(index + 1).padStart(2, '0')}`}
        </span>
      </div>

      <div className="pt-2.5 space-y-0.5">
        <p className="font-mono text-[10px] uppercase tracking-wider text-[#B8613B] truncate">
          {shot.location}
        </p>
        <p className="font-display text-xs sm:text-sm leading-snug text-[#1A1710] line-clamp-2">
          {shot.caption}
        </p>
      </div>
    </button>
    </ScrapbookCardStackWrap>
  );
}

export function ScrapbookPage() {
  const { scrapbook, settings, openPlanningDialog } = useSite();
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [lightboxSlides, setLightboxSlides] = useState<LightboxSlide[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [allowMotion] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useDocumentMeta(
    'Client Safari Scrapbook — Zane Malik Safaris',
    'Unfiltered 35mm memories, safari cruiser video reels, and visual chapters from completed safaris, Kilimanjaro climbs, yacht charters, and coastal trips.'
  );

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of scrapbook) {
      const key = item.categoryTag?.trim() || 'Safari Moments';
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [
      { label: 'All', count: scrapbook.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({ label, count })),
    ];
  }, [scrapbook]);

  const chapters = useMemo(() => {
    const grouped = new Map<string, ScrapbookItem[]>();
    for (const item of scrapbook) {
      const key = item.categoryTag?.trim() || 'Safari Moments';
      if (activeFilter !== 'All' && key !== activeFilter) continue;
      const list = grouped.get(key) ?? [];
      list.push(item);
      grouped.set(key, list);
    }
    return Array.from(grouped.entries()).map(([tag, items]) => ({
      tag,
      items,
      theme: resolveChapterTheme(tag),
    }));
  }, [scrapbook, activeFilter]);

  const activeHeroVideos: AmbientVideoSource[] =
    activeFilter === 'All'
      ? SCRAPBOOK_HERO_VIDEOS
      : resolveChapterTheme(activeFilter).backdropVideos;

  const openCardLightbox = (items: ScrapbookItem[], startIdx: number) => {
    const shot = items[startIdx];
    const extras = shot ? getValidStackExtras(shot) : [];
    const videoUrl = shot ? getValidVideoUrl(shot) : null;

    if (shot && extras.length > 0) {
      const stackSlides: LightboxSlide[] = [
        {
          imageKey: shot.imageKey,
          imageUrl: shot.imageUrl,
          title: shot.location,
          location: shot.frameCode || shot.categoryTag || 'Client Scrapbook',
          caption: shot.caption,
        },
        ...extras.map((url, extraIdx) => ({
          imageKey: shot.imageKey,
          imageUrl: url,
          title: shot.location,
          location: shot.frameCode || shot.categoryTag || `Frame ${extraIdx + 2}`,
          caption: shot.caption,
        })),
      ];
      if (videoUrl) {
        stackSlides.push({
          imageKey: shot.imageKey,
          imageUrl: shot.imageUrl,
          videoUrl,
          title: `${shot.location} · Video clip`,
          location: shot.categoryTag || 'Client Scrapbook',
          caption: shot.caption,
        });
      }
      setLightboxSlides(stackSlides);
      setLightboxIdx(0);
      return;
    }

    setLightboxSlides(
      items.map((item) => ({
        imageKey: item.imageKey,
        imageUrl: item.imageUrl,
        videoUrl: getValidVideoUrl(item) ?? undefined,
        title: item.location,
        location: item.frameCode || item.categoryTag || 'Client Scrapbook',
        caption: item.caption,
      }))
    );
    setLightboxIdx(startIdx);
  };

  const whatsappShareUrl = `https://wa.me/${normalizeWhatsappDigits(
    settings.whatsappNumber
  )}?text=${encodeURIComponent(
    'Hello Zane Malik Safaris! I traveled with you recently and would love to share a photo for the Client Scrapbook.'
  )}`;

  return (
    <div className="pt-16 sm:pt-20 lg:pt-24 bg-[#0B140E] text-[#FFFCF5]">
      {/* Full-bleed Ambient Safari Video Hero */}
      <section className="relative overflow-hidden py-8 sm:py-14 md:py-20">
        <div aria-hidden="true" className="absolute inset-0">
          <AmbientVideoBackdrop
            key={activeFilter}
            videos={activeHeroVideos}
            intervalMs={9000}
            className="absolute inset-0"
            mediaClassName="opacity-70"
          />
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0B140E]/92 via-[#0B140E]/50 to-[#0B140E]/72" />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8 space-y-4 sm:space-y-6">
          <Breadcrumbs
            items={[{ label: 'Home', to: '/' }, { label: 'Client Scrapbook' }]}
          />

          <div className="flex flex-col gap-4 sm:gap-6">
            <div className="max-w-2xl space-y-1.5 sm:space-y-2.5">
              <p className="script-kicker mb-1">
                Client Safari Scrapbook · {scrapbook.length} Keepsakes
              </p>
              <h1 className="font-display text-2xl sm:text-5xl text-[#FFFCF5] leading-tight">
                Moments brought home from the road.
              </h1>
              <p className="text-xs sm:text-base text-[#F4EFE5]/84 leading-relaxed">
                Every completed safari, coastal sail, or mountain week leaves a
                distinct roll behind, styled around the terrain and mood where it
                happened.
              </p>
            </div>

            <FilterTabBar
              ariaLabel="Filter scrapbook by experience category"
              labelPrefix="Chapter"
              options={categories}
              activeValue={activeFilter}
              onSelect={setActiveFilter}
            />
          </div>
        </div>
      </section>

      {/* Blurred Background-Image Chapters per Category / Experience */}
      {chapters.length === 0 ? (
        <section className="relative py-14 sm:py-20 overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0">
            <VisualPlate
              imageKey="amboseli"
              className="w-full h-full"
              imgClassName="opacity-35 blur-2xl scale-110"
            />
            <div className="absolute inset-0 bg-[#0B140E]/80" />
          </div>
          <div className="relative z-10 max-w-2xl mx-auto px-4 text-center space-y-4">
            <h2 className="font-display text-xl sm:text-2xl text-[#FFFCF5]">
              No prints pinned in this chapter yet.
            </h2>
            <button
              type="button"
              onClick={() => setActiveFilter('All')}
              className="min-h-[42px] px-6 py-2 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors cursor-pointer"
            >
              View all scrapbook chapters
            </button>
          </div>
        </section>
      ) : (
        chapters.map(({ tag, items, theme }) => (
          <section
            key={tag}
            aria-label={tag}
            className="relative -mt-4 sm:-mt-6 rounded-t-[1.5rem] sm:rounded-t-[2rem] md:rounded-t-[2.5rem] overflow-hidden py-8 sm:py-12 md:py-16 shadow-[0_-24px_60px_rgba(0,0,0,0.48)]"
          >
            {/* Full-bleed softened ambient video background per category */}
            <div aria-hidden="true" className="absolute inset-0">
              <AmbientVideoBackdrop
                videos={theme.backdropVideos}
                intervalMs={9500}
                className="absolute inset-0"
                mediaClassName="opacity-48 scale-105 blur-md"
              />
              <div className={`absolute inset-0 z-10 ${theme.scrimClass}`} />
            </div>

            <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-2.5 sm:gap-3 mb-5 sm:mb-9">
                <div className="space-y-0.5 sm:space-y-1 max-w-xl">
                  <p className="font-mono text-[11px] sm:text-xs tracking-wider text-[#C9A35A]">
                    {tag}
                  </p>
                  <h2 className="font-display text-xl sm:text-3xl md:text-4xl text-[#FFFCF5]">
                    {theme.chapterLabel}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#F4EFE5]/82">
                    {theme.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openPlanningDialog(tag)}
                  className="inline-flex items-center gap-1.5 min-h-[34px] sm:min-h-[38px] px-3.5 sm:px-4 rounded-full bg-white/[0.12] backdrop-blur-xl text-[11px] sm:text-xs font-medium text-[#FFFCF5] hover:bg-[#FFFCF5] hover:text-[#0B140E] transition-colors shrink-0 cursor-pointer"
                >
                  Plan a {tag}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-6 sm:gap-x-7 sm:gap-y-12 py-1 sm:py-2">
                {items.map((shot, idx) => (
                  <div key={shot.id} className="flex items-center justify-center">
                    <ScrapbookMemoryCard
                      shot={shot}
                      themeKind={theme.kind}
                      index={idx}
                      allowMotion={allowMotion}
                      onInspect={() => openCardLightbox(items, idx)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))
      )}

      {/* Final Background-Video Invitation */}
      <section className="relative -mt-4 sm:-mt-6 rounded-t-[1.5rem] sm:rounded-t-[2rem] md:rounded-t-[2.5rem] overflow-hidden py-10 sm:py-14 md:py-18 shadow-[0_-24px_60px_rgba(0,0,0,0.48)]">
        <div aria-hidden="true" className="absolute inset-0">
          <AmbientVideoBackdrop
            videos={[
              {
                src: '/videos/scrapbook-lions-cruisers.mp4',
                poster: '/videos/posters/scrapbook-lions-cruisers.jpg',
              },
              {
                src: '/videos/hero-kenya-dirt-road.mp4',
                poster: '/videos/posters/hero-kenya-dirt-road.jpg',
              },
            ]}
            className="absolute inset-0"
            mediaClassName="opacity-45 scale-105 blur-md"
          />
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0B140E]/92 via-[#0B140E]/68 to-[#0B140E]/82" />
        </div>

        <div className="relative z-20 max-w-3xl mx-auto px-4 sm:px-8 text-center space-y-3 sm:space-y-4">
          <p className="font-mono text-[11px] sm:text-xs tracking-wider text-[#C9A35A]">
            Add Your Frame to the Roll
          </p>
          <h2 className="font-display text-2xl sm:text-4xl text-[#FFFCF5] leading-tight">
            Traveled with us recently, or ready for your own prints?
          </h2>
          <p className="text-xs sm:text-base text-[#F4EFE5]/84 max-w-xl mx-auto">
            Send us your favorite snapshot from the road on WhatsApp or start
            shaping your next East Africa trip.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors"
            >
              Send a trip photo
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => openPlanningDialog('Custom Safari Experience')}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full bg-white/[0.12] backdrop-blur-xl text-[#FFFCF5] text-sm font-medium hover:bg-white/[0.22] transition-colors cursor-pointer"
            >
              Plan my safari
            </button>
          </div>
        </div>
      </section>

      <PhotoLightbox
        slides={lightboxSlides}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
