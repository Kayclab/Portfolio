// Reference-counted page scroll lock compatible with Lenis, iOS Safari, and nested modals.
let lockCount = 0;
let prevBodyOverflow = '';
let prevHtmlOverflow = '';

export function lockPageScroll() {
  if (typeof document === 'undefined') return;
  if (lockCount === 0) {
    prevBodyOverflow = document.body.style.overflow;
    prevHtmlOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop?.();
  }
  lockCount += 1;
}

export function unlockPageScroll() {
  if (typeof document === 'undefined' || lockCount === 0) return;
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.documentElement.style.overflow = prevHtmlOverflow;
    document.body.style.overflow = prevBodyOverflow;
    window.__lenis?.start?.();
  }
}
