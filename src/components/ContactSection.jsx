import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react';
import ClickyKeeb from './ClickyKeeb.jsx';
import { useIsTouchDevice } from '../hooks/useIsTouchDevice.js';

// Mudah diedit: ubah nomor telepon, email, LinkedIn, dan Instagram kamu di sini
const CONTACT_ITEMS = [
  {
    id: 'phone',
    label: 'Phone',
    value: '0831255462454',
    href: 'https://wa.me/62831255462454',
    icon: '/contact/letter/hp.webp',
    external: true,
  },
  {
    id: 'email',
    label: 'Email',
    value: 'kailaputeriiska@gmail.com',
    href: 'https://mail.google.com/mail/?view=cm&fs=1&to=kailaputeriiska@gmail.com',
    icon: '/contact/letter/email.webp',
    external: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'kaila puteri',
    href: 'https://www.linkedin.com/in/kailaputeri',
    icon: '/contact/letter/linkedin.webp',
    external: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    value: '@kailaa.putri',
    href: 'https://www.instagram.com/kailaa.putri/',
    icon: '/contact/letter/instagram.webp',
    external: true,
  },
];

// 7 stickers from gambar/contact/stiker/ bursting left & right when envelope opens
const BURST_STICKERS = [
  {
    id: 'st-cat-call',
    src: '/contact/stiker/Kucing%20Ceria%20Menelepon.webp',
    tx: -355,
    ty: -155,
    rot: -14,
    size: 98,
    delay: 0.48,
    floatDur: 3.4,
  },
  {
    id: 'st-phone',
    src: '/contact/stiker/Ikon%20Telepon%20dengan%20Sinyal%20Melengkung.webp',
    tx: -375,
    ty: 5,
    rot: 10,
    size: 82,
    delay: 0.56,
    floatDur: 3.9,
  },
  {
    id: 'st-map',
    src: '/contact/stiker/Peta%20Terlipat%20dengan%20Penanda%20Lokasi.webp',
    tx: -325,
    ty: 145,
    rot: -10,
    size: 86,
    delay: 0.64,
    floatDur: 3.6,
  },
  {
    id: 'st-cat-letter',
    src: '/contact/stiker/Kucing%20Chibi%20Memegang%20Surat%20Bersegel%20Hati.webp',
    tx: 345,
    ty: -165,
    rot: 12,
    size: 102,
    delay: 0.5,
    floatDur: 3.5,
  },
  {
    id: 'st-plane',
    src: '/contact/stiker/Stiker%20Pesawat%20Kertas%20Hitam%20Putih.webp',
    tx: 385,
    ty: -10,
    rot: -11,
    size: 86,
    delay: 0.58,
    floatDur: 4.1,
  },
  {
    id: 'st-magnifier',
    src: '/contact/stiker/Stiker%20Kaca%20Pembesar%20Kartun.webp',
    tx: 335,
    ty: 140,
    rot: 14,
    size: 82,
    delay: 0.66,
    floatDur: 3.7,
  },
  {
    id: 'st-heart',
    src: '/contact/stiker/Stiker%20Hati%20Putih%20Mengilap.webp',
    tx: -160,
    ty: -215,
    rot: -8,
    size: 70,
    delay: 0.54,
    floatDur: 3.2,
  },
];

// Black shining sparkles launching outward on open
const BLACK_SPARKLES = [
  { id: 'sp-1', tx: -275, ty: -210, size: 22, delay: 0.42 },
  { id: 'sp-2', tx: -295, ty: -65, size: 16, delay: 0.52 },
  { id: 'sp-3', tx: -260, ty: 100, size: 20, delay: 0.6 },
  { id: 'sp-4', tx: 270, ty: -215, size: 24, delay: 0.45 },
  { id: 'sp-5', tx: 300, ty: -55, size: 15, delay: 0.54 },
  { id: 'sp-6', tx: 265, ty: 105, size: 20, delay: 0.62 },
  { id: 'sp-7', tx: 0, ty: -235, size: 22, delay: 0.46 },
  { id: 'sp-8', tx: 145, ty: -225, size: 14, delay: 0.5 },
  { id: 'sp-9', tx: -110, ty: -230, size: 15, delay: 0.55 },
];

// Organic bumpy wax seal path (exact Framer Letter Testimonials geometry)
function buildWaxSealPath() {
  const pts = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r =
      46 +
      2.2 * Math.sin(5 * a + 1) +
      1.5 * Math.sin(9 * a + 2) +
      0.9 * Math.sin(14 * a);
    pts.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
  }
  let d = '';
  for (let i = 0; i < 72; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % 72];
    const [x2, y2] = pts[(i + 2) % 72];
    const mx0 = (x0 + x1) / 2;
    const my0 = (y0 + y1) / 2;
    const mx1 = (x1 + x2) / 2;
    const my1 = (y1 + y2) / 2;
    if (i === 0) d += `M${mx0.toFixed(2)} ${my0.toFixed(2)}`;
    d += ` Q${x1.toFixed(2)} ${y1.toFixed(2)} ${mx1.toFixed(2)} ${my1.toFixed(2)}`;
  }
  return d + 'Z';
}

const WAX_SEAL_PATH = buildWaxSealPath();
const CRACK_POINTS = '52,2 46,20 55,38 47,57 54,77 49,98';

// Synthesized physical envelope opening sound: wax seal crack + crisp paper slide + soft sparkle chime
function playEnvelopeOpenSound(audioCtxRef) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const now = ctx.currentTime;

    // 1. Wax seal crack snap
    const crackLen = Math.floor(ctx.sampleRate * 0.045);
    const crackBuf = ctx.createBuffer(1, crackLen, ctx.sampleRate);
    const crackData = crackBuf.getChannelData(0);
    for (let i = 0; i < crackLen; i++) {
      crackData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (crackLen * 0.18));
    }
    const crackSrc = ctx.createBufferSource();
    crackSrc.buffer = crackBuf;
    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = 'bandpass';
    crackFilter.frequency.setValueAtTime(1900, now);
    crackFilter.Q.setValueAtTime(1.4, now);
    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.38, now);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    crackSrc.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(ctx.destination);
    crackSrc.start(now);

    // 2. Paper slide / rustle as letter emerges
    const slideDur = 0.42;
    const slideLen = Math.floor(ctx.sampleRate * slideDur);
    const slideBuf = ctx.createBuffer(1, slideLen, ctx.sampleRate);
    const slideData = slideBuf.getChannelData(0);
    for (let i = 0; i < slideLen; i++) {
      const env = Math.sin((i / slideLen) * Math.PI);
      slideData[i] = (Math.random() * 2 - 1) * env * 0.55;
    }
    const slideSrc = ctx.createBufferSource();
    slideSrc.buffer = slideBuf;
    const slideFilter = ctx.createBiquadFilter();
    slideFilter.type = 'bandpass';
    slideFilter.frequency.setValueAtTime(950, now + 0.25);
    slideFilter.frequency.exponentialRampToValueAtTime(2200, now + 0.25 + slideDur);
    slideFilter.Q.setValueAtTime(0.9, now + 0.25);
    const slideGain = ctx.createGain();
    slideGain.gain.setValueAtTime(0.001, now + 0.25);
    slideGain.gain.linearRampToValueAtTime(0.18, now + 0.4);
    slideGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25 + slideDur);
    slideSrc.connect(slideFilter);
    slideFilter.connect(slideGain);
    slideGain.connect(ctx.destination);
    slideSrc.start(now + 0.25);

    // 3. Soft warm chime on reveal
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + 0.48 + idx * 0.07;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.09, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.38);
    });
  } catch {
    // Ignore audio errors
  }
}

function WaxSealArt({ idPrefix }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width="100%"
      height="100%"
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={`${idPrefix}o`} cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#52525b" />
          <stop offset="0.45" stopColor="#18181b" />
          <stop offset="1" stopColor="#050507" />
        </radialGradient>
        <radialGradient id={`${idPrefix}i`} cx="62%" cy="68%" r="70%">
          <stop offset="0" stopColor="#3f3f46" />
          <stop offset="0.6" stopColor="#141417" />
          <stop offset="1" stopColor="#050507" />
        </radialGradient>
      </defs>
      <path d={WAX_SEAL_PATH} fill={`url(#${idPrefix}o)`} />
      <circle cx="50" cy="50" r="32" fill={`url(#${idPrefix}i)`} />
      <circle cx="50" cy="50" r="32" fill="none" stroke="#000000" strokeWidth="1.5" opacity="0.7" />
      <circle cx="50.6" cy="50.9" r="33.4" fill="none" stroke="#ffffff" strokeWidth="0.9" opacity="0.35" />
      <text
        x="50.8"
        y="51.2"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="34"
        style={{ fontFamily: "'Amoresa', 'Great Vibes', cursive", fill: '#ffffff' }}
        opacity="0.35"
      >
        K
      </text>
      <text
        x="50"
        y="50"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="34"
        style={{ fontFamily: "'Amoresa', 'Great Vibes', cursive", fill: '#f4f4f5' }}
      >
        K
      </text>
    </svg>
  );
}

function CrackingWaxSeal({ idPrefix, size, crack, stamp }) {
  const swell = useTransform(crack, [0, 0.2, 0.32], [1, 1.08, 1.02]);
  const crackLineOpacity = useTransform(crack, [0.1, 0.22, 0.28, 0.36], [0, 1, 1, 0]);
  const easeOut = { ease: (t) => 1 - (1 - t) ** 2.4 };
  const easeIn = { ease: (t) => t * t };

  const leftX = useTransform(crack, [0.28, 1], [0, -size * 0.26], easeOut);
  const rightX = useTransform(crack, [0.28, 1], [0, size * 0.22], easeOut);
  const leftY = useTransform(crack, [0.28, 1], [0, size * 0.44], easeIn);
  const rightY = useTransform(crack, [0.28, 1], [0, size * 0.38], easeIn);
  const leftRot = useTransform(crack, [0.28, 1], [0, -26], easeOut);
  const rightRot = useTransform(crack, [0.28, 1], [0, 20], easeOut);
  const halfScale = useTransform(crack, [0.28, 1], [1, 0.88]);
  const halfOpacity = useTransform(crack, [0.58, 1], [1, 0]);
  const stampScale = useTransform(stamp, [0, 1], [1.22, 1]);

  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: 'absolute',
        width: size,
        height: size,
        left: -size / 2,
        top: -size / 2,
        scale: stampScale,
        opacity: stamp,
        filter:
          'drop-shadow(0 2px 3px rgba(0,0,0,0.48)) drop-shadow(0 6px 10px rgba(0,0,0,0.32))',
      }}
    >
      <motion.div style={{ position: 'absolute', inset: 0, scale: swell }}>
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath:
              'polygon(0 0, 52% 0, 46% 20%, 55% 38%, 47% 57%, 54% 77%, 49% 100%, 0 100%)',
            x: leftX,
            y: leftY,
            rotate: leftRot,
            scale: halfScale,
            opacity: halfOpacity,
          }}
        >
          <WaxSealArt idPrefix={`${idPrefix}l`} />
        </motion.div>

        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath:
              'polygon(52% 0, 100% 0, 100% 100%, 49% 100%, 54% 77%, 47% 57%, 55% 38%, 46% 20%)',
            x: rightX,
            y: rightY,
            rotate: rightRot,
            scale: halfScale,
            opacity: halfOpacity,
          }}
        >
          <WaxSealArt idPrefix={`${idPrefix}r`} />
        </motion.div>

        <motion.svg
          viewBox="0 0 100 100"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: crackLineOpacity,
          }}
        >
          <polyline
            points={CRACK_POINTS}
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinejoin="round"
            opacity="0.7"
          />
        </motion.svg>
      </motion.div>
    </motion.div>
  );
}

function getEnvelopeGeometry(width) {
  const W = width;
  const H = Math.round(width * 0.66);
  const flapDepth = H * 0.56;
  const notch = H * 0.5;
  return {
    W,
    H,
    flapDepth,
    notch,
    letterW: W * 0.94,
    letterX: W * 0.03,
    letterTop: H * 0.05,
    peakY: -H * 0.96,
    presentY: -H * 0.14,
    seal: Math.round(W * 0.175),
  };
}

function buildFlapClipPath(g) {
  const { W, flapDepth } = g;
  const r = W * 0.05;
  const t = r / Math.hypot(W / 2, flapDepth);
  const xRight = W / 2 + (W / 2) * t;
  const yTip = flapDepth - flapDepth * t;
  const xLeft = W / 2 - (W / 2) * t;
  return `path("M0 0 L${W} 0 L${xRight.toFixed(1)} ${yTip.toFixed(1)} Q${(W / 2).toFixed(1)} ${(flapDepth + r * 0.15).toFixed(1)} ${xLeft.toFixed(1)} ${yTip.toFixed(1)} Z")`;
}

export default function ContactSection() {
  const isTouch = useIsTouchDevice();
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const animsRef = useRef([]);
  const mountedRef = useRef(false);
  const audioCtxRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);

  const handleOpenEnvelope = () => {
    if (isOpen) return;
    playEnvelopeOpenSound(audioCtxRef);
    setIsOpen(true);
  };
  const [envWidth, setEnvWidth] = useState(490);
  const [vwState, setVwState] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const copyTimerRef = useRef(null);

  const handleCopy = async (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(item.value);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = item.value;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(item.id);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1600);
  };

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    const updateWidth = () => {
      const vw = window.innerWidth;
      setVwState(vw);
      if (vw < 360) setEnvWidth(Math.max(272, vw - 24));
      else if (vw < 420) setEnvWidth(Math.max(296, vw - 28));
      else if (vw < 540) setEnvWidth(Math.min(350, vw - 36));
      else if (vw < 860) setEnvWidth(Math.min(430, vw - 56));
      else if (vw < 1100) setEnvWidth(450);
      else if (vw >= 1680) setEnvWidth(560);
      else setEnvWidth(500);
    };
    updateWidth();
    window.addEventListener('resize', updateWidth, { passive: true });
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Keep burst stickers & sparkles visible and proportionally inside viewport on tablets, phones & large monitors
  const burstScale = useMemo(() => {
    if (vwState >= 1680) return { x: 1.12, y: 1.08, size: 1.1 };
    if (vwState >= 1024) return { x: 1, y: 1, size: 1 };
    if (vwState >= 768) return { x: 0.72, y: 0.88, size: 0.82 };
    if (vwState >= 520) return { x: 0.56, y: 0.8, size: 0.68 };
    return { x: 0.36, y: 0.7, size: 0.52 };
  }, [vwState]);

  const g = useMemo(() => getEnvelopeGeometry(envWidth), [envWidth]);
  const flapClipPath = useMemo(() => buildFlapClipPath(g), [g]);

  const crack = useMotionValue(0);
  const stamp = useMotionValue(1);
  const flap = useMotionValue(0);
  const letterY = useMotionValue(0);
  const letterScale = useMotionValue(1);
  const letterRotate = useMotionValue(0);
  const letterLayer = useMotionValue(0);
  const letterOpacity = useMotionValue(1);

  const flapZ = useTransform(flap, (v) => (v > 90 ? 2 : 6));
  const flapBg = useTransform(flap, (v) => (v > 90 ? '#232329' : '#141418'));
  const flapShade = useTransform(flap, [0, 90, 180], [0, 0.34, 0.08]);
  const flapShadowOpacity = useTransform(flap, [0, 45], [1, 0]);
  const letterZ = useTransform(letterLayer, (v) => (v > 0.5 ? 10 : 3));
  const letterBoxShadow = useTransform(
    letterScale,
    [1, 1.18],
    [
      '0 2px 6px rgba(0,0,0,0.18)',
      '0 28px 64px -14px rgba(0,0,0,0.34), 0 8px 20px -6px rgba(0,0,0,0.18)',
    ]
  );

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    animsRef.current.forEach((a) => a.stop());
    animsRef.current = [];

    const track = (mv, target, opts) => {
      const ctrl = animate(mv, target, opts);
      animsRef.current.push(ctrl);
      return ctrl;
    };

    const presentScale = envWidth < 400 ? 1.03 : envWidth < 500 ? 1.07 : 1.18;

    if (reducedMotion) {
      if (isOpen) {
        crack.set(1);
        flap.set(180);
        letterY.set(g.presentY);
        letterScale.set(presentScale);
        letterRotate.set(0);
        letterLayer.set(1);
        letterOpacity.set(0);
        track(letterOpacity, 1, { duration: 0.3, ease: 'easeOut' });
      } else {
        track(letterOpacity, 0, { duration: 0.22 }).then(() => {
          crack.set(0);
          stamp.set(1);
          flap.set(0);
          letterY.set(0);
          letterScale.set(1);
          letterRotate.set(0);
          letterLayer.set(0);
          letterOpacity.set(1);
        });
      }
      return;
    }

    const easeSmooth = [0.3, 0, 0.15, 1];
    const easeClose = [0.45, 0, 0.25, 1];

    if (isOpen) {
      stamp.set(1);
      track(crack, 1, { duration: 0.55, delay: 0.04, ease: 'linear' });
      track(flap, 180, { duration: 0.7, delay: 0.42, ease: [0.55, 0, 0.25, 1] });
      track(letterY, [0, g.peakY, g.peakY, g.presentY], {
        duration: 1.45,
        delay: 0.92,
        times: [0, 0.45, 0.52, 1],
        ease: [[0.45, 0, 0.2, 1], 'linear', easeSmooth],
      });
      track(letterLayer, [0, 0, 1, 1], {
        duration: 1.45,
        delay: 0.92,
        times: [0, 0.48, 0.49, 1],
        ease: 'linear',
      });
      track(letterScale, [1, 1, presentScale], {
        duration: 1.45,
        delay: 0.92,
        times: [0, 0.52, 1],
        ease: ['linear', easeSmooth],
      });
      track(letterRotate, [0, 0, -0.5], {
        duration: 1.45,
        delay: 0.92,
        times: [0, 0.52, 1],
        ease: ['linear', easeSmooth],
      });
    } else {
      track(letterScale, 1, { duration: 0.45, ease: easeClose });
      track(letterRotate, 0, { duration: 0.45, ease: easeClose });
      track(letterY, [letterY.get(), g.peakY, g.peakY, 0], {
        duration: 1.15,
        times: [0, 0.42, 0.5, 1],
        ease: [easeClose, 'linear', [0.2, 0, 0.35, 1]],
      });
      track(letterLayer, [1, 1, 0, 0], {
        duration: 1.15,
        times: [0, 0.45, 0.46, 1],
        ease: 'linear',
      });
      track(flap, 0, { duration: 0.6, delay: 1.0, ease: [0.45, 0, 0.25, 1] });
      track(crack, 0, { duration: 0.01, delay: 1.55 });
      stamp.set(0);
      track(stamp, 1, { duration: 0.35, delay: 1.58, ease: [0.22, 1, 0.36, 1] });
    }
  }, [isOpen, envWidth, g, reducedMotion]);

  useEffect(() => {
    return () => {
      animsRef.current.forEach((a) => a.stop());
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  return (
    <section id="contact" className="contact-section" aria-label="Contact section">
      {/* Black Clicky Mechanical Keeb in bottom-left corner */}
      <div className="contact-keeb-corner">
        <ClickyKeeb />
      </div>

      {/* Interactive Framer-style Sticky Note on the right outside the envelope */}
      <motion.div
        className="contact-sticky-note-wrap"
        drag={!isTouch}
        dragSnapToOrigin
        dragElastic={0.28}
        whileHover={isTouch ? undefined : { rotate: 1, scale: 1.05, y: -4 }}
        whileTap={isTouch ? { scale: 1.05, rotate: -3 } : undefined}
        whileDrag={isTouch ? undefined : { scale: 1.08, rotate: -3, cursor: 'grabbing' }}
        style={{
          touchAction: isTouch ? 'pan-y' : 'none',
          cursor: isTouch ? 'pointer' : 'grab',
        }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      >
        <div className="contact-sticky-note">
          <span className="contact-sticky-tape" aria-hidden="true" />
          <p className="contact-sticky-text">
            Don&apos;t forget to contact me, okay?
          </p>
          <span className="contact-sticky-curl" aria-hidden="true" />
        </div>
      </motion.div>

      <div className="contact-container">
        <div className="contact-header">
          <h2 className="contact-headline">
            Psst... There&apos;s Something for You!
          </h2>
        </div>

        {/* 3D Interactive Envelope Stage */}
        <div className="contact-envelope-stage">
          {/* Bursting Stickers & Black Shining Sparkles when envelope opens */}
          <AnimatePresence>
            {isOpen && (
              <div className="contact-burst-layer" aria-hidden="true">
                {BURST_STICKERS.map((st) => {
                  const sz = Math.round(st.size * burstScale.size);
                  return (
                    <motion.div
                      key={st.id}
                      className="contact-burst-sticker-wrap"
                      style={{ width: sz, height: sz }}
                      initial={{ x: 0, y: 24, scale: 0.15, opacity: 0, rotate: 0 }}
                      animate={{
                        x: Math.round(st.tx * burstScale.x),
                        y: Math.round(st.ty * burstScale.y),
                        scale: 1,
                        opacity: 1,
                        rotate: st.rot,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 170,
                        damping: 16,
                        delay: st.delay,
                      }}
                    >
                    <motion.img
                      src={st.src}
                      alt=""
                      className="contact-burst-sticker-img"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      animate={
                        reducedMotion
                          ? undefined
                          : {
                            y: [0, -8, 0, 6, 0],
                            rotate: [0, 4, 0, -4, 0],
                          }
                      }
                      transition={{
                        duration: st.floatDur,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  </motion.div>
                  );
                })}

                {BLACK_SPARKLES.map((sp) => {
                  const spSize = Math.max(11, Math.round(sp.size * burstScale.size));
                  return (
                    <motion.span
                      key={sp.id}
                      className="contact-black-sparkle"
                      style={{ width: spSize, height: spSize }}
                      initial={{ x: 0, y: 12, scale: 0, opacity: 0, rotate: 0 }}
                      animate={{
                        x: Math.round(sp.tx * burstScale.x),
                        y: Math.round(sp.ty * burstScale.y),
                        scale: [0, 1.35, 0.9, 1.15, 0.85],
                        opacity: [0, 1, 0.75, 1, 0.8],
                        rotate: [0, 45, 90, 135, 180],
                      }}
                      transition={{
                        x: { type: 'spring', stiffness: 160, damping: 16, delay: sp.delay },
                        y: { type: 'spring', stiffness: 160, damping: 16, delay: sp.delay },
                        scale: { duration: 2.4, delay: sp.delay, repeat: Infinity, ease: 'easeInOut' },
                        opacity: { duration: 2.4, delay: sp.delay, repeat: Infinity, ease: 'easeInOut' },
                        rotate: { duration: 5.5, delay: sp.delay, repeat: Infinity, ease: 'linear' },
                      }}
                    >
                      <svg viewBox="0 0 24 24" width="100%" height="100%" fill="#0b0b0d">
                        <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z" />
                      </svg>
                    </motion.span>
                  );
                })}
              </div>
            )}
          </AnimatePresence>

          <motion.div
            className={`contact-envelope-shell ${isOpen ? 'is-open' : 'is-closed'}`}
            style={{ width: g.W, height: g.H }}
            animate={
              !isOpen && !reducedMotion
                ? {
                  rotate: [0, -2.2, 2.2, -1.5, 1.5, 0],
                  y: [0, -3, 0, -2, 0],
                }
                : { rotate: 0, y: 0 }
            }
            transition={
              !isOpen && !reducedMotion
                ? {
                  duration: 2.8,
                  repeat: Infinity,
                  repeatDelay: 1.4,
                  ease: 'easeInOut',
                }
                : { duration: 0.4, ease: 'easeOut' }
            }
            onClick={handleOpenEnvelope}
            role={!isOpen ? 'button' : undefined}
            tabIndex={!isOpen ? 0 : undefined}
            aria-label={!isOpen ? 'Open contact envelope' : undefined}
            onKeyDown={(e) => {
              if (!isOpen && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                handleOpenEnvelope();
              }
            }}
          >
            {/* Base Shadow */}
            <div className="envelope-base-shadow" />

            {/* Inside Back Wall of Envelope */}
            <div className="envelope-back-wall" />

            {/* 3D Top Flap */}
            <motion.div
              className="envelope-flap-pivot"
              style={{
                width: g.W,
                height: g.flapDepth + g.W * 0.02,
                zIndex: flapZ,
                originY: 0,
                rotateX: flap,
                transformPerspective: g.W * 2,
              }}
            >
              <motion.div
                className="envelope-flap-surface"
                style={{
                  clipPath: flapClipPath,
                  backgroundColor: flapBg,
                }}
              >
                <motion.div
                  className="envelope-flap-shade"
                  style={{ opacity: flapShade }}
                />
              </motion.div>
            </motion.div>

            {/* Clean White Letter / Contact Card (no black left block, Kaila sticker bottom-left, enlarged contacts) */}
            <motion.article
              className={`contact-letter-card ${isOpen ? 'is-interactive' : ''}`}
              style={{
                width: g.letterW,
                left: g.letterX,
                top: g.letterTop,
                y: letterY,
                scale: letterScale,
                rotate: letterRotate,
                zIndex: letterZ,
                opacity: letterOpacity,
                boxShadow: letterBoxShadow,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {isOpen && (
                <button
                  type="button"
                  className="contact-letter-close"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close letter"
                  title="Close letter"
                >
                  ✕
                </button>
              )}

              <div className="contact-card-clean-layout">
                <h3 className="contact-card-title">
                  Let&apos;s Connect
                  <span className="contact-card-title-script"> With Me</span>
                </h3>

                <div className="contact-card-left-sticker">
                  <img
                    src="/contact/letter/kaila%20contact.webp"
                    alt="Kaila Puteri Iskandar"
                    className="contact-card-portrait"
                    decoding="async"
                    draggable={false}
                  />
                </div>

                <div className="contact-card-info">
                  <ul className="contact-card-list">
                    {CONTACT_ITEMS.map((item) => {
                      const isCopied = copiedId === item.id;
                      return (
                        <li key={item.id} className="contact-card-row">
                          <a
                            href={item.href}
                            target={item.external ? '_blank' : undefined}
                            rel={item.external ? 'noopener noreferrer' : undefined}
                            className="contact-card-link"
                          >
                            <span className="contact-card-icon-box">
                              <img
                                src={item.icon}
                                alt=""
                                className="contact-card-icon"
                                decoding="async"
                                draggable={false}
                              />
                            </span>
                            <span className="contact-card-link-text">
                              <small>{item.label}</small>
                              <strong>{item.value}</strong>
                            </span>
                          </a>

                          <button
                            type="button"
                            className={`contact-copy-btn ${isCopied ? 'is-copied' : ''}`}
                            onClick={(e) => handleCopy(e, item)}
                            aria-label={`Copy ${item.label}`}
                            title={isCopied ? 'Copied!' : `Copy ${item.label}`}
                          >
                            {isCopied ? (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            ) : (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                              </svg>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </motion.article>

            {/* Inner Pocket Depth Shadow */}
            <svg
              width={g.W}
              height={g.H}
              className="envelope-pocket-shadow"
              aria-hidden="true"
            >
              <defs>
                <filter id={`${uid}ps`} x="-10%" y="-10%" width="120%" height="140%">
                  <feGaussianBlur stdDeviation={g.W * 0.012} />
                </filter>
              </defs>
              <polyline
                points={`0,${-g.H * 0.02} ${g.W / 2},${g.notch - g.H * 0.03} ${g.W},${-g.H * 0.02}`}
                fill="none"
                stroke="rgba(0,0,0,0.45)"
                strokeWidth={g.W * 0.02}
                filter={`url(#${uid}ps)`}
              />
            </svg>

            {/* Front Folded V-Notch Pocket */}
            <div
              className="envelope-front-pocket"
              style={{
                clipPath: `path("M0 0 L${g.W / 2} ${g.notch} L${g.W} 0 L${g.W} ${g.H} L0 ${g.H} Z")`,
              }}
            >
              <svg width={g.W} height={g.H} className="envelope-pocket-folds" aria-hidden="true">
                <defs>
                  <linearGradient id={`${uid}sl`} x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0.06" />
                    <stop offset="1" stopColor="#000000" stopOpacity="0.22" />
                  </linearGradient>
                  <linearGradient id={`${uid}sr`} x1="1" x2="0" y1="0" y2="0">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0.06" />
                    <stop offset="1" stopColor="#000000" stopOpacity="0.22" />
                  </linearGradient>
                  <linearGradient id={`${uid}bt`} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0.09" />
                    <stop offset="1" stopColor="#000000" stopOpacity="0.18" />
                  </linearGradient>
                </defs>
                <path d={`M0 0 L${g.W / 2} ${g.notch} L0 ${g.H} Z`} fill={`url(#${uid}sl)`} />
                <path d={`M${g.W} 0 L${g.W / 2} ${g.notch} L${g.W} ${g.H} Z`} fill={`url(#${uid}sr)`} />
                <path
                  d={`M0 ${g.H} C${g.W * 0.2} ${g.H * 0.86} ${g.W * 0.38} ${g.H * 0.66} ${g.W / 2} ${g.H * 0.6} C${g.W * 0.62} ${g.H * 0.66} ${g.W * 0.8} ${g.H * 0.86} ${g.W} ${g.H} Z`}
                  fill={`url(#${uid}bt)`}
                />
                <polyline
                  points={`0,0.8 ${g.W / 2},${g.notch + 0.8} ${g.W},0.8`}
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* Closed Flap Cast Shadow */}
            <motion.svg
              width={g.W}
              height={g.flapDepth + g.W * 0.06}
              className="envelope-flap-shadow"
              style={{ opacity: flapShadowOpacity }}
              aria-hidden="true"
            >
              <defs>
                <filter id={`${uid}fs`} x="-10%" y="-10%" width="120%" height="130%">
                  <feGaussianBlur stdDeviation={g.W * 0.008} />
                </filter>
              </defs>
              <path
                d={`M${g.W * 0.02} 0 L${g.W / 2} ${g.flapDepth + g.W * 0.008} L${g.W * 0.98} 0`}
                fill="none"
                stroke="rgba(0,0,0,0.65)"
                strokeWidth={g.W * 0.01}
                filter={`url(#${uid}fs)`}
              />
            </motion.svg>

            {/* Wax Seal at Flap Tip */}
            <div
              className="envelope-seal-anchor"
              style={{
                left: g.W / 2,
                top: g.flapDepth - g.seal * 0.16,
              }}
            >
              <CrackingWaxSeal
                idPrefix={`${uid}s`}
                size={g.seal}
                crack={crack}
                stamp={stamp}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
