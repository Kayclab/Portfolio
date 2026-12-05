import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import CatTracker from './CatTracker.jsx';

const TARGET_LINES = ['PORT', 'FOLI'];

function LaptopSticker() {
  return (
    <motion.svg
      className="sticker-laptop"
      viewBox="0 0 96 82"
      fill="none"
      aria-hidden="true"
      initial={{ opacity: 0, y: 24, scale: 0.65, rotate: -18 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: -8 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.35 }}
    >
      <rect x="13" y="8" width="70" height="45" rx="7" fill="#ffffff" stroke="#ffffff" strokeWidth="6" />
      <path d="M5 55 L91 55 L84 72 L12 72 Z" fill="#ffffff" stroke="#ffffff" strokeWidth="6" strokeLinejoin="round" />
      <rect x="15" y="10" width="66" height="42" rx="5" fill="#ffffff" stroke="#181818" strokeWidth="3.2" />
      <rect x="20" y="15" width="56" height="32" rx="2.5" fill="#f7f7f9" stroke="#181818" strokeWidth="2" />
      <circle cx="25" cy="19" r="1.4" fill="#181818" />
      <circle cx="30" cy="19" r="1.4" fill="#181818" />
      <circle cx="35" cy="19" r="1.4" fill="#181818" />
      <text
        x="48"
        y="39"
        textAnchor="middle"
        fontFamily="monospace"
        fontWeight="700"
        fontSize="18"
        fill="#181818"
      >
        {'</>'}
      </text>
      <path d="M8 54 L88 54 L81 69 L15 69 Z" fill="#ffffff" stroke="#181818" strokeWidth="3.2" strokeLinejoin="round" />
      <line x1="20" y1="59" x2="76" y2="59" stroke="#181818" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="38" y="62.5" width="20" height="3.5" rx="1.2" fill="#181818" />
    </motion.svg>
  );
}

function MouseSticker() {
  return (
    <motion.svg
      className="sticker-mouse"
      viewBox="0 0 64 86"
      fill="none"
      aria-hidden="true"
      initial={{ opacity: 0, y: 24, scale: 0.65, rotate: 0 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 18 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.42 }}
    >
      <rect x="12" y="10" width="40" height="64" rx="20" fill="#ffffff" stroke="#ffffff" strokeWidth="7" />
      <rect x="14" y="12" width="36" height="60" rx="18" fill="#ffffff" stroke="#181818" strokeWidth="3.2" />
      <line x1="15" y1="36" x2="49" y2="36" stroke="#181818" strokeWidth="2.6" />
      <line x1="32" y1="12" x2="32" y2="36" stroke="#181818" strokeWidth="2.6" />
      <rect x="29" y="19" width="6" height="11" rx="3" fill="#181818" />
    </motion.svg>
  );
}

export default function ScrambleTitle() {
  const titleRef = useRef(null);

  // Automatic sequential zoom wave across letters after bottom-up entrance
  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll('.porto-char');
      if (!chars.length) return;

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.9, delay: 0.95 });
      tl.to(chars, {
        scale: 1.18,
        y: -8,
        duration: 0.28,
        ease: 'power2.out',
        stagger: {
          each: 0.11,
          yoyo: true,
          repeat: 1,
        },
      });
    }, titleRef);

    return () => ctx.revert();
  }, []);

  const renderChar = (char, key, delayIdx) => (
    <motion.span
      key={key}
      className="porto-char"
      initial={{ opacity: 0, y: 42 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.55,
        ease: [0.22, 1, 0.36, 1],
        delay: delayIdx * 0.045,
      }}
    >
      {char}
    </motion.span>
  );

  return (
    <div className="title-cluster">
      {/* Explore My selection box */}
      <motion.div
        className="explore-box"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="explore-corner explore-corner--tl" />
        <span className="explore-corner explore-corner--tr" />
        <span className="explore-corner explore-corner--bl" />
        <span className="explore-corner explore-corner--br" />
        <span className="explore-text">Explore My</span>
      </motion.div>

      {/* PORT / FOLI + Cat */}
      <h1 ref={titleRef} className="porto-title" aria-label="PORTFOLIO">
        <span className="porto-line porto-line--top">
          {TARGET_LINES[0].split('').map((ch, i) => renderChar(ch, `t-${i}`, i))}
          <LaptopSticker />
        </span>

        <span className="porto-line porto-line--bottom">
          <MouseSticker />
          {TARGET_LINES[1].split('').map((ch, i) => renderChar(ch, `b-${i}`, i + 5))}
          <CatTracker />
        </span>
      </h1>
    </div>
  );
}
