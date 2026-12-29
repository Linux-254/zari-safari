import { useEffect, useRef, useState } from 'react';

interface ScrollProgressState {
  traverseProgress: number;
  pinProgress: number;
  reducedMotion: boolean;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function useVerticalScrollProgress<T extends HTMLElement = HTMLElement>(
  stickyTopPx = 80
) {
  const ref = useRef<T | null>(null);
  const [state, setState] = useState<ScrollProgressState>({
    traverseProgress: 0.25,
    pinProgress: 0,
    reducedMotion: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = mql.matches;

    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;

      if (reduced) {
        setState((prev) =>
          prev.reducedMotion
            ? prev
            : { traverseProgress: 0.5, pinProgress: 0, reducedMotion: true }
        );
        return;
      }

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const totalTraverse = vh + rect.height;
      const traverse = totalTraverse > 0 ? clamp01((vh - rect.top) / totalTraverse) : 0;

      const stickyHeight = Math.max(1, vh - stickyTopPx);
      const pinSpan = Math.max(1, rect.height - stickyHeight);
      const pin = clamp01((stickyTopPx - rect.top) / pinSpan);

      setState((prev) => {
        if (
          !prev.reducedMotion &&
          Math.abs(prev.traverseProgress - traverse) < 0.0005 &&
          Math.abs(prev.pinProgress - pin) < 0.0005
        ) {
          return prev;
        }
        return {
          traverseProgress: traverse,
          pinProgress: pin,
          reducedMotion: false,
        };
      });
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(measure);
      }
    };

    const handleMotionChange = () => {
      reduced = mql.matches;
      schedule();
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    mql.addEventListener('change', handleMotionChange);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && ref.current) {
      observer = new ResizeObserver(schedule);
      observer.observe(ref.current);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      mql.removeEventListener('change', handleMotionChange);
      observer?.disconnect();
    };
  }, [stickyTopPx]);

  return { ref, ...state };
}
