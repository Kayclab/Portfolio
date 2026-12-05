import { useEffect, useRef, useState } from 'react';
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
import ContactSection from './components/ContactSection.jsx';
import GallerySection from './components/GallerySection.jsx';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const lenisRef = useRef(null);
  const [showNavbar, setShowNavbar] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const navTrigger = ScrollTrigger.create({
      trigger: '#about',
      start: 'top 65%',
      onEnter: () => setShowNavbar(true),
      onLeaveBack: () => setShowNavbar(false),
    });

    if (prefersReduced) {
      return () => navTrigger.kill();
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      navTrigger.kill();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = (href) => {
    const target = document.querySelector(href);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Soft lilac glassmorphism pixel trail over pure white */}
      <PixelTrail gridSize={25} trailSize={0.08} interpolate={1.9} shine={1} />

      {/* Centered shining black pill Navbar — appears starting at About section */}
      <Navbar visible={showNavbar} onNavigate={handleNavigate} />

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
      <ContactSection />

      {/* Gallery Section */}
      <GallerySection />
    </>
  );
}
