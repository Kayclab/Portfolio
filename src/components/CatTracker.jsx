import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function CatTracker() {
  const scrollWrapRef = useRef(null);
  const containerRef = useRef(null);
  const heartIdRef = useRef(0);
  const isVisibleRef = useRef(true);

  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hearts, setHearts] = useState([]);

  const targetEyeX = useMotionValue(0);
  const targetEyeY = useMotionValue(0);
  const targetHeadRotate = useMotionValue(0);

  const eyeX = useSpring(targetEyeX, { stiffness: 320, damping: 26, mass: 0.35 });
  const eyeY = useSpring(targetEyeY, { stiffness: 320, damping: 26, mass: 0.35 });
  const headRotate = useSpring(targetHeadRotate, { stiffness: 180, damping: 20 });

  // Continuous multi-section scroll journey: Hero ("FOLI[CAT]") -> [data-cat-slot] anchors
  useEffect(() => {
    const wrap = scrollWrapRef.current;
    if (!wrap) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let waypoints = [];
    let syncActiveState = () => { };

    const measureWaypoints = () => {
      const slotEls = Array.from(document.querySelectorAll('[data-cat-slot]'));
      if (!slotEls.length) {
        waypoints = [];
        return;
      }

      const prevPosition = wrap.style.position;
      const prevLeft = wrap.style.left;
      const prevTop = wrap.style.top;
      const prevZIndex = wrap.style.zIndex;
      const prevTransform = wrap.style.transform;

      wrap.style.position = '';
      wrap.style.left = '';
      wrap.style.top = '';
      wrap.style.zIndex = '';
      wrap.style.transform = 'none';

      const fromRect = wrap.getBoundingClientRect();
      const heroDocX = fromRect.left + window.scrollX + fromRect.width / 2;
      const heroDocY = fromRect.top + window.scrollY + fromRect.height / 2;

      const allTriggers = ScrollTrigger.getAll();

      waypoints = slotEls.map((slot) => {
        const toRect = slot.getBoundingClientRect();
        const sectionSelector = slot.getAttribute('data-cat-section');
        const triggerEl = (sectionSelector && document.querySelector(sectionSelector)) || slot.parentElement || slot;
        const pinDistance = Number(slot.getAttribute('data-cat-pin') || 0);

        const toDocX = toRect.left + window.scrollX + toRect.width / 2;
        const toDocY = toRect.top + window.scrollY + toRect.height / 2;

        // If this section has an external GSAP pin (e.g. SkillsSection 1800px pin),
        // derive exact entry & exit document Y from its ScrollTrigger start/end.
        const externalPin =
          pinDistance > 0
            ? allTriggers.find((st) => st.trigger === triggerEl && st.pin && st.vars?.refreshPriority !== -1)
            : null;

        let entryDy = toDocY - heroDocY;
        let exitDy = entryDy;

        if (externalPin) {
          const trigRect = triggerEl.getBoundingClientRect();
          const slotOffsetInTrigger = toRect.top - trigRect.top + toRect.height / 2;
          entryDy = externalPin.start + slotOffsetInTrigger - heroDocY;
          exitDy = externalPin.end + slotOffsetInTrigger - heroDocY;
        }

        return {
          slotEl: slot,
          triggerEl,
          pinDistance,
          fromWidth: fromRect.width,
          fromHeight: fromRect.height,
          dx: toDocX - heroDocX,
          entryDy,
          exitDy,
          scale: fromRect.width > 0 ? toRect.width / fromRect.width : 1,
        };
      });

      wrap.style.position = prevPosition;
      wrap.style.left = prevLeft;
      wrap.style.top = prevTop;
      wrap.style.zIndex = prevZIndex;
      wrap.style.transform = prevTransform;
    };

    const mm = gsap.matchMedia();

        mm.add(
          {
            isDesktopPin: '(min-width: 861px) and (min-height: 540px)',
            isCompact: '(max-width: 860px), (max-height: 539px)',
          },
          (matchCtx) => {
            const { isDesktopPin } = matchCtx.conditions;

            measureWaypoints();

        const onRefresh = () => {
          measureWaypoints();
          syncActiveState();
        };
        ScrollTrigger.addEventListener('refresh', onRefresh);

          const segTriggers = [];
          let pinTrigger = null;
          let pinToFixedSlotFn = null;

          waypoints.forEach((wp, idx) => {
            const midTilt = idx % 2 === 0 ? -9 : 9;
            const hasPin = wp.pinDistance > 0 && isDesktopPin;

            const getFromState = () => {
              if (idx === 0) return { dx: 0, dy: 0, scale: 1 };
              const prev = waypoints[idx - 1];
              return {
                dx: prev?.dx ?? 0,
                dy: prev?.exitDy ?? 0,
                scale: prev?.scale ?? 1,
              };
            };

            const getToState = () => {
              const cur = waypoints[idx] ?? wp;
              return {
                dx: cur.dx,
                dy: cur.entryDy,
                scale: cur.scale,
              };
            };

            const applyInterpolated = (p) => {
              const from = getFromState();
              const to = getToState();
              const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
              const arcScale = (from.scale + to.scale) * 0.5 - Math.sin(Math.PI * p) * 0.06;
              const x = from.dx + (to.dx - from.dx) * eased;
              const y = from.dy + (to.dy - from.dy) * eased;
              const scale =
                p <= 0 ? from.scale : p >= 1 ? to.scale : arcScale + (to.scale - from.scale) * (eased - 0.5) * 0.5;
              const rotation = Math.sin(Math.PI * p) * midTilt;

              gsap.set(wrap, {
                position: '',
                left: '',
                top: '',
                zIndex: '',
                x,
                y,
                scale,
                rotation,
              });
            };

            const segSt = ScrollTrigger.create({
              trigger: wp.triggerEl,
              start: 'top bottom',
              end: hasPin ? 'top top' : 'top 14%',
              refreshPriority: -1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                applyInterpolated(self.progress);
              },
              onLeave: () => {
                const to = getToState();
                gsap.set(wrap, {
                  position: '',
                  left: '',
                  top: '',
                  zIndex: '',
                  x: to.dx,
                  y: to.dy,
                  scale: to.scale,
                  rotation: 0,
                });
              },
              onLeaveBack: () => {
                const from = getFromState();
                gsap.set(wrap, {
                  position: '',
                  left: '',
                  top: '',
                  zIndex: '',
                  x: from.dx,
                  y: from.dy,
                  scale: from.scale,
                  rotation: 0,
                });
              },
            });
            segTriggers.push({ st: segSt, getFromState, getToState, applyInterpolated });

            // Anchor cat with position: fixed at the exact bottom-left slot throughout the pinned section
            if (hasPin) {
              const pinToFixedSlot = () => {
                const cur = waypoints[idx] ?? wp;
                const r = cur.slotEl.getBoundingClientRect();
                const scale = cur.fromWidth > 0 ? r.width / cur.fromWidth : cur.scale;
                gsap.set(wrap, {
                  position: 'fixed',
                  left: r.left + r.width / 2 - cur.fromWidth / 2,
                  top: r.top + r.height / 2 - cur.fromHeight / 2,
                  x: 0,
                  y: 0,
                  scale,
                  rotation: 0,
                  zIndex: 30,
                });
              };
              pinToFixedSlotFn = pinToFixedSlot;

              const releaseBefore = () => {
                const cur = waypoints[idx] ?? wp;
                gsap.set(wrap, {
                  position: '',
                  left: '',
                  top: '',
                  zIndex: '',
                  x: cur.dx,
                  y: cur.entryDy,
                  scale: cur.scale,
                  rotation: 0,
                });
              };

              const releaseAfter = () => {
                const cur = waypoints[idx] ?? wp;
                gsap.set(wrap, {
                  position: '',
                  left: '',
                  top: '',
                  zIndex: '',
                  x: cur.dx,
                  y: cur.exitDy,
                  scale: cur.scale,
                  rotation: 0,
                });
              };

              pinTrigger = ScrollTrigger.create({
                trigger: wp.triggerEl,
                start: 'top top',
                end: `+=${wp.pinDistance}`,
                refreshPriority: -1,
                invalidateOnRefresh: true,
                onEnter: pinToFixedSlot,
                onEnterBack: pinToFixedSlot,
                onLeave: releaseAfter,
                onLeaveBack: releaseBefore,
              });
            }
          });

          syncActiveState = () => {
            if (pinTrigger && pinTrigger.isActive && pinToFixedSlotFn) {
              pinToFixedSlotFn();
              return;
            }
            const y = window.scrollY;
            let matched = false;
            for (let i = segTriggers.length - 1; i >= 0; i--) {
              const { st, getToState, applyInterpolated } = segTriggers[i];
              if (st.isActive) {
                applyInterpolated(st.progress);
                matched = true;
                break;
              }
              if (y >= st.end) {
                const to = getToState();
                gsap.set(wrap, {
                  position: '',
                  left: '',
                  top: '',
                  zIndex: '',
                  x: to.dx,
                  y: to.dy,
                  scale: to.scale,
                  rotation: 0,
                });
                matched = true;
                break;
              }
            }
            if (!matched) {
              gsap.set(wrap, {
                position: '',
                left: '',
                top: '',
                zIndex: '',
                x: 0,
                y: 0,
                scale: 1,
                rotation: 0,
              });
            }
          };

          return () => {
            ScrollTrigger.removeEventListener('refresh', onRefresh);
          };
      });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad, { once: true });

    const rafRefresh = requestAnimationFrame(() => ScrollTrigger.refresh());

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRefresh);
      window.removeEventListener('load', onLoad);
      mm.revert();
    };
  }, []);

  // Track viewport visibility so offscreen pointermove & blink timers do zero work
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: '120px 0px 120px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Natural periodic blink
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let timeoutId;
    let closeId;
    const scheduleBlink = () => {
      const delay = 2800 + Math.random() * 2600;
      timeoutId = setTimeout(() => {
        if (!isVisibleRef.current || document.visibilityState === 'hidden') {
          scheduleBlink();
          return;
        }
        setIsBlinking(true);
        closeId = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 140);
      }, delay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(closeId);
    };
  }, []);

  // Cursor tracking for eyes + subtle head tilt (rAF-throttled & skipped when offscreen)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastClientX = 0;
    let lastClientY = 0;

    const flushPointer = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el || !isVisibleRef.current) return;

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.52;

      const dx = lastClientX - centerX;
      const dy = lastClientY - centerY;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(1, Math.hypot(dx, dy) / 280);

      targetEyeX.set(Math.cos(angle) * 4.5 * dist);
      targetEyeY.set(Math.sin(angle) * 3.2 * dist);
      targetHeadRotate.set(Math.max(-6, Math.min(6, (dx / window.innerWidth) * 10)));
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch' || !isVisibleRef.current) return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(flushPointer);
      }
    };

    const handlePointerLeave = () => {
      targetEyeX.set(0);
      targetEyeY.set(0);
      targetHeadRotate.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [targetEyeX, targetEyeY, targetHeadRotate]);

  // Spawn exactly 3 black hearts simultaneously on every click
  const handleClick = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const presets = [
      { leftPct: 36 + (Math.random() - 0.5) * 5, driftX: -24 + (Math.random() - 0.5) * 8, riseY: -62, size: '0.95rem', rotate: -14 },
      { leftPct: 49 + (Math.random() - 0.5) * 5, driftX: 2 + (Math.random() - 0.5) * 8, riseY: -76, size: '1.35rem', rotate: 6 },
      { leftPct: 62 + (Math.random() - 0.5) * 5, driftX: 24 + (Math.random() - 0.5) * 8, riseY: -58, size: '1.08rem', rotate: 16 },
    ];

    const newBatch = presets.map((p) => ({
      id: ++heartIdRef.current,
      ...p,
    }));

    setHearts((prev) => [...prev.slice(-12), ...newBatch]);

    const batchIds = new Set(newBatch.map((h) => h.id));
    setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !batchIds.has(h.id)));
    }, 1150);
  };

  const eyesClosed = isHovered || isBlinking;

  return (
    <div ref={scrollWrapRef} className="cat-scroll-wrap">
      <motion.div
        ref={containerRef}
        role="button"
        tabIndex={0}
        aria-label="Maskot kucing interaktif"
        className="cat-tracker"
        style={{ rotate: headRotate }}
        initial={{ opacity: 0, y: -24, scale: 0.88 }}
        animate={{
          opacity: 1,
          y: isHovered ? -4 : 0,
          scale: isHovered ? 1.04 : 1,
        }}
        transition={{
          opacity: { duration: 0.5, delay: 0.2 },
          y: { duration: 0.5, ease: 'easeOut' },
          scale: { type: 'spring', stiffness: 300, damping: 20 },
        }}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
      >
        <img
          src="/cat%20base.webp"
          alt=""
          className="cat-layer"
          fetchPriority="high"
          decoding="async"
          draggable={false}
        />

        <div className="cat-eyes-anchor">
          <motion.img
            src="/cat%20eyes.webp"
            alt=""
            className="cat-eyes-img"
            style={{ x: eyeX, y: eyeY }}
            animate={{ scaleY: eyesClosed ? 0.08 : 1 }}
            transition={{ duration: 0.12, ease: 'easeInOut' }}
            fetchPriority="high"
            decoding="async"
            draggable={false}
          />
        </div>

        {/* 3 simultaneous black hearts on click */}
        <AnimatePresence>
          {hearts.map((heart) => (
            <motion.span
              key={heart.id}
              className="cat-heart"
              style={{ left: `${heart.leftPct}%`, fontSize: heart.size }}
              initial={{ opacity: 0, y: 4, x: 0, scale: 0.35, rotate: 0 }}
              animate={{
                opacity: [0, 1, 0.9, 0],
                y: heart.riseY,
                x: heart.driftX,
                scale: [0.4, 1.12, 1],
                rotate: heart.rotate,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            >
              ♥
            </motion.span>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
