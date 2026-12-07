import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BIO_TEXT =
  "I'm Kaila Puteri Iskandar, a Software Engineering student specializing in Website Development and Frontend Engineering. I enjoy building responsive, interactive, and visually engaging websites by combining modern technologies, creative design, and smooth user experience";

const BIO_WORDS = BIO_TEXT.split(' ');

export default function AboutSection() {
  const sectionRef = useRef(null);
  const bioRef = useRef(null);
  const stabiloRef = useRef(null);
  const taglineShineRef = useRef(null);
  const eduShineRef = useRef(null);

  // Scroll-driven progressive bolding on the bio + reversible stabilo highlight
  useEffect(() => {
    const section = sectionRef.current;
    const bioEl = bioRef.current;
    const stabiloEl = stabiloRef.current;
    if (!section || !bioEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wordEls = bioEl.querySelectorAll('.bio-word');

    if (prefersReduced) {
      wordEls.forEach((w) => w.classList.add('bio-word--bold'));
      if (stabiloEl) gsap.set(stabiloEl, { scaleX: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      if (wordEls.length) {
        gsap.fromTo(
          wordEls,
          {
            color: '#8e8e98',
            textShadow: '0 0 0 rgba(11, 11, 13, 0)',
          },
          {
            color: '#0b0b0d',
            textShadow: '0.45px 0 0 #0b0b0d, -0.35px 0 0 #0b0b0d',
            stagger: 0.04,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 68%',
              end: 'center 42%',
              scrub: 0.65,
            },
          }
        );
      }

      // Stabilo highlight: sweeps left->right on scroll down, retracts on scroll up
      if (stabiloEl) {
        gsap.fromTo(
          stabiloEl,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: stabiloEl,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleTaglineMove = (e) => {
    const shineEl = taglineShineRef.current;
    if (!shineEl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    shineEl.style.opacity = '1';
    shineEl.style.background = `radial-gradient(150px circle at ${x}% ${y}%, rgba(255,255,255,0.28), transparent 70%)`;
  };

  const handleEduMove = (e) => {
    const shineEl = eduShineRef.current;
    if (!shineEl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    shineEl.style.opacity = '1';
    shineEl.style.background = `radial-gradient(200px circle at ${x}% ${y}%, rgba(255,255,255,0.24), transparent 72%)`;
  };

  return (
    <section id="about" ref={sectionRef} className="about-section">
      {/* Target anchor where the Cat lands in the top-right corner on scroll */}
      <div
        id="about-cat-slot"
        data-cat-slot
        data-cat-section="#about"
        className="about-cat-slot"
        aria-hidden="true"
      />

      <div className="about-container">
        {/* Left: Complete hello.svg composition */}
        <motion.div
          className="about-left"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <img
            src="/hello.webp"
            alt="Hello — Kaila Puteri Iskandar"
            className="about-hello-full"
            width={1192}
            height={1248}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </motion.div>

        {/* Right: Scroll-bold bio + Reversible stabilo tagline + HTML Education card & swaying IPB logo */}
        <div className="about-right">
          <p ref={bioRef} className="about-bio">
            {BIO_WORDS.map((word, idx) => (
              <span key={idx} className="bio-word">
                {word}
                {idx < BIO_WORDS.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>

          {/* Left-to-right highlighter ("stabilo") reveal that reverses on scroll up */}
          <div
            className="about-tagline-wrap"
            onPointerMove={handleTaglineMove}
            onPointerLeave={() => {
              if (taglineShineRef.current) taglineShineRef.current.style.opacity = '0';
            }}
          >
            <span ref={stabiloRef} className="about-tagline-bg" aria-hidden="true" />
            <span
              ref={taglineShineRef}
              className="cursor-shine"
              aria-hidden="true"
              style={{ opacity: 0 }}
            />
            <span className="about-tagline-text">
              Always curious, always learning, always creating.
            </span>
          </div>

          {/* Education card (HTML/CSS + cursor-only shine) + swaying IPB logo */}
          <motion.div
            className="education-wrapper"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55, delay: 0.08 }}
          >
            <div
              className="education-card shining-surface"
              onPointerMove={handleEduMove}
              onPointerLeave={() => {
                if (eduShineRef.current) eduShineRef.current.style.opacity = '0';
              }}
            >
              <span
                ref={eduShineRef}
                className="cursor-shine"
                aria-hidden="true"
                style={{ opacity: 0 }}
              />
              <div className="education-dashed">
                <span className="education-heading">Education</span>
                <span className="education-year">2024-now</span>

                <span className="education-school">Institut Pertanian Bogor</span>
                <span aria-hidden="true" />

                <span className="education-major">Software Engineer</span>
                <span className="education-gpa">GPA 3,86/4,00</span>
              </div>
            </div>

            <motion.img
              src="/Logo%20IPB.webp"
              alt="Logo Institut Pertanian Bogor"
              className="ipb-logo-sway"
              width={346}
              height={346}
              loading="lazy"
              decoding="async"
              animate={{
                x: [-6, 6, -6],
                rotate: [-4, 4, -4],
              }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              draggable={false}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
