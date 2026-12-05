import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

const FRAMER_STEP_CONFIG = {
  spacing: 74,
  centerTop: 88,
  backScale: 0.88,
  backOpacity: 0.62,
  smoothing: 200,
  inertia: 180,
  sensitivity: 100,
  autoplay: true,
  autoplayIntervalMs: 2000,
  direction: 1,
  pauseOnHover: true,
};

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function wrapIndex(n, total) {
  if (total <= 0) return 0;
  return ((n % total) + total) % total;
}

function ProjectCoverVisual({ item, categoryId }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(item.image) && !imgFailed;

  if (showImage) {
    return (
      <img
        src={item.image}
        alt={item.title}
        className="step-cover-img"
        draggable="false"
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <div className="step-cover-empty" aria-hidden="true">
      <div className="step-cover-empty-frame">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="M21 16l-5.2-5.2a1.5 1.5 0 0 0-2.1 0L7 17.5" />
        </svg>
        <span className="step-cover-empty-path">/projects/{categoryId}/</span>
      </div>
    </div>
  );
}

export default function StepCarousel3D({
  category,
  expandedId,
  overlayCardId,
  onExpandCard,
  onOpenFullDetails,
}) {
  const items = category.items || [];
  const total = items.length;

  const stageRef = useRef(null);

  // Continuous Framer 3D Step physics state
  const physRef = useRef({
    x: 0,
    S: 0,
    C: 0,
    lastFrame: 0,
    lastInputTime: 0,
    lastDragTime: 0,
    isDragging: false,
    isHovered: false,
    isOverlayOpen: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastY: 0,
    moved: false,
    rafId: 0,
    visible: true,
  });

  const [renderPos, setRenderPos] = useState(0);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const activeLogical = Math.round(renderPos);
  const activeWrapped = wrapIndex(activeLogical, total);

  const tick = useCallback(
    (now) => {
      const p = physRef.current;
      p.rafId = 0;
      if (!p.visible) return;

      const dt = p.lastFrame ? Math.min((now - p.lastFrame) / 1000, 0.05) : 1 / 60;
      p.lastFrame = now;

      if (!p.isDragging && now - p.lastInputTime > 70) {
        if (Math.abs(p.C) > 0.001) {
          const tau = Math.max(0.001, FRAMER_STEP_CONFIG.inertia / 1000);
          const decay = Math.exp(-dt / tau);
          p.S += p.C * tau * (1 - decay);
          p.C *= decay;
        } else if (now - p.lastInputTime > 140) {
          p.S = Math.round(p.S);
        }
      }

      const smoothTau = Math.max(0.001, FRAMER_STEP_CONFIG.smoothing / 1000);
      p.x += (p.S - p.x) * (1 - Math.exp(-dt / smoothTau));
      if (Math.abs(p.S - p.x) < 1e-4) {
        p.x = p.S;
      }

      if (total > 0 && Math.abs(p.x) > total * 1000) {
        const shift = Math.trunc(p.x / total) * total;
        p.x -= shift;
        p.S -= shift;
      }

      setRenderPos(p.x);

      const settled =
        !p.isDragging &&
        Math.abs(p.C) <= 0.001 &&
        Math.abs(p.S - p.x) < 1e-4 &&
        Math.abs(p.S - Math.round(p.S)) < 1e-4;

      if (!settled) {
        p.rafId = requestAnimationFrame(tick);
      } else {
        p.lastFrame = 0;
      }
    },
    [total]
  );

  const wakeLoop = useCallback(() => {
    const p = physRef.current;
    if (!p.rafId && p.visible) {
      p.rafId = requestAnimationFrame(tick);
    }
  }, [tick]);

  useEffect(() => {
    physRef.current.isOverlayOpen = Boolean(expandedId);
    if (!expandedId) {
      wakeLoop();
    }
  }, [expandedId, wakeLoop]);

  // Step to next card every 2 seconds, pausing cleanly between steps and on hover/drag
  useEffect(() => {
    if (!FRAMER_STEP_CONFIG.autoplay || total <= 1) return;

    const timer = window.setInterval(() => {
      const p = physRef.current;
      const now = performance.now();
      if (
        !p.visible ||
        p.isDragging ||
        p.isOverlayOpen ||
        (p.isHovered && FRAMER_STEP_CONFIG.pauseOnHover) ||
        now - p.lastInputTime < FRAMER_STEP_CONFIG.autoplayIntervalMs
      ) {
        return;
      }
      p.S = Math.round(p.S) + FRAMER_STEP_CONFIG.direction;
      p.C = 0;
      wakeLoop();
    }, FRAMER_STEP_CONFIG.autoplayIntervalMs);

    return () => window.clearInterval(timer);
  }, [total, wakeLoop]);

  useEffect(() => {
    const p = physRef.current;
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      wakeLoop();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        p.visible = entries.some((entry) => entry.isIntersecting);
        if (p.visible) {
          wakeLoop();
        } else if (p.rafId) {
          cancelAnimationFrame(p.rafId);
          p.rafId = 0;
          p.lastFrame = 0;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (p.rafId) cancelAnimationFrame(p.rafId);
    };
  }, [wakeLoop]);

  const jumpToLogical = useCallback(
    (targetLogical) => {
      const p = physRef.current;
      p.S = targetLogical;
      p.C = 0;
      p.lastInputTime = performance.now();
      wakeLoop();
    },
    [wakeLoop]
  );

  const stepBy = useCallback(
    (delta) => {
      const p = physRef.current;
      p.S = Math.round(p.S) + delta;
      p.C = 0;
      p.lastInputTime = performance.now();
      wakeLoop();
    },
    [wakeLoop]
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const onWheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || !total) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();

      const p = physRef.current;
      const normDelta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 320 : 1);
      const clamped = clamp(normDelta, -280, 280);
      const stepDelta =
        (clamped / FRAMER_STEP_CONFIG.spacing) * (FRAMER_STEP_CONFIG.sensitivity / 100);

      p.S += stepDelta;
      p.C = 0;
      p.lastInputTime = performance.now();
      wakeLoop();
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
    };
  }, [total, wakeLoop]);

  const handlePointerEnter = () => {
    physRef.current.isHovered = true;
  };

  const handlePointerLeave = () => {
    physRef.current.isHovered = false;
    wakeLoop();
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const p = physRef.current;
    if (p.pointerId !== null) return;

    p.pointerId = e.pointerId;
    p.startX = e.clientX;
    p.startY = e.clientY;
    p.lastY = e.clientY;
    p.lastDragTime = performance.now();
    p.moved = false;
    p.C = 0;
    p.isDragging = true;
    p.S = p.x;
    setIsDraggingUI(true);

    e.currentTarget.setPointerCapture?.(e.pointerId);
    wakeLoop();
  };

  const handlePointerMove = (e) => {
    const p = physRef.current;
    if (p.pointerId !== e.pointerId || !p.isDragging) return;

    if (!p.moved && Math.hypot(e.clientX - p.startX, e.clientY - p.startY) > 5) {
      p.moved = true;
    }

    const now = performance.now();
    const dt = Math.max(8, now - p.lastDragTime) / 1000;
    const deltaSteps =
      ((p.lastY - e.clientY) / FRAMER_STEP_CONFIG.spacing) *
      (FRAMER_STEP_CONFIG.sensitivity / 100);

    p.S += deltaSteps;
    p.C = clamp(p.C * 0.35 + (deltaSteps / dt) * 0.65, -14, 14);
    p.lastY = e.clientY;
    p.lastDragTime = p.lastInputTime = now;
    wakeLoop();
  };

  const handlePointerUpOrCancel = (e) => {
    const p = physRef.current;
    if (p.pointerId !== e.pointerId) return;
    const cancelled = e.type !== 'pointerup';

    p.isDragging = false;
    p.pointerId = null;
    setIsDraggingUI(false);

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (cancelled || performance.now() - p.lastDragTime > 100) {
      p.C = 0;
    }
    p.lastInputTime = performance.now();
    wakeLoop();
  };

  const handleKeyDown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'Enter' && items[activeWrapped]) {
      e.preventDefault();
      onExpandCard(items[activeWrapped], category.label);
    }
  };

  // Centered 3-card Vertical Image Stack: middle card (r = 0) is frontmost,
  // top (r = -1) and bottom (r = +1) sit behind it with faded opacity & smaller scale
  const centerRound = Math.round(renderPos);
  const slots = [];
  for (let offset = -2; offset <= 2; offset++) {
    const logical = centerRound + offset;
    const r = logical - renderPos;
    const absR = Math.abs(r);
    const itemIdx = wrapIndex(logical, total);
    const item = items[itemIdx];
    if (!item) continue;

    const centerFocus = 1 - smoothstep(0, 1, absR);
    const edgeFade = 1 - smoothstep(1.05, 1.85, absR);
    const d = FRAMER_STEP_CONFIG.centerTop + r * FRAMER_STEP_CONFIG.spacing;
    const scale =
      FRAMER_STEP_CONFIG.backScale +
      (1 - FRAMER_STEP_CONFIG.backScale) * centerFocus -
      0.08 * smoothstep(1, 1.85, absR);
    const opacity =
      (FRAMER_STEP_CONFIG.backOpacity +
        (1 - FRAMER_STEP_CONFIG.backOpacity) * centerFocus) *
      edgeFade;

    if (opacity <= 0.01) continue;

    const isFrontCard = logical === activeLogical;
    const zIndex = Math.round(40 - absR * 12);

    slots.push({
      slotKey: `${item.id}-slot-${logical}`,
      logical,
      r,
      absR,
      itemIdx,
      item,
      d,
      scale,
      opacity,
      brightness: 0.72 + 0.28 * centerFocus,
      zIndex,
      isFrontCard,
      attachLayoutId: false,
      isExpanded: false,
    });
  }

  if (overlayCardId) {
    let bestSlot = null;
    for (const s of slots) {
      if (s.item.id !== overlayCardId) continue;
      if (!bestSlot || Math.abs(s.r) < Math.abs(bestSlot.r)) {
        bestSlot = s;
      }
    }
    if (bestSlot) {
      bestSlot.attachLayoutId = true;
      bestSlot.isExpanded = expandedId === bestSlot.item.id;
    }
  }

  return (
    <div className="project-column">
      <h3 className="project-category-heading">{category.label}</h3>

      <div
        ref={stageRef}
        data-lenis-prevent
        className={`step-carousel-stage ${isDraggingUI ? 'is-dragging' : ''}`}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${category.label} 3D step carousel`}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onKeyDown={handleKeyDown}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className="step-carousel-deck">
          {slots.map((slot) => {
            if (slot.isExpanded) return null;

            const cardTransform = `translate3d(0px, ${slot.d}px, 0px) scale(${slot.scale})`;

            return (
              <motion.article
                key={slot.slotKey}
                layoutId={slot.attachLayoutId ? `project-card-${slot.item.id}` : undefined}
                className={`step-card ${slot.isFrontCard ? 'is-front' : ''}`}
                style={{
                  zIndex: slot.zIndex,
                  opacity: slot.opacity,
                  filter: `brightness(${slot.brightness.toFixed(2)})`,
                  transform: cardTransform,
                }}
                onClick={() => {
                  if (physRef.current.moved) return;
                  if (!slot.isFrontCard) {
                    jumpToLogical(slot.logical);
                  } else {
                    onExpandCard(slot.item, category.label);
                  }
                }}
              >
                <div className="step-cover">
                  <div className="step-cover-header">
                    <h4 className="step-cover-title">{slot.item.title}</h4>
                    <button
                      type="button"
                      className="step-card-details-btn"
                      onPointerDown={(ev) => ev.stopPropagation()}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onOpenFullDetails(slot.item, category.label);
                      }}
                    >
                      View Details
                    </button>
                  </div>

                  <div className="step-cover-media-box">
                    <ProjectCoverVisual item={slot.item} categoryId={category.id} />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Step Controls & Indicator Dots */}
      <div className="step-carousel-controls">
        <button
          type="button"
          className="step-nav-btn"
          onClick={() => stepBy(-1)}
          aria-label={`Previous ${category.label}`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M18 15l-6-6-6 6" />
          </svg>
        </button>

        <div className="step-dots" role="tablist" aria-label={`${category.label} slides`}>
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeWrapped}
              aria-label={`Go to ${item.title}`}
              className={`step-dot ${idx === activeWrapped ? 'is-active' : ''}`}
              onClick={() => {
                let diff = idx - activeWrapped;
                if (diff > total / 2) diff -= total;
                if (diff < -total / 2) diff += total;
                jumpToLogical(activeLogical + diff);
              }}
            />
          ))}
        </div>

        <button
          type="button"
          className="step-nav-btn"
          onClick={() => stepBy(1)}
          aria-label={`Next ${category.label}`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
