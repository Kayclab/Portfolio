import { Suspense, lazy, useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PixelTrail from './components/PixelTrail.jsx';
import Navbar from './components/Navbar.jsx';
import ScrambleTitle from './components/ScrambleTitle.jsx';
import LanyardCard from './components/LanyardCard.jsx';
import AboutSection from './components/AboutSection.jsx';
import SkillsSection from './components/SkillsSection.jsx';
import ProjectSection from './components/ProjectSection.jsx';

const ContactSection = lazy(() => import('./components/ContactSection.jsx'));
const GallerySection = lazy(() => import('./components/GallerySection.jsx'));

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export default function App() {
  const lenisRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchPrimary =
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(hover: hover)').matches;

    // On touch devices (smartphones & tablets), use native hardware-accelerated momentum scroll
    // to prevent Lenis vs native touch-scroll & ScrollTrigger conflicts.
    if (prefersReduced || isTouchPrimary) {
      const onOrientation = () => {
        window.setTimeout(() => ScrollTrigger.refresh(), 180);
      };
      window.addEventListener('orientationchange', onOrientation, { passive: true });
      return () => {
        window.removeEventListener('orientationchange', onOrientation);
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;
    window.__lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  const handleNavigate = useCallback((href) => {
    const target = document.querySelector(href);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <>
      {/* Soft lilac glassmorphism pixel trail over pure white */}
      <PixelTrail gridSize={25} trailSize={0.08} interpolate={1.9} shine={1} />

      {/* Centered shining black pill Navbar — appears starting at About section */}
      <Navbar onNavigate={handleNavigate} />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-left">
            <ScrambleTitle />
          </div>
          <div className="hero-right">
            <LanyardCard />
          </div>
        </div>
      </section>

      {/* About Section */}
      <AboutSection />

      {/* Skills Section */}
      <SkillsSection />

      {/* Project Section */}
      <ProjectSection />

      {/* Contact Section */}
      <Suspense fallback={<section id="contact" className="contact-section" aria-hidden="true" />}>
        <ContactSection />
      </Suspense>

      {/* Gallery Section */}
      <Suspense fallback={<section id="galery" className="gallery-section" aria-hidden="true" />}>
        <GallerySection />
      </Suspense>
    </>
  );
}
