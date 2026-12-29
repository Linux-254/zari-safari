import { ArrowLeft, ArrowRight, ExternalLink, Play, X } from 'lucide-react';
import { useEffect } from 'react';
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
  if (!trimmed || !/^https:\/\/[^\s]+$/i.test(trimmed)) return null;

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
        onClose();
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((index + 1) % slides.length);
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((index - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [index, slides.length, onClose, onChangeIndex]);

  if (index === null || !slides[index]) return null;
  const slide = slides[index];
  const asset = MEDIA_ASSETS[slide.imageKey];
  const validCustomUrl =
    slide.imageUrl && /^https:\/\/[^\s]+$/i.test(slide.imageUrl.trim())
      ? slide.imageUrl.trim()
      : null;
  const activeSrc = validCustomUrl || asset?.src;
  const videoMedia = resolveVideoMedia(slide.videoUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={slide.title}
      className="fixed inset-0 z-[70] bg-[#060a07]/95 backdrop-blur-2xl flex flex-col justify-between p-5 sm:p-8 animate-page-enter"
    >
      {/* Top minimal chrome */}
      <div className="flex items-center justify-between gap-4">
        <p className="font-script text-base text-[#E5BE73]">
          {slide.location || ''}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-white/10 text-[#FFFCF5] hover:bg-white/20 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Centered full-bleed photograph or video */}
      <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
        {slides.length > 1 ? (
          <button
            type="button"
            onClick={() => onChangeIndex((index - 1 + slides.length) % slides.length)}
            aria-label="Previous slide"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-[#FFFCF5] transition-colors mr-4 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : null}

        <div className="max-w-5xl w-full max-h-[72vh] flex items-center justify-center overflow-hidden">
          {videoMedia?.kind === 'video' ? (
            <video
              key={`video-${index}-${videoMedia.src}`}
              src={videoMedia.src}
              controls
              playsInline
              poster={activeSrc}
              className="max-h-[72vh] w-full max-w-4xl rounded-xl bg-black"
            />
          ) : videoMedia?.kind === 'iframe' ? (
            <div className="w-full max-w-4xl aspect-video rounded-xl overflow-hidden bg-black">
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
            <div className="relative max-w-3xl w-full rounded-2xl overflow-hidden bg-[#101C14]">
              {activeSrc ? (
                <img
                  src={activeSrc}
                  alt={slide.title || asset?.alt || 'Safari video preview'}
                  referrerPolicy="no-referrer"
                  className="max-h-[64vh] w-full object-cover opacity-55"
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
              className="max-h-[72vh] w-auto max-w-full object-contain animate-crossfade"
            />
          ) : null}
        </div>

        {slides.length > 1 ? (
          <button
            type="button"
            onClick={() => onChangeIndex((index + 1) % slides.length)}
            aria-label="Next slide"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-[#FFFCF5] transition-colors ml-4 shrink-0 cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : null}
      </div>

      {/* Bottom caption bar + stack dots */}
      <div className="max-w-3xl mx-auto w-full text-center space-y-1.5">
        <h2 className="font-display text-xl sm:text-2xl text-[#FFFCF5]">
          {slide.title}
        </h2>
        <p className="text-sm text-[#F4EFE5]/75">
          {slide.caption || asset?.caption || asset?.alt}
        </p>
        {slide.coordinates || asset?.coordinates ? (
          <p className="font-mono text-[11px] text-[#C9A35A] tabular-nums">
            {slide.coordinates || asset?.coordinates}
          </p>
        ) : null}

        {slides.length > 1 ? (
          <div className="flex items-center justify-center gap-2 pt-2.5">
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
          <div className="flex sm:hidden items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onChangeIndex((index - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
              className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-white/10 text-[#FFFCF5]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((index + 1) % slides.length)}
              aria-label="Next slide"
              className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-white/10 text-[#FFFCF5]"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
