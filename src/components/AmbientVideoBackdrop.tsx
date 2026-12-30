import { useEffect, useRef, useState } from 'react';

export interface AmbientVideoSource {
  src: string;
  poster?: string;
}

interface AmbientVideoBackdropProps {
  videos: AmbientVideoSource[];
  intervalMs?: number;
  className?: string;
  mediaClassName?: string;
}

export function AmbientVideoBackdrop({
  videos,
  intervalMs = 8500,
  className = '',
  mediaClassName = 'opacity-55',
}: AmbientVideoBackdropProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [allowMotion] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const safeIndex = videos.length > 0 ? activeIndex % videos.length : 0;

  useEffect(() => {
    if (!allowMotion) return;
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === safeIndex) {
        vid.currentTime = 0;
        const promise = vid.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => {});
        }
      } else {
        vid.pause();
      }
    });
  }, [safeIndex, allowMotion, videos.length]);

  useEffect(() => {
    if (!allowMotion || videos.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % videos.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [allowMotion, videos.length, intervalMs]);

  if (videos.length === 0) return null;

  if (!allowMotion) {
    const first = videos[0];
    return first.poster ? (
      <div aria-hidden="true" className={`overflow-hidden ${className}`}>
        <img
          src={first.poster}
          alt=""
          className={`w-full h-full object-cover ${mediaClassName}`}
        />
      </div>
    ) : null;
  }

  return (
    <div aria-hidden="true" className={`overflow-hidden ${className}`}>
      {videos.map((item, idx) => {
        const isCurrent = idx === safeIndex;
        const isNext = videos.length > 1 && idx === (safeIndex + 1) % videos.length;
        return (
          <video
            key={`${item.src}-${idx}`}
            ref={(el) => {
              videoRefs.current[idx] = el;
            }}
            src={item.src}
            poster={item.poster}
            muted
            loop
            playsInline
            autoPlay={isCurrent}
            preload={idx === 0 || isCurrent ? 'auto' : isNext ? 'metadata' : 'none'}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-out ${mediaClassName} ${
              isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          />
        );
      })}
    </div>
  );
}
