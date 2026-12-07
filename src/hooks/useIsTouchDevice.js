import { useEffect, useState } from 'react';

function detectTouchOrCompact() {
  if (typeof window === 'undefined') return false;
  const coarseOnly =
    window.matchMedia('(pointer: coarse)').matches &&
    !window.matchMedia('(hover: hover)').matches;
  return coarseOnly || window.innerWidth <= 860;
}

/**
 * Returns true on touch-first devices (phones/tablets) or compact viewports (<= 860px)
 * so vertical touch scrolling is never hijacked by drag gestures while desktop keeps full drag.
 */
export function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(detectTouchOrCompact);

  useEffect(() => {
    const sync = () => setIsTouch(detectTouchOrCompact());
    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const mqWidth = window.matchMedia('(max-width: 860px)');
    sync();
    mqCoarse.addEventListener?.('change', sync);
    mqWidth.addEventListener?.('change', sync);
    window.addEventListener('orientationchange', sync, { passive: true });
    return () => {
      mqCoarse.removeEventListener?.('change', sync);
      mqWidth.removeEventListener?.('change', sync);
      window.removeEventListener('orientationchange', sync);
    };
  }, []);

  return isTouch;
}
