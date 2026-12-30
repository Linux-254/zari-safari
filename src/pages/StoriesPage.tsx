import { ArrowUpRight, ChevronDown, Maximize2, Play } from 'lucide-react';
import { useState } from 'react';
import {
  AmbientVideoBackdrop,
  AmbientVideoSource,
} from '../components/AmbientVideoBackdrop';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ParallaxWindowGallery } from '../components/ParallaxWindowGallery';
import { LightboxSlide, PhotoLightbox } from '../components/PhotoLightbox';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import { MEDIA_ASSETS } from '../lib/media';
import { useDocumentMeta } from '../lib/useDocumentMeta';

const STORIES_HERO_VIDEOS: AmbientVideoSource[] = [
  {
    src: '/videos/hero-kenya-dirt-road.mp4',
    poster: '/videos/posters/hero-kenya-dirt-road.jpg',
  },
  {
    src: '/videos/safari-cruiser-dirt-road.mp4',
    poster: '/videos/posters/hero-kenya-elephants.jpg',
  },
  {
    src: '/videos/hero-buffalo-migration.mp4',
    poster: '/videos/posters/hero-buffalo-migration.jpg',
  },
];

const STORIES_GRID_VIDEOS: AmbientVideoSource[] = [
  {
    src: '/videos/safari-cruiser-dirt-road.mp4',
    poster: '/videos/posters/hero-kenya-dirt-road.jpg',
  },
  {
    src: '/videos/hero-kenya-leopard.mp4',
    poster: '/videos/posters/hero-kenya-leopard.jpg',
  },
];

function isDirectMp4Url(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    /^\/videos\/[a-zA-Z0-9_-]+\.(mp4|webm|mov|m4v)$/i.test(trimmed) ||
    (/^https:\/\/[^\s]+$/i.test(trimmed) && /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(trimmed))
  );
}

export function StoriesPage() {
  const { stories, openPlanningDialog } = useSite();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(stories[0]?.id ?? null);
  const [allowMotion] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useDocumentMeta(
    'Field Stories — Zane Malik Safaris',
    'Documentary dispatches and safari cruiser rides from Maasai Mara buffalo crossings, Amboseli dirt tracks, Samburu riverbeds, and Mombasa harbor sails.'
  );

  const slides: LightboxSlide[] = stories.map((s) => ({
    imageKey: s.imageKey,
    imageUrl: s.coverImageUrl,
    videoUrl: s.videoUrl,
    title: s.title,
    location: s.location,
    caption: s.excerpt,
  }));

  return (
    <div className="pt-16 sm:pt-20 lg:pt-24 bg-[#0B140E] text-[#F4EFE5]">
      <section className="relative bg-[#0B140E] text-[#FFFCF5] min-h-[34svh] sm:min-h-[44svh] flex items-end py-8 sm:py-12 md:py-16 overflow-hidden">
        <AmbientVideoBackdrop
          videos={STORIES_HERO_VIDEOS}
          intervalMs={9000}
          className="absolute inset-0"
          mediaClassName="opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-gradient-to-t from-[#0B140E]/92 via-[#0B140E]/52 to-[#0B140E]/68"
        />

        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Stories' }]} />
          <div className="max-w-3xl space-y-1.5 sm:space-y-2.5">
            <h1 className="font-display text-2xl sm:text-4xl md:text-5xl leading-tight">
              Field Journal Dispatches
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-[#F4EFE5]/88 leading-relaxed">
              On the cruiser along red dirt tracks, buffalo crossings at dawn, and
              the quiet details that shape a real day in the bush.
            </p>
          </div>
        </div>
      </section>

      <ParallaxWindowGallery />

      <section className="relative -mt-4 sm:-mt-6 rounded-t-[1.5rem] sm:rounded-t-[2rem] overflow-hidden bg-[#0E1912] text-[#F4EFE5] z-20 shadow-[0_-22px_55px_rgba(0,0,0,0.45)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <AmbientVideoBackdrop
            videos={STORIES_GRID_VIDEOS}
            intervalMs={10500}
            className="absolute inset-0"
            mediaClassName="scale-110 blur-xl opacity-36 saturate-125"
          />
          <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#0E1912]/84 via-[#122218]/74 to-[#0B140E]/94" />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-start">
            {stories.map((story, idx) => {
              const isOpen = expandedId === story.id;
              const hasDirectVideo = isDirectMp4Url(story.videoUrl);
              const posterSrc =
                story.coverImageUrl || MEDIA_ASSETS[story.imageKey]?.src;
              const firstParagraph = story.body.split('\n\n')[0]?.trim() || '';
              const conciseBody =
                firstParagraph.length > 230
                  ? `${firstParagraph
                      .slice(0, 230)
                      .replace(/\s+\S*$/, '')
                      .trim()}...`
                  : firstParagraph;
              return (
                <article
                  key={story.id}
                  className="rounded-2xl glass-surface glass-surface-interactive overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={
                      hasDirectVideo
                        ? `Play ${story.title} safari reel fullscreen`
                        : `View ${story.title} photograph fullscreen`
                    }
                    className="group relative block w-full aspect-[21/9] sm:aspect-[16/9] overflow-hidden cursor-pointer text-left bg-[#0B140E]"
                  >
                    {hasDirectVideo && allowMotion ? (
                      <video
                        src={story.videoUrl}
                        poster={posterSrc}
                        muted
                        loop
                        playsInline
                        autoPlay
                        preload="metadata"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <VisualPlate
                        imageKey={story.imageKey}
                        imageUrl={story.coverImageUrl}
                        title={story.title}
                        className="w-full h-full"
                        imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B140E]/65 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/45 backdrop-blur-md text-[#FFFCF5] inline-flex items-center justify-center opacity-85 group-hover:opacity-100 transition-opacity"
                    >
                      {hasDirectVideo ? (
                        <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                      ) : (
                        <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      )}
                    </span>
                  </button>

                  <div className="p-4 sm:p-6 space-y-2 sm:space-y-2.5">
                    <p className="font-mono text-[10px] sm:text-[11px] text-[#C9A35A] flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span>{story.kicker || 'Field Notes'}</span>
                      {story.location ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#8DA58A]">{story.location}</span>
                        </>
                      ) : null}
                      {story.readTime ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#8DA58A]">{story.readTime}</span>
                        </>
                      ) : null}
                    </p>

                    <h2 className="font-story text-2xl sm:text-[2rem] font-normal text-[#FFFCF5] leading-tight tracking-normal">
                      {story.title}
                    </h2>

                    <p className="font-story text-sm sm:text-[15px] text-[#F4EFE5]/84 leading-relaxed line-clamp-2">
                      {story.excerpt}
                    </p>

                    {isOpen && conciseBody ? (
                      <p className="pt-2 border-t border-white/10 font-story text-[15px] sm:text-base leading-relaxed text-[#F4EFE5]/90">
                        {conciseBody}
                      </p>
                    ) : null}

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : story.id)}
                        aria-expanded={isOpen}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFFCF5] hover:text-[#C9A35A] cursor-pointer"
                      >
                        {isOpen ? 'Close note' : 'Read note'}
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => openPlanningDialog(story.location || story.title)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C9A35A] hover:text-[#FFFCF5] transition-colors cursor-pointer"
                      >
                        Plan {story.location || 'this trip'}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <PhotoLightbox
        slides={slides}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}
