import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useEffect } from 'react';
import { MEDIA_ASSETS } from '../lib/media';
import { ImageKey } from '../lib/types';

export interface LightboxSlide {
  imageKey: ImageKey;
  imageUrl?: string;
  title: string;
  location?: string;
  caption?: string;
  coordinates?: string;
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={slide.title}
      className="fixed inset-0 z-[70] bg-[#060a07]/95 backdrop-blur-2xl flex flex-col justify-between p-5 sm:p-8 animate-page-enter"
    >
      {/* Top minimal chrome */}
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-xs text-[#F4EFE5]/70 tabular-nums">
          {String(index + 1).padStart(2, '0')} /{' '}
          {String(slides.length).padStart(2, '0')}
          {slide.location ? ` · ${slide.location}` : ''}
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

      {/* Centered full-bleed photograph */}
      <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
        {slides.length > 1 ? (
          <button
            type="button"
            onClick={() => onChangeIndex((index - 1 + slides.length) % slides.length)}
            aria-label="Previous photograph"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-[#FFFCF5] transition-colors mr-4 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : null}

        <div className="max-w-5xl w-full max-h-[72vh] flex items-center justify-center overflow-hidden">
          {activeSrc ? (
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
            aria-label="Next photograph"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-[#FFFCF5] transition-colors ml-4 shrink-0 cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : null}
      </div>

      {/* Bottom caption bar */}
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
          <div className="flex sm:hidden items-center justify-center gap-4 pt-3">
            <button
              type="button"
              onClick={() => onChangeIndex((index - 1 + slides.length) % slides.length)}
              aria-label="Previous photograph"
              className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-white/10 text-[#FFFCF5]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((index + 1) % slides.length)}
              aria-label="Next photograph"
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
