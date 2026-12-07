import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import gsap from 'gsap';
import { useIsTouchDevice } from '../hooks/useIsTouchDevice.js';

export default function LanyardCard() {
  const isTouch = useIsTouchDevice();
  const stageRef = useRef(null);
  const pendulumRef = useRef(null);
  const didDragRef = useRef(false);
  const [isFlipped, setIsFlipped] = useState(false);

  // Interactive spring physics (Framer Lanyard Badge style: drag + elastic swing back)
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const springX = useSpring(dragX, { stiffness: 210, damping: 14, mass: 0.85 });
  const springY = useSpring(dragY, { stiffness: 210, damping: 14, mass: 0.85 });

  // 3D cursor-tracked card tilt & specular glare
  const pointerTiltX = useMotionValue(0);
  const pointerTiltY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(35);
  const glareOpacity = useMotionValue(0);

  const springTiltX = useSpring(pointerTiltX, { stiffness: 260, damping: 22 });
  const springTiltY = useSpring(pointerTiltY, { stiffness: 260, damping: 22 });
  const springGlareX = useSpring(glareX, { stiffness: 240, damping: 26 });
  const springGlareY = useSpring(glareY, { stiffness: 240, damping: 26 });
  const springGlareOpacity = useSpring(glareOpacity, { stiffness: 220, damping: 24 });

  const glareBg = useTransform(
    [springGlareX, springGlareY],
    ([gx, gy]) =>
      `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.12) 38%, rgba(255,255,255,0) 72%)`
  );

  const cardBoundsRef = useRef(null);

  const handleCardPointerEnter = (e) => {
    cardBoundsRef.current = e.currentTarget.getBoundingClientRect();
    glareOpacity.set(1);
  };

  const handleCardPointerMove = (e) => {
    const rect = cardBoundsRef.current || e.currentTarget.getBoundingClientRect();
    const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5));
    pointerTiltY.set(nx * 20);
    pointerTiltX.set(-ny * 16);
    glareX.set((nx + 0.5) * 100);
    glareY.set((ny + 0.5) * 100);
  };

  const handleCardPointerLeave = () => {
    cardBoundsRef.current = null;
    pointerTiltX.set(0);
    pointerTiltY.set(0);
    glareOpacity.set(0);
  };

  // Derive 3D pendulum swing from drag offset
  const swingZ = useTransform(springX, [-160, 160], [14, -14]);
  const swingY = useTransform(springX, [-160, 160], [-18, 18]);
  const swingX = useTransform(springY, [-120, 120], [10, -10]);

  // Dynamic strap geometry: top is ALWAYS pinned to ceiling (y = 0, center = 160),
  // bottom follows the dragged clasp (160 + springX, 175 + springY).
  const strapPath = useTransform([springX, springY], ([sx, sy]) => {
    const topLeft = 136;
    const topRight = 184;
    const botX = 160 + sx;
    const botY = 178 + sy;
    return `M${topLeft} -120 L${botX - 16} ${botY} L${botX + 16} ${botY} L${topRight} -120 Z`;
  });

  const strapTextTransform = useTransform([springX, springY], ([sx, sy]) => {
    const midX = 160 + sx * 0.52;
    const midY = 82 + sy * 0.5;
    const angle = Math.atan2(sx, 178 + sy) * (180 / Math.PI);
    return `translate(${midX}, ${midY}) rotate(${-90 - angle})`;
  });

  useEffect(() => {
    const el = pendulumRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let idleTween = null;
    let io = null;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // Drop from above the top edge of the screen with 3D pendulum swing
      tl.fromTo(
        el,
        { y: -420, rotateZ: -12, rotateY: -22, rotateX: 10 },
        {
          y: 0,
          duration: 1.35,
          ease: 'elastic.out(0.92, 0.56)',
        },
        0
      );

      tl.to(el, { rotateZ: 8, rotateY: 14, rotateX: -6, duration: 0.42, ease: 'sine.inOut' }, 0.14)
        .to(el, { rotateZ: -5, rotateY: -9, rotateX: 4, duration: 0.46, ease: 'sine.inOut' })
        .to(el, { rotateZ: 2.2, rotateY: 4, rotateX: -1.5, duration: 0.48, ease: 'sine.inOut' })
        .to(el, { rotateZ: 0, rotateY: 0, rotateX: 0, duration: 0.55, ease: 'sine.out' })
        .add(() => {
          idleTween = gsap.to(el, {
            rotateZ: 1.2,
            rotateY: 2.5,
            duration: 3.2,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        });
    }, pendulumRef);

    // Pause idle pendulum sway when Hero scrolls out of viewport
    const stageEl = stageRef.current;
    if (stageEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (!idleTween) return;
          if (entries.some((e) => e.isIntersecting)) idleTween.resume();
          else idleTween.pause();
        },
        { threshold: 0 }
      );
      io.observe(stageEl);
    }

    return () => {
      io?.disconnect();
      ctx.revert();
    };
  }, []);

  const handleFlip = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    setIsFlipped((prev) => !prev);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsFlipped((prev) => !prev);
    }
  };

  return (
    <div ref={stageRef} className="lanyard-stage">
      <div ref={pendulumRef} className="lanyard-pendulum">
        {/* Ceiling-pinned dynamic strap SVG — never detaches from the top */}
        <svg
          width="320"
          height="320"
          viewBox="0 0 320 320"
          fill="none"
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            overflow: 'visible',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        >
          <defs>
            <linearGradient id="ipbStrap" x1="130" y1="0" x2="190" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0f0f12" />
              <stop offset="35%" stopColor="#26262b" />
              <stop offset="65%" stopColor="#1c1c20" />
              <stop offset="100%" stopColor="#0b0b0d" />
            </linearGradient>
          </defs>

          <motion.path d={strapPath} fill="url(#ipbStrap)" />
          <motion.g transform={strapTextTransform}>
            <text
              x="0"
              y="3.5"
              fill="#f4f4f6"
              fontFamily="'Poppins', sans-serif"
              fontSize="10"
              fontWeight="600"
              letterSpacing="0.8"
              textAnchor="middle"
            >
              Institut Pertanian Bogor
            </text>
          </motion.g>
        </svg>

        {/* Draggable clasp + card assembly (drag on desktop; touch-scroll-safe tap-to-flip on mobile) */}
        <motion.div
          drag={!isTouch}
          dragConstraints={{ top: -12, bottom: 110, left: -120, right: 120 }}
          dragElastic={0.25}
          dragSnapToOrigin
          onDragStart={() => {
            didDragRef.current = true;
          }}
          onDrag={(_, info) => {
            dragX.set(info.offset.x);
            dragY.set(info.offset.y);
          }}
          onDragEnd={() => {
            dragX.set(0);
            dragY.set(0);
            setTimeout(() => {
              didDragRef.current = false;
            }, 60);
          }}
          style={{
            x: springX,
            y: springY,
            rotateZ: swingZ,
            rotateY: swingY,
            rotateX: swingX,
            marginTop: '170px',
            transformOrigin: 'top center',
            transformStyle: 'preserve-3d',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            cursor: isTouch ? 'pointer' : 'grab',
            touchAction: isTouch ? 'pan-y' : 'none',
            zIndex: 6,
          }}
          whileDrag={isTouch ? undefined : { cursor: 'grabbing' }}
        >
          {/* Strap clamp & metal D-ring + lobster clasp */}
          <svg
            width="80"
            height="68"
            viewBox="0 0 80 68"
            fill="none"
            aria-hidden="true"
            style={{ display: 'block', pointerEvents: 'none', zIndex: 6 }}
          >
            <defs>
              <linearGradient id="metalClip" x1="22" y1="6" x2="58" y2="66" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f3f4f7" />
                <stop offset="45%" stopColor="#b8bec9" />
                <stop offset="100%" stopColor="#777d8a" />
              </linearGradient>
            </defs>

            <rect x="23" y="0" width="34" height="12" rx="3" fill="#0d0d10" />
            <path
              d="M27 12 C27 27, 53 27, 53 12"
              stroke="url(#metalClip)"
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
            <rect x="35" y="22" width="10" height="11" rx="3" fill="url(#metalClip)" />
            <path
              d="M40 33 C29 33, 28 53, 40 60 C52 53, 51 33, 40 33 Z"
              stroke="url(#metalClip)"
              strokeWidth="4.2"
              fill="none"
            />
            <circle cx="40" cy="58" r="3" fill="#9ea5b3" />
          </svg>

          {/* Two cards on lanyard: 1 static angled back card + 1 clickable 3D flippable & tiltable front card */}
          <div
            className="card-stack-hitarea"
            onPointerEnter={handleCardPointerEnter}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
          >
            <motion.div
              className="card-stack"
              style={{
                rotateX: springTiltX,
                rotateY: springTiltY,
                transformStyle: 'preserve-3d',
              }}
            >
              <div className="card-back-static" aria-hidden="true">
                <img src="/card%20belakang.webp" alt="" decoding="async" draggable={false} />
              </div>

              <motion.div
                role="button"
                tabIndex={0}
                aria-label={
                  isFlipped
                    ? 'Kartu nama Kaila Puteri Iskandar (sisi belakang), klik untuk membalik'
                    : 'Kartu nama Kaila Puteri Iskandar (sisi depan), klik untuk membalik'
                }
                className="card-flip-wrapper"
                onClick={handleFlip}
                onKeyDown={handleKeyDown}
                animate={{
                  rotateY: isFlipped ? 180 : 0,
                }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.985 }}
                transition={{
                  rotateY: { type: 'spring', stiffness: 220, damping: 20, mass: 0.85 },
                  scale: { type: 'spring', stiffness: 360, damping: 24 },
                }}
              >
                <div className="card-face card-face--front">
                  <img
                    src="/card%20depan.webp"
                    alt="Kartu nama depan Kaila Puteri Iskandar"
                    fetchPriority="high"
                    decoding="async"
                    draggable={false}
                  />
                  <motion.div
                    className="card-3d-glare"
                    style={{ background: glareBg, opacity: springGlareOpacity }}
                    aria-hidden="true"
                  />
                </div>
                <div className="card-face card-face--back">
                  <img
                    src="/card%20belakang.webp"
                    alt="Kartu nama belakang Kaila Puteri Iskandar"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                  <motion.div
                    className="card-3d-glare"
                    style={{ background: glareBg, opacity: springGlareOpacity }}
                    aria-hidden="true"
                  />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
