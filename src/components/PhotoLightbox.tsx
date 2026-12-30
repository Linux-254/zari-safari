import { ArrowLeft, ArrowRight, ExternalLink, Play, X } from 'lucide-react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MEDIA_ASSETS } from '../lib/media';
import { ImageKey } from '../lib/types';

export interface LightboxSlide {
  imageKey: ImageKey;
  imageUrl?: string;
  videoUrl?: string;
  title: string;
  location?: string;
  caption?: string;
  coordinates?: string;
}

type ResolvedVideo =
  | { kind: 'video'; src: string }
  | { kind: 'iframe'; src: string }
  | { kind: 'external'; src: string };

function resolveVideoMedia(rawUrl?: string): ResolvedVideo | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;

  if (/^\/videos\/[a-zA-Z0-9_-]+\.(mp4|webm|mov|m4v)$/i.test(trimmed)) {
    return { kind: 'video', src: trimmed };
  }

  if (!/^https:\/\/[^\s]+$/i.test(trimmed)) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;

  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname;

  if (/\.(mp4|webm|mov|m4v)$/i.test(path)) {
    return { kind: 'video', src: trimmed };
  }

  let ytId: string | null = null;
  if (host === 'youtu.be') {
    ytId = path.replace(/^\/+/, '').split('/')[0] || null;
  } else if (
    host === 'youtube.com' ||
    host === 'www.youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtube-nocookie.com' ||
    host === 'www.youtube-nocookie.com'
  ) {
    if (path === '/watch') {
      ytId = parsed.searchParams.get('v');
    } else if (path.startsWith('/shorts/')) {
      ytId = path.slice('/shorts/'.length).split('/')[0] || null;
    } else if (path.startsWith('/embed/')) {
      ytId = path.slice('/embed/'.length).split('/')[0] || null;
    }
  }
  if (ytId && /^[a-zA-Z0-9_-]{6,20}$/.test(ytId)) {
    return {
      kind: 'iframe',
      src: `https://www.youtube-nocookie.com/embed/${ytId}?rel=0`,
    };
  }

  let vimeoId: string | null = null;
  if (host === 'vimeo.com' || host === 'www.vimeo.com') {
    vimeoId = path.replace(/^\/+/, '').split('/')[0] || null;
  } else if (host === 'player.vimeo.com' && path.startsWith('/video/')) {
    vimeoId = path.slice('/video/'.length).split('/')[0] || null;
  }
  if (vimeoId && /^\d{5,15}$/.test(vimeoId)) {
    return {
      kind: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoId}`,
    };
  }

  return { kind: 'external', src: trimmed };
}

interface PhotoLightboxProps {
  slides: LightboxSlide[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}

export function PhotoLightbox({
  slides,
  index,
  onClose,
  onChangeIndex,
}: PhotoLightboxProps) {
  useEffect(() => {
    if (index === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && slides.length > 1) {
        onChangeIndex((index + 1) % slides.length);
      } else if (e.key === 'ArrowLeft' && slides.length > 1) {
        onChangeIndex((index - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = prevOverflow;
    };
  }, [index, slides.length, onClose, onChangeIndex]);

  if (index === null || !slides[index]) return null;
  const slide = slides[index];
  const asset = MEDIA_ASSETS[slide.imageKey];
  const rawSlideImageUrl = slide.imageUrl?.trim();
  const validCustomUrl =
    rawSlideImageUrl &&
    (/^https:\/\/[^\s]+$/i.test(rawSlideImageUrl) ||
      /^\/images\/[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*\.(?:jpg|jpeg|png|webp)$/i.test(rawSlideImageUrl) ||
      /^\/videos\/posters\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(rawSlideImageUrl))
      ? rawSlideImageUrl
      : null;
  const activeSrc = validCustomUrl || asset?.src;
  const videoMedia = resolveVideoMedia(slide.videoUrl);

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={slide.title}
      onClick={onClose}
      className="fixed inset-0 z-[90] h-[100dvh] bg-[#060a07]/95 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-8 overflow-y-auto animate-page-enter"
    >
      {/* Top sticky bar with visible Close button */}
      <div className="relative z-20 flex items-center justify-between gap-4 shrink-0">
        <p
          onClick={(e) => e.stopPropagation()}
          className="font-script text-base text-[#E5BE73] truncate"
        >
          {slide.location || ''}
        </p>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close photo viewer"
          className="min-h-[42px] px-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFFCF5]/16 border border-white/20 text-[#FFFCF5] text-xs font-semibold tracking-wide hover:bg-[#FFFCF5] hover:text-[#0B140E] transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span>Close</span>
        </button>
      </div>

      {/* Centered photograph or video — clicking empty backdrop anywhere around it closes */}
      <div className="relative flex-1 flex items-center justify-center my-3 sm:my-4 min-h-0">
        {slides.length > 1 ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((index - 1 + slides.length) % slides.length);
            }}
            aria-label="Previous slide"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/12 hover:bg-white/24 text-[#FFFCF5] transition-colors mr-4 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : null}

        <div className="max-w-5xl w-full max-h-[66dvh] sm:max-h-[70dvh] flex items-center justify-center">
          {videoMedia?.kind === 'video' ? (
            <video
              key={`video-${index}-${videoMedia.src}`}
              src={videoMedia.src}
              controls
              autoPlay
              loop
              playsInline
              poster={activeSrc}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[66dvh] sm:max-h-[70dvh] w-auto max-w-full rounded-xl bg-black shadow-2xl"
            />
          ) : videoMedia?.kind === 'iframe' ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl aspect-video rounded-xl overflow-hidden bg-black shadow-2xl"
            >
              <iframe
                key={`embed-${index}-${videoMedia.src}`}
                src={videoMedia.src}
                title={slide.title || 'Scrapbook video'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="w-full h-full border-0"
              />
            </div>
          ) : videoMedia?.kind === 'external' ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full rounded-2xl overflow-hidden bg-[#101C14] shadow-2xl"
            >
              {activeSrc ? (
                <img
                  src={activeSrc}
                  alt={slide.title || asset?.alt || 'Safari video preview'}
                  referrerPolicy="no-referrer"
                  className="max-h-[64dvh] w-full object-cover opacity-55"
                />
              ) : null}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-black/35">
                <span className="w-14 h-14 rounded-full bg-[#C9A35A] text-[#0B140E] inline-flex items-center justify-center">
                  <Play className="w-6 h-6 ml-0.5 fill-current" />
                </span>
                <a
                  href={videoMedia.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors"
                >
                  Open video clip
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ) : activeSrc ? (
            <img
              key={`${slide.imageKey}-${index}-${validCustomUrl ?? 'asset'}`}
              src={activeSrc}
              alt={slide.title || asset?.alt || 'Safari photograph'}
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[66dvh] sm:max-h-[70dvh] w-auto max-w-full object-contain rounded-lg shadow-2xl animate-crossfade"
            />
          ) : null}
        </div>

        {slides.length > 1 ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((index + 1) % slides.length);
            }}
            aria-label="Next slide"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/12 hover:bg-white/24 text-[#FFFCF5] transition-colors ml-4 shrink-0 cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : null}
      </div>

      {/* Bottom caption bar + stack dots */}
      <div className="relative z-20 max-w-3xl mx-auto w-full text-center space-y-1.5 shrink-0">
        <div onClick={(e) => e.stopPropagation()} className="inline-block space-y-1">
          <h2 className="font-display text-lg sm:text-2xl text-[#FFFCF5]">
            {slide.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#F4EFE5]/75">
            {slide.caption || asset?.caption || asset?.alt}
          </p>
          {slide.coordinates || asset?.coordinates ? (
            <p className="font-mono text-[11px] text-[#C9A35A] tabular-nums">
              {slide.coordinates || asset?.coordinates}
            </p>
          ) : null}
        </div>

        {slides.length > 1 ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center gap-2 pt-2"
          >
            {slides.map((s, sIdx) => {
              const active = sIdx === index;
              const isVid = Boolean(s.videoUrl);
              return (
                <button
                  key={`${s.imageKey}-${sIdx}-${isVid ? 'vid' : 'img'}`}
                  type="button"
                  onClick={() => onChangeIndex(sIdx)}
                  aria-label={
                    isVid
                      ? `Play video slide ${sIdx + 1}`
                      : `View photo ${sIdx + 1}`
                  }
                  className={`inline-flex items-center justify-center transition-all cursor-pointer rounded-full ${
                    isVid
                      ? active
                        ? 'px-2.5 h-6 bg-[#C9A35A] text-[#0B140E]'
                        : 'px-2 h-6 bg-white/15 text-[#FFFCF5] hover:bg-white/25'
                      : active
                        ? 'w-7 h-2 bg-[#C9A35A]'
                        : 'w-2 h-2 bg-white/30 hover:bg-white/55'
                  }`}
                >
                  {isVid ? <Play className="w-3 h-3 fill-current" /> : null}
                </button>
              );
            })}
          </div>
        ) : null}

        {slides.length > 1 ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex sm:hidden items-center justify-center gap-4 pt-1.5"
          >
            <button
              type="button"
              onClick={() => onChangeIndex((index - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
              className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-white/12 text-[#FFFCF5]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((index + 1) % slides.length)}
              aria-label="Next slide"
              className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-white/12 text-[#FFFCF5]"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modalContent;
  return createPortal(modalContent, document.body);
}

