import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = [
  { label: 'About', href: '#about', icon: 'about' },
  { label: 'Skill', href: '#skill', icon: 'skill' },
  { label: 'Project', href: '#project', icon: 'project' },
  { label: 'Contact', href: '#contact', icon: 'contact' },
  { label: 'Galery', href: '#galery', icon: 'galery' },
];

function NavIcon({ name }) {
  switch (name) {
    case 'about':
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5" />
        </svg>
      );
    case 'skill':
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" />
        </svg>
      );
    case 'project':
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'contact':
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case 'galery':
    default:
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="m21 15-5-5L5 20" />
        </svg>
      );
  }
}

export default function Navbar({ onNavigate }) {
  const headerRef = useRef(null);
  const navRef = useRef(null);
  const shineRef = useRef(null);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [activeSection, setActiveSection] = useState(null);
  const [isNavHovered, setIsNavHovered] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileDock, setIsMobileDock] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => setIsMobileDock(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Collapse expanded mobile navbar cleanly when tapping anywhere outside it
  useEffect(() => {
    if (!isNavHovered) return;
    const onOutsidePointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setIsNavHovered(false);
        setHoveredItem(null);
      }
    };
    document.addEventListener('pointerdown', onOutsidePointerDown, { passive: true });
    return () => document.removeEventListener('pointerdown', onOutsidePointerDown);
  }, [isNavHovered]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let scrollRaf = 0;
    let lastScrolled = null;
    let lastActive = undefined;

    const measureScroll = () => {
      scrollRaf = 0;
      const nextScrolled = window.scrollY > window.innerHeight * 0.45;
      if (nextScrolled !== lastScrolled) {
        lastScrolled = nextScrolled;
        setIsScrolled(nextScrolled);
      }

      const triggerY = window.innerHeight * 0.42;
      let current = null;
      for (const item of NAV_ITEMS) {
        const sec = document.querySelector(item.href);
        if (!sec) continue;
        const rect = sec.getBoundingClientRect();
        if (rect.top <= triggerY) {
          current = item.label;
        }
      }
      if (current !== lastActive) {
        lastActive = current;
        setActiveSection(current);
      }
    };

    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(measureScroll);
      }
    };

    measureScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const enterOffsetY = window.innerWidth <= 768 ? 24 : -20;

    const ctx = gsap.context(() => {
      gsap.set(header, {
        opacity: 0,
        y: enterOffsetY,
        pointerEvents: 'none',
      });

      if (prefersReduced) {
        ScrollTrigger.create({
          trigger: '#about',
          start: 'top 75%',
          onEnter: () => gsap.set(header, { opacity: 1, y: 0, pointerEvents: 'auto' }),
          onLeaveBack: () => gsap.set(header, { opacity: 0, y: enterOffsetY, pointerEvents: 'none' }),
        });
        return;
      }

      gsap.to(header, {
        opacity: 1,
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#about',
          start: 'top 65%',
          end: 'top 22%',
          scrub: true,
          onUpdate: (self) => {
            header.style.pointerEvents = self.progress > 0.1 ? 'auto' : 'none';
          },
        },
      });
    }, headerRef);

    return () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', onScroll);
      ctx.revert();
    };
  }, []);

  const isCompact = !isMobileDock && isScrolled && !isNavHovered;

  const handleClick = (e, href) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(href);
    }
    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 860) {
      setIsNavHovered(false);
      setHoveredItem(null);
    }
  };

  const handlePointerEnter = () => {
    setIsNavHovered(true);
  };

  const handlePointerMove = (e) => {
    const shineEl = shineRef.current;
    if (!shineEl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    shineEl.style.opacity = '1';
    shineEl.style.background = `radial-gradient(200px circle at ${x}% ${y}%, rgba(255,255,255,0.28), rgba(255,255,255,0.06) 45%, transparent 72%)`;
  };

  const handlePointerLeave = () => {
    if (shineRef.current) {
      shineRef.current.style.opacity = '0';
    }
    setHoveredItem(null);
    setIsNavHovered(false);
  };

  return (
    <header ref={headerRef} className="navbar-wrap">
      <motion.nav
        ref={navRef}
        layout
        className={`shining-navbar ${isCompact ? 'is-compact' : ''}`}
        aria-label="Navigasi utama"
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onFocus={() => setIsNavHovered(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setIsNavHovered(false);
          }
        }}
        onClick={() => {
          if (isCompact) setIsNavHovered(true);
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.75 }}
      >
        {/* Shining metallic spotlight ONLY when cursor touches navbar */}
        <span
          ref={shineRef}
          className="cursor-shine"
          aria-hidden="true"
          style={{ opacity: 0 }}
        />

        <AnimatePresence mode="popLayout" initial={false}>
          {isCompact ? (
            <motion.button
              key="compact-menu"
              type="button"
              className="navbar-compact-btn"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.18 }}
              aria-label="Buka menu navigasi"
            >
              <img
                src="/Stiker%20kaila.webp"
                alt="Menu"
                className="navbar-compact-sticker"
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </motion.button>
          ) : (
            <motion.div
              key="expanded-menu"
              className="navbar-expanded-inner"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.18 }}
            >
              <ul className="navbar-links">
                {NAV_ITEMS.map((item) => {
                  const isHovered = hoveredItem === item.label;
                  const isActive = activeSection === item.label;
                  return (
                    <li
                      key={item.label}
                      className="navbar-item"
                      onMouseEnter={() => setHoveredItem(item.label)}
                    >
                      {isHovered && (
                        <motion.span
                          layoutId="nav-hover-pill"
                          className="navbar-hover-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        />
                      )}
                      <motion.a
                        href={item.href}
                        onClick={(e) => handleClick(e, item.href)}
                        className={`navbar-link ${isActive ? 'is-active' : ''}`}
                        style={{
                          color: isHovered || isActive ? '#ffffff' : 'rgba(244, 244, 248, 0.78)',
                        }}
                        whileTap={{ scale: 0.92 }}
                      >
                        <span className="navbar-mobile-icon" aria-hidden="true">
                          <NavIcon name={item.icon} />
                        </span>
                        <span className="navbar-link-label">{item.label}</span>
                      </motion.a>
                      {isActive && <span className="navbar-active-line" aria-hidden="true" />}
                    </li>
                  );
                })}
              </ul>

              <motion.a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=kailaputeriiska@gmail.com&su=I%20would%20like%20to%20hire%20you"
                target="_blank"
                rel="noopener noreferrer"
                className="navbar-hire-btn"
                aria-label="Hire Me"
                whileHover={{ scale: 1.05, boxShadow: '0 4px 16px rgba(255,255,255,0.38)' }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              >
                <span className="navbar-hire-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </span>
                <span className="navbar-hire-text">Hire Me</span>
              </motion.a>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  );
}
