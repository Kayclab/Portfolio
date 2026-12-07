import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { lockPageScroll, unlockPageScroll } from '../utils/scrollLock.js';

const TAU = Math.PI * 2;
const FRONT_ANGLE = Math.PI / 2;

function pseudoRand(i, seed) {
  const n = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function pad2(n) {
  return n < 10 ? `0${n}` : String(n);
}

export default function EclipseCertGallery({ certificates = [] }) {
  const rootRef = useRef(null);
  const ellipseRef = useRef(null);
  const cardRefs = useRef([]);
  const rafRef = useRef(0);
  const activeRef = useRef(false);
  const popupOpenRef = useRef(false);

  const [frontIdx, setFrontIdx] = useState(0);
  const [popupIdx, setPopupIdx] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [aspectMap, setAspectMap] = useState({});

  const n = certificates.length;

  // Match each certificate's natural aspect ratio (portrait stays portrait, landscape stays landscape)
  const cardGeo = useMemo(() => {
    return certificates.map((cert, idx) => {
      const ratio = aspectMap[cert.id] || 1.4;
      const isPortrait = ratio < 0.95;
      const baseArea = isPortrait ? 138 : 194;
      const variation = 1 + (pseudoRand(idx, 1) - 0.5) * 2 * 0.1;
      const w = Math.max(108, Math.round(baseArea * variation));
      const h = Math.max(108, Math.round(w / Math.max(0.55, Math.min(1.9, ratio))));
      return {
        w,
        h,
        rot: (pseudoRand(idx, 2) - 0.5) * 2 * 7,
      };
    });
  }, [certificates, aspectMap]);

  const geoRef = useRef(cardGeo);
  geoRef.current = cardGeo;

  const stateRef = useRef({
    offset: FRONT_ANGLE,
    vel: 0,
    last: 0,
    time: 0,
    introT: -1,
    introDone: false,
    hoverMul: 1,
    rootHover: false,
    hovered: -1,
    lift: [],
    dragging: false,
    dragMoved: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastT: 0,
    dragSign: 1,
    dragVel: 0,
    px: 0,
    py: 0,
    tpx: 0,
    tpy: 0,
    W: 0,
    H: 0,
    front: 0,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const tickRef = useRef(() => { });

  const wake = () => {
    if (!activeRef.current || rafRef.current || popupOpenRef.current) return;
    stateRef.current.last = 0;
    rafRef.current = requestAnimationFrame((now) => tickRef.current(now));
  };

  tickRef.current = (now) => {
    rafRef.current = 0;
    const st = stateRef.current;
    if (!activeRef.current || popupOpenRef.current) {
      st.last = 0;
      return;
    }

    const dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 1 / 60;
    st.last = now;
    st.time += dt;

    let keepGoing = false;
    const useIntro = !reducedMotion;

    if (!st.introDone) {
      if (!useIntro) {
        st.introDone = true;
      } else if (st.introT >= 0) {
        st.introT += dt;
        const totalIntro = 1.4 + 0.05 * Math.max(0, n - 1);
        if (st.introT >= totalIntro) st.introDone = true;
        else keepGoing = true;
      }
    }

    const targetHoverMul = st.rootHover || st.hovered >= 0 ? 0.2 : 1;
    st.hoverMul += (targetHoverMul - st.hoverMul) * (1 - Math.exp(-dt * 4));
    if (Math.abs(targetHoverMul - st.hoverMul) > 0.002) keepGoing = true;
    else st.hoverMul = targetHoverMul;

    const pSmooth = 1 - Math.exp(-dt * 5);
    st.px += (st.tpx - st.px) * pSmooth;
    st.py += (st.tpy - st.py) * pSmooth;
    if (Math.abs(st.tpx - st.px) + Math.abs(st.tpy - st.py) > 0.001) keepGoing = true;

    if (st.dragging) {
      keepGoing = true;
    } else {
      const spinning = !reducedMotion;
      const baseOmega = spinning ? ((5.5 * Math.PI) / 180) * st.hoverMul : 0;
      st.offset += (baseOmega + st.vel) * dt;
      st.vel *= Math.exp(-dt * 3.9);
      if (Math.abs(st.vel) < 0.0008) st.vel = 0;
      else keepGoing = true;
      if (spinning) keepGoing = true;
      st.offset = ((st.offset % TAU) + TAU) % TAU;
    }

    if (!reducedMotion) keepGoing = true;
    if (st.lift.length !== n) st.lift = Array(n).fill(0);

    const W = st.W;
    const H = st.H;
    const geos = geoRef.current;

    if (W > 0 && H > 0 && n > 0) {
      const parallax = 0.42;
      const respScale = W < 440 ? Math.max(0.46, W / 900) : Math.min(1, Math.max(0.54, W / 1180));
      const rx = (W / 2) * (W < 480 ? 0.82 : 0.86);
      const ry = (H / 2) * (W < 480 ? 0.72 : 0.78) * (1 + st.py * parallax * 0.14);
      const tiltDeg = -7 + st.px * parallax * 4;
      const tiltRad = (tiltDeg * Math.PI) / 180;
      const cosT = Math.cos(tiltRad);
      const sinT = Math.sin(tiltRad);
      const cx = W / 2 + st.px * parallax * 16;
      const cy = H / 2 + st.py * parallax * 10;

      const ell = ellipseRef.current;
      if (ell) {
        ell.setAttribute('cx', cx.toFixed(1));
        ell.setAttribute('cy', cy.toFixed(1));
        ell.setAttribute('rx', Math.max(1, rx).toFixed(1));
        ell.setAttribute('ry', Math.max(1, ry).toFixed(1));
        ell.setAttribute(
          'transform',
          `rotate(${tiltDeg.toFixed(2)} ${cx.toFixed(1)} ${cy.toFixed(1)})`
        );
      }

      const stepAngle = TAU / n;
      const liftLerp = 1 - Math.exp(-dt * 10);
      let bestFront = 0;
      let bestDepth = -1;

      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        const geo = geos[i];
        if (!el || !geo) continue;

        let ang = st.offset + i * stepAngle;
        let radMul = 1;
        let introAlpha = 1;
        let introScale = 1;

        if (useIntro && !st.introDone) {
          const r = st.introT < 0 ? 0 : clamp01((st.introT - i * 0.05) / 1.4);
          const ease = 1 - (1 - r) ** 4;
          radMul = 0.12 + 0.88 * ease;
          ang = ang - (1 - ease) * 2.5;
          introAlpha = clamp01(r * 2.2);
          introScale = 0.35 + 0.65 * ease;
        }

        const sinA = Math.sin(ang);
        const cosA = Math.cos(ang);
        const ex = cosA * rx * radMul;
        const ey = sinA * ry * radMul;
        const x = cx + ex * cosT - ey * sinT;
        let y = cy + ex * sinT + ey * cosT;
        if (!reducedMotion) {
          y += Math.sin(st.time * 0.9 + pseudoRand(i, 3) * TAU) * 5;
        }

        const depth = (sinA + 1) / 2;
        const isHov = st.hovered === i ? 1 : 0;
        st.lift[i] += (isHov - st.lift[i]) * liftLerp;
        if (Math.abs(isHov - st.lift[i]) > 0.003) keepGoing = true;
        else st.lift[i] = isHov;

        const scale =
          (0.62 + 0.38 * depth) *
          introScale *
          respScale *
          (1 + 0.12 * st.lift[i]);

        const depthOpacity = depth >= 0.55 ? 1 : 0.34 + 0.66 * (depth / 0.55);
        const opacity = (isHov ? 1 : depthOpacity) * introAlpha;
        const passOver = depth > 0.5;
        const rotDeg = geo.rot - cosA * 8;

        // GPU-only transform + opacity (no dynamic filter: blur re-rasterization) for smooth 60fps
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rotDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(
          st.hovered === i
            ? 980
            : passOver
              ? 600 + Math.round(depth * 300)
              : Math.round(depth * 400)
        );
        el.style.pointerEvents = introAlpha < 0.35 ? 'none' : 'auto';

        if (depth > bestDepth) {
          bestDepth = depth;
          bestFront = i;
        }
      }

      if (st.introDone && bestFront !== st.front) {
        st.front = bestFront;
        setFrontIdx(bestFront);
      }
    }

    if (keepGoing && activeRef.current && !popupOpenRef.current) {
      rafRef.current = requestAnimationFrame((t) => tickRef.current(t));
    } else {
      st.last = 0;
    }
  };

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    let inView = false;
    let tabVisible = document.visibilityState !== 'hidden';

    const syncActive = () => {
      const next = inView && tabVisible;
      const prev = activeRef.current;
      activeRef.current = next;
      if (next && !prev) {
        const st = stateRef.current;
        if (st.introT < 0 && !st.introDone) st.introT = 0;
        if (reducedMotion) st.introDone = true;
        wake();
      } else if (!next && prev) {
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
      }
    };

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries.some((e) => e.isIntersecting);
          syncActive();
        },
        { threshold: 0.05 }
      );
      io.observe(el);
    } else {
      inView = true;
      syncActive();
    }

    const onVis = () => {
      tabVisible = document.visibilityState !== 'hidden';
      syncActive();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      activeRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const st = stateRef.current;
      st.W = el.clientWidth;
      st.H = el.clientHeight;
      wake();
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    popupOpenRef.current = popupIdx !== null;
    if (popupIdx !== null) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      lockPageScroll();
      const onKeyDown = (e) => {
        if (e.key === 'Escape') setPopupIdx(null);
        if (e.key === 'ArrowRight') setPopupIdx((v) => (v === null ? null : (v + 1) % n));
        if (e.key === 'ArrowLeft') setPopupIdx((v) => (v === null ? null : (v - 1 + n) % n));
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        unlockPageScroll();
        window.removeEventListener('keydown', onKeyDown);
      };
    } else {
      wake();
    }
  }, [popupIdx, n]);

  const handleCardClick = (idx) => {
    if (stateRef.current.dragMoved) return;
    setPopupIdx(idx);
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 || e.target.closest?.('[data-noorbit]')) return;
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const st = stateRef.current;
    st.dragging = true;
    st.dragMoved = false;
    st.startX = e.clientX;
    st.startY = e.clientY;
    st.lastX = e.clientX;
    st.lastT = performance.now();
    st.dragSign = e.clientY - rect.top > rect.height / 2 ? -1 : 1;
    st.dragVel = 0;
    st.vel = 0;

    const isTouchPointer = e.pointerType === 'touch';
    let lockedAxis = isTouchPointer ? null : 'x';

    const onMove = (ev) => {
      if (!st.dragging) return;
      const totalDx = ev.clientX - st.startX;
      const totalDy = ev.clientY - st.startY;

      // On touch screens, yield immediately to vertical page scrolling if the swipe is vertical
      if (lockedAxis === null) {
        if (Math.abs(totalDx) + Math.abs(totalDy) < 8) return;
        if (Math.abs(totalDy) > Math.abs(totalDx) * 1.1) {
          lockedAxis = 'y';
          st.dragging = false;
          onUp();
          return;
        }
        lockedAxis = 'x';
      }

      const dx = ev.clientX - st.lastX;
        if (Math.abs(totalDx) + Math.abs(totalDy) > 6) {
          st.dragMoved = true;
          el.style.cursor = 'grabbing';
        }
        const rx = Math.max(80, (st.W / 2) * 0.86);
        const deltaAng = (st.dragSign * dx) / rx;
        st.offset += deltaAng;
        const now = performance.now();
        const dtSec = Math.max(1, now - st.lastT) / 1000;
        st.dragVel = st.dragVel * 0.6 + (deltaAng / dtSec) * 0.4;
        st.lastX = ev.clientX;
        st.lastT = now;
        wake();
      };

      const onUp = () => {
        st.dragging = false;
        const recent = performance.now() - st.lastT < 90;
        st.vel = recent ? Math.max(-7, Math.min(7, st.dragVel)) : 0;
        el.style.cursor = '';
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        wake();
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    };

    const handlePointerMoveParallax = (e) => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const st = stateRef.current;
      st.tpx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      st.tpy = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      wake();
    };

    const popupCert = popupIdx !== null ? certificates[popupIdx] : null;

    const popupPortal =
      typeof document !== 'undefined'
        ? createPortal(
          <AnimatePresence>
            {popupCert && (
              <motion.div
                className="eclipse-popup-backdrop"
                data-lenis-prevent
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setPopupIdx(null)}
                role="dialog"
                aria-modal="true"
                aria-label={popupCert.title}
              >
                {/* Close X button */}
                <button
                  type="button"
                  className="eclipse-popup-close"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPopupIdx(null);
                  }}
                  aria-label="Close"
                >
                  ✕
                </button>

                {/* Prev arrow */}
                {n > 1 && (
                  <button
                    type="button"
                    className="eclipse-popup-arrow is-left"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPopupIdx((v) => (v === null ? 0 : (v - 1 + n) % n));
                    }}
                    aria-label="Previous certificate"
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>
                )}

                <motion.div
                  key={popupCert.id}
                  className="eclipse-popup-pure"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {popupCert.isPdf ? (
                    <iframe
                      src={`${popupCert.src}#toolbar=0&navpanes=0`}
                      title={popupCert.title}
                      className="eclipse-popup-pure-pdf"
                    />
                  ) : (
                    <img
                      src={popupCert.src}
                      alt={popupCert.title}
                      className="eclipse-popup-pure-img"
                    />
                  )}
                </motion.div>

                {/* Next arrow */}
                {n > 1 && (
                  <button
                    type="button"
                    className="eclipse-popup-arrow is-right"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPopupIdx((v) => (v === null ? 0 : (v + 1) % n));
                    }}
                    aria-label="Next certificate"
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
        : null;

    return (
      <div className="eclipse-cert-section">
        <div
          ref={rootRef}
          className="eclipse-orbit-stage"
          onPointerDown={handlePointerDown}
          onPointerEnter={() => {
            stateRef.current.rootHover = true;
            wake();
          }}
          onPointerMove={handlePointerMoveParallax}
          onPointerLeave={() => {
            const st = stateRef.current;
            st.rootHover = false;
            st.hovered = -1;
            st.tpx = 0;
            st.tpy = 0;
            wake();
          }}
        >
          {/* Dashed Elliptical Orbit Path */}
          <svg className="eclipse-orbit-svg" aria-hidden="true">
            <ellipse
              ref={ellipseRef}
              cx="50%"
              cy="50%"
              rx="43%"
              ry="39%"
              fill="none"
              stroke="rgba(11, 11, 13, 0.14)"
              strokeWidth="1.2"
              strokeDasharray="5 7"
            />
          </svg>

          {/* Orbiting Certificate Cards */}
          {certificates.map((cert, idx) => (
            <div
              key={cert.id}
              ref={(node) => {
                cardRefs.current[idx] = node;
              }}
              role="button"
              tabIndex={0}
              className="eclipse-orbit-card-wrap"
              style={{ width: cardGeo[idx]?.w || 190, height: cardGeo[idx]?.h || 136 }}
              onPointerEnter={() => {
                stateRef.current.hovered = idx;
                wake();
              }}
              onPointerLeave={() => {
                if (stateRef.current.hovered === idx) stateRef.current.hovered = -1;
                wake();
              }}
              onClick={() => handleCardClick(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCardClick(idx);
                }
              }}
              aria-label={`Inspect certificate: ${cert.title}`}
            >
              <div className="eclipse-orbit-card">
                {cert.isPdf ? (
                  <div className="eclipse-pdf-card">
                    <span className="eclipse-pdf-badge">PDF</span>
                    <strong className="eclipse-pdf-title">{cert.title}</strong>
                  </div>
                ) : (
                  <img
                    src={cert.src}
                    alt={cert.title}
                    className="eclipse-orbit-img"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    onLoad={(e) => {
                      const nw = e.currentTarget.naturalWidth;
                      const nh = e.currentTarget.naturalHeight;
                      if (nw > 0 && nh > 0) {
                        const ratio = nw / nh;
                        setAspectMap((prev) =>
                          Math.abs((prev[cert.id] || 0) - ratio) > 0.02
                            ? { ...prev, [cert.id]: ratio }
                            : prev
                        );
                      }
                    }}
                  />
                )}
              </div>
            </div>
          ))}

          {/* Center 2-Line Editorial Title + Live Counter */}
          <div className="eclipse-center-content" data-noorbit>
            <h3 className="eclipse-heading">
              <span className="eclipse-heading-line">Achievements &amp; Credentials</span>
              <span className="eclipse-heading-line">
                in a <span className="eclipse-heading-accent">single orbit</span>
              </span>
            </h3>

            <p className="eclipse-subtitle">
              Drag the ring, or click a certificate to look closer.
            </p>

            {n > 0 && (
              <div className="eclipse-counter">
                <span>{pad2(frontIdx + 1)}</span>
                <span className="eclipse-counter-line">
                  <span
                    className="eclipse-counter-fill"
                    style={{ width: `${((frontIdx + 1) / n) * 100}%` }}
                  />
                </span>
                <span className="eclipse-counter-total">{pad2(n)}</span>
              </div>
            )}
          </div>
        </div>

        {popupPortal}
      </div>
    );
  }
