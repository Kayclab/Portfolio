import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CrumpledPaperNote from './CrumpledPaperNote.jsx';
import { useIsTouchDevice } from '../hooks/useIsTouchDevice.js';

gsap.registerPlugin(ScrollTrigger);

const SKILL_CATEGORIES = [
  {
    id: 'frontend',
    label: 'Front-End Development',
    logos: [
      { name: 'HTML5', src: '/logos/FE/html.webp', top: 4, left: 4, size: 92, rotate: -9 },
      { name: 'CSS3', src: '/logos/FE/css.webp', top: 2, left: 36, size: 88, rotate: 7 },
      { name: 'JavaScript', src: '/logos/FE/Javascript.webp', top: 8, left: 68, size: 96, rotate: -6 },
      { name: 'TypeScript', src: '/logos/FE/typescript.webp', top: 35, left: 19, size: 86, rotate: 11 },
      { name: 'React', src: '/logos/FE/React.webp', top: 32, left: 52, size: 104, rotate: -10 },
      { name: 'Tailwind CSS', src: '/logos/FE/tailwind.webp', top: 64, left: 3, size: 94, rotate: 8 },
      { name: 'Bootstrap', src: '/logos/FE/bootstrap.webp', top: 67, left: 37, size: 84, rotate: -8 },
      { name: 'Vite', src: '/logos/FE/Vite.webp', top: 61, left: 69, size: 90, rotate: 9 },
    ],
  },
  {
    id: 'design',
    label: 'Design & Creative',
    logos: [
      { name: 'Figma', src: '/logos/Design/Figma.webp', top: 6, left: 9, size: 106, rotate: -10 },
      { name: 'Canva', src: '/logos/Design/Canva.webp', top: 10, left: 54, size: 100, rotate: 9 },
      { name: 'Adobe Illustrator', src: '/logos/Design/Adobe Illustrator.webp', top: 38, left: 30, size: 112, rotate: -5 },
      { name: 'After Effects', src: '/logos/Design/After Effect.webp', top: 65, left: 7, size: 94, rotate: 8 },
      { name: 'CapCut', src: '/logos/Design/capcut.webp', top: 64, left: 58, size: 98, rotate: -9 },
    ],
  },
  {
    id: 'backend',
    label: 'Back-End Development',
    logos: [
      { name: 'PHP', src: '/logos/BE/php.webp', top: 10, left: 11, size: 110, rotate: -8 },
      { name: 'Laravel', src: '/logos/BE/laravel.webp', top: 12, left: 56, size: 104, rotate: 10 },
      { name: 'Python', src: '/logos/BE/python.webp', top: 53, left: 15, size: 108, rotate: 7 },
      { name: 'Flask', src: '/logos/BE/flask.webp', top: 50, left: 57, size: 116, rotate: -7 },
    ],
  },
  {
    id: 'data',
    label: 'Data & Analytics',
    logos: [
      { name: 'Python', src: '/logos/Data & Analytics/python.webp', top: 6, left: 8, size: 102, rotate: -9 },
      { name: 'Microsoft Excel', src: '/logos/Data & Analytics/Excel.webp', top: 8, left: 54, size: 98, rotate: 8 },
      { name: 'Google Colab', src: '/logos/Data & Analytics/Google colab.webp', top: 38, left: 28, size: 118, rotate: -4 },
      { name: 'Scikit-learn', src: '/logos/Data & Analytics/Scikit learn.webp', top: 65, left: 6, size: 112, rotate: 7 },
      { name: 'TensorFlow', src: '/logos/Data & Analytics/Tensor flow.webp', top: 63, left: 56, size: 106, rotate: -8 },
    ],
  },
  {
    id: 'tools',
    label: 'Other Tools',
    logos: [
      { name: 'GitHub', src: '/logos/Other%20Tools/Github.webp', top: 10, left: 13, size: 106, rotate: -8 },
      { name: 'VS Code', src: '/logos/Other%20Tools/VS Code.webp', top: 13, left: 57, size: 100, rotate: 9 },
      { name: 'PowerPoint', src: '/logos/Other%20Tools/Power Point.webp', top: 53, left: 13, size: 104, rotate: 7 },
      { name: 'Microsoft Word', src: '/logos/Other%20Tools/Word.webp', top: 51, left: 57, size: 102, rotate: -7 },
    ],
  },
];

  function StickerWithTooltip({ logo, index, isTouch, isTapped, onTapToggle, lazyLoad }) {
    const [hovered, setHovered] = useState(false);
    const [dragging, setDragging] = useState(false);
    const isActive = hovered || dragging || isTapped;

    const tiltDelta = index % 2 === 0 ? -5 : 5;
    const peelRotateX = index % 2 === 0 ? 18 : 15;
    const peelRotateY = index % 2 === 0 ? -20 : 18;

    return (
      <div
        className={`skill-sticker-slot ${isActive ? 'is-active' : ''}`}
        style={{
          '--sticker-top': `${logo.top}%`,
          '--sticker-left': `${logo.left}%`,
          '--sticker-size': `${logo.size}px`,
        }}
      >
        {/* Bordered Tooltip + Avatar Pop spring motion (name only) */}
        <AnimatePresence>
          {isActive && (
            <div className="bordered-tooltip-anchor" role="tooltip">
              <motion.div
                className="bordered-tooltip"
                initial={{ opacity: 0, scale: 0.55, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.65, y: 8 }}
                transition={{
                  type: 'spring',
                  stiffness: 460,
                  damping: 22,
                  mass: 0.65,
                }}
              >
                <span className="bordered-tooltip-title">{logo.name}</span>
                <span className="bordered-tooltip-arrow" aria-hidden="true" />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Genuine interactive Peelable Sticker inside gentle floating wrapper */}
        <motion.div
          className="skill-sticker-float"
          animate={
            isActive
              ? { y: 0, rotate: 0 }
              : {
                y: [0, -(5 + (index % 3) * 2), 0, 4 + (index % 2) * 2, 0],
                rotate: [0, index % 2 === 0 ? 2.5 : -2.5, 0, index % 2 === 0 ? -1.8 : 1.8, 0],
              }
          }
          transition={
            isActive
              ? { duration: 0.2 }
              : {
                duration: 3.4 + (index % 4) * 0.45,
                delay: (index % 5) * 0.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }
          }
        >
          <motion.div
            className="skill-sticker-card"
            drag={!isTouch}
            dragConstraints={{ top: -30, bottom: 30, left: -30, right: 30 }}
            dragElastic={0.36}
            dragSnapToOrigin
            onHoverStart={() => {
              if (!isTouch) setHovered(true);
            }}
            onHoverEnd={() => setHovered(false)}
            onDragStart={() => setDragging(true)}
            onDragEnd={() => setDragging(false)}
            onClick={() => {
              if (isTouch) onTapToggle();
            }}
            style={{
              perspective: 700,
              transformStyle: 'preserve-3d',
              touchAction: isTouch ? 'pan-y' : 'none',
              cursor: isTouch ? 'pointer' : 'grab',
            }}
            initial={{
              opacity: 0,
              scale: 0.78,
              y: 18,
              rotate: logo.rotate,
              rotateX: 0,
              rotateY: 0,
            }}
            animate={
              isTapped
                ? {
                  opacity: 1,
                  y: -10,
                  scale: 1.12,
                  rotate: logo.rotate + tiltDelta,
                  rotateX: peelRotateX,
                  rotateY: peelRotateY,
                  filter: 'drop-shadow(12px 16px 18px rgba(0, 0, 0, 0.28))',
                }
                : {
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  rotate: logo.rotate,
                  rotateX: 0,
                  rotateY: 0,
                  filter:
                    'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.16)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.08))',
                }
            }
            exit={{
              opacity: 0,
              scale: 0.82,
              y: -12,
              transition: { duration: 0.16 },
            }}
            whileHover={
              isTouch
                ? undefined
                : {
                  y: -12,
                  scale: 1.15,
                  rotate: logo.rotate + tiltDelta,
                  rotateX: peelRotateX,
                  rotateY: peelRotateY,
                  filter: 'drop-shadow(14px 20px 22px rgba(0, 0, 0, 0.30))',
                }
            }
            whileTap={isTouch ? { scale: 1.08 } : undefined}
            whileDrag={
              isTouch
                ? undefined
                : {
                  scale: 1.22,
                  rotate: logo.rotate + tiltDelta * 1.4,
                  rotateX: peelRotateX + 4,
                  rotateY: peelRotateY * 1.15,
                  cursor: 'grabbing',
                  filter: 'drop-shadow(18px 26px 28px rgba(0, 0, 0, 0.36))',
                }
            }
            transition={{
              type: 'spring',
              stiffness: 320,
              damping: 22,
              mass: 0.7,
            }}
          >
            <img
              src={logo.src}
              alt={logo.name}
              className="skill-sticker-img"
              loading={lazyLoad ? 'lazy' : 'eager'}
              decoding="async"
              draggable="false"
            />
          </motion.div>
        </motion.div>
      </div>
    );
  }

  export default function SkillsSection() {
    const isTouch = useIsTouchDevice();
    const sectionRef = useRef(null);
    const pinTriggerRef = useRef(null);
    const [activeIdx, setActiveIdx] = useState(0);
    const [tappedStickerKey, setTappedStickerKey] = useState(null);

    useEffect(() => {
      setTappedStickerKey(null);
    }, [activeIdx]);

    useEffect(() => {
      const el = sectionRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();

        mm.add('(min-width: 861px) and (min-height: 540px)', () => {
          const st = ScrollTrigger.create({
            trigger: el,
            start: 'top top',
            end: '+=1800',
            pin: true,
            scrub: true,
            onUpdate: (self) => {
              const next = Math.min(
                SKILL_CATEGORIES.length - 1,
                Math.floor(self.progress * SKILL_CATEGORIES.length)
              );
              setActiveIdx(next);
            },
          });
          pinTriggerRef.current = st;
          return () => {
            pinTriggerRef.current = null;
          };
        });

        return () => mm.revert();
      }, []);

      const handleCategoryClick = (idx) => {
        setActiveIdx(idx);
        const st = pinTriggerRef.current;
          if (st && window.innerWidth > 860 && window.innerHeight >= 540) {
            const targetProgress = (idx + 0.35) / SKILL_CATEGORIES.length;
            const targetY = st.start + targetProgress * (st.end - st.start);
            window.scrollTo({ top: targetY, behavior: 'smooth' });
          }
        };

        const activeCategory = SKILL_CATEGORIES[activeIdx];

        return (
          <section
            id="skill"
            ref={sectionRef}
            className="skills-section"
            aria-label="Skills section"
          >
            <div className="skills-layout">
              {/* Left Area: Heading + Scroll-Driven Category List */}
              <div className="skills-left">
                <div className="skills-header">
                  <h2 className="skills-title-script">Skills</h2>
                  <p className="skills-subtitle">That Shape My Work</p>
                </div>

                <ul className="skills-category-list" aria-label="Skill categories">
                  {SKILL_CATEGORIES.map((cat, idx) => (
                    <li
                      key={cat.id}
                      className={`skills-category-item ${idx === activeIdx ? 'is-active' : ''}`}
                    >
                      <button
                        type="button"
                        className="skills-category-btn"
                        onClick={() => handleCategoryClick(idx)}
                      >
                        {cat.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Center Area: Profile Photo with Subtle Hover Light-Sweep */}
              <div className="skills-center">
                <div className="skills-center-photo-wrap">
                  <img
                    src="/skills%20photo.webp"
                    alt="Rini profile polaroid"
                    className="skills-center-photo"
                    loading="lazy"
                    decoding="async"
                    draggable="false"
                  />
                  <span className="skills-photo-sheen" aria-hidden="true" />
                </div>
              </div>

              {/* Right Area: Playful Abstract Peelable Stickers for Active Category */}
              <div className="skills-right">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCategory.id}
                    className="skills-sticker-grid"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.24, ease: 'easeOut' }}
                  >
                    {activeCategory.logos.map((logo, idx) => {
                      const stickerKey = `${activeCategory.id}-${logo.name}`;
                      return (
                        <StickerWithTooltip
                          key={stickerKey}
                          logo={logo}
                          index={idx}
                          isTouch={isTouch}
                          isTapped={tappedStickerKey === stickerKey}
                          lazyLoad={activeIdx === 0}
                          onTapToggle={() =>
                            setTappedStickerKey((prev) => (prev === stickerKey ? null : stickerKey))
                          }
                        />
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Stationary target slot for the continuous scroll-following cat */}
            <div
              id="skill-cat-slot"
              data-cat-slot
              data-cat-section="#skill"
              data-cat-pin="1800"
              className="skill-cat-slot"
              aria-hidden="true"
            />

            {/* Interactive crumpled paper note in bottom-right corner */}
            <CrumpledPaperNote />
          </section>
        );
      }
