import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import AUTO_CERTIFICATES from 'virtual:certificates';
import { PROJECT_CATEGORIES, PROJECT_DECK_CARDS } from '../data/projectsData.js';
import { useIsTouchDevice } from '../hooks/useIsTouchDevice.js';
import { lockPageScroll, unlockPageScroll } from '../utils/scrollLock.js';

const ParticlePortrait = lazy(() => import('./ParticlePortrait.jsx'));
const EclipseCertGallery = lazy(() => import('./EclipseCertGallery.jsx'));

function ScrollIndicatorBar({ containerRef, className = '' }) {
  const fillRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const idleTimerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;

    const flush = () => {
      rafId = 0;
      const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
      const next = Math.min(1, Math.max(0, el.scrollTop / maxScroll));
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${next})`;
      }
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        visibleRef.current = false;
        setVisible(false);
      }, 1000);
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(flush);
      }
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', handleScroll);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [containerRef]);

  return (
    <div
      className={`framer-scroll-indicator ${className} ${visible ? 'is-visible' : ''}`}
      aria-hidden="true"
    >
      <div className="framer-scroll-indicator-track">
        <div
          ref={fillRef}
          className="framer-scroll-indicator-fill"
          style={{ transform: 'scaleY(0)' }}
        />
      </div>
    </div>
  );
}

function CategoryIcon({ category }) {
  if (category.iconImage) {
    return (
      <img
        src={category.iconImage}
        alt=""
        className="project-mac-icon-img"
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    );
  }
  if (category.id === 'design') {
    return (
      <div className="project-mac-icon-badge" aria-hidden="true">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#111114" strokeWidth="1.8">
          <path d="M12 19l7-7 3 3-7 7-3-3z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
          <path d="M2 2l7.586 7.586" />
          <circle cx="11" cy="11" r="2" />
        </svg>
      </div>
    );
  }
  return (
    <div className="project-mac-icon-badge" aria-hidden="true">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#111114" strokeWidth="1.8">
        <rect x="3" y="4" width="18" height="14" rx="2" />
        <path d="M8 21h8" />
        <path d="M12 18v3" />
        <path d="M7 10l3 3 5-5" />
      </svg>
    </div>
  );
}

function ProjectItemCard({ item, onOpen }) {
  const [previewErr, setPreviewErr] = useState(false);
  const [logoErr, setLogoErr] = useState(false);

  if (item.isComingSoon) {
    return (
      <article className="mac-project-card is-coming-soon" aria-label="Coming Soon">
        <div className="mac-coming-soon-inner">
          <h4 className="mac-card-title">{item.title}</h4>
          <p className="mac-card-desc">{item.shortExplain}</p>
        </div>
      </article>
    );
  }

  const showPreview = Boolean(item.previewImage) && !previewErr;
  const showLogo = Boolean(item.logoImage) && !logoErr;

  return (
    <article className="mac-project-card" onClick={() => onOpen(item)}>
      <div className="mac-card-preview">
        {showPreview ? (
          <img
            src={item.previewImage}
            alt={item.title}
            className="mac-card-preview-img"
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setPreviewErr(true)}
          />
        ) : (
          <div className="mac-card-preview-placeholder" aria-hidden="true">
            <div className="mac-placeholder-sky" />
            <div className="mac-placeholder-hills" />
          </div>
        )}

        <div className="mac-card-badges">
          {(item.badges || []).map((badge) => (
            <span key={badge} className="mac-card-badge">
              {badge}
            </span>
          ))}
        </div>
      </div>

      <div className="mac-card-body">
        <div
          className={`mac-card-logo-box ${item.logoBg ? 'has-solid-bg' : ''}`}
          style={item.logoBg ? { backgroundColor: item.logoBg } : undefined}
        >
          {showLogo ? (
            <img
              src={item.logoImage}
              alt={`${item.title} logo`}
              className="mac-card-logo-img"
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setLogoErr(true)}
            />
          ) : (
            <span className="mac-card-logo-fallback">logo</span>
          )}
        </div>

        <h4 className="mac-card-title">{item.title}</h4>
        <p className="mac-card-desc">{item.shortExplain}</p>

        <div className="mac-card-footer">
          <span className="mac-card-link-preview">
            {item.linkLabel || 'Project Details'}
          </span>
          <button
            type="button"
            className="mac-card-open-btn"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(item);
            }}
          >
            Open &gt;
          </button>
        </div>
      </div>
    </article>
  );
}

function ProjectDetailPopup({ item, categoryId, onClose }) {
  const modalScrollRef = useRef(null);
  const [mockupErr, setMockupErr] = useState(false);
  const [logoErr, setLogoErr] = useState(false);

  useEffect(() => {
    setMockupErr(false);
    setLogoErr(false);
    if (modalScrollRef.current) modalScrollRef.current.scrollTop = 0;
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    lockPageScroll();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  const showMockup = Boolean(item?.mockupImage) && !mockupErr;
  const showLogo = Boolean(item?.logoImage) && !logoErr;

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div
          className="project-detail-backdrop"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
        >
          <motion.div
            className="project-detail-modal"
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="project-detail-close"
              onClick={onClose}
              aria-label="Close popup"
            >
              ✕
            </button>

            <ScrollIndicatorBar containerRef={modalScrollRef} className="is-in-modal" />

            <div ref={modalScrollRef} className="project-detail-scroll" data-lenis-prevent>
              <div className="project-detail-mockup-wrap">
                {showMockup ? (
                  <img
                    src={item.mockupImage}
                    alt={`${item.title} mockup`}
                    className="project-detail-mockup-img"
                    loading="lazy"
                    decoding="async"
                    onError={() => setMockupErr(true)}
                  />
                ) : (
                  <div className="project-detail-mockup-placeholder">
                    <strong>{item.title} Mockup</strong>
                    <span>
                      Tambahkan mockup di{' '}
                      <code>/projects/{categoryId}/mockups/</code>
                    </span>
                  </div>
                )}
              </div>

              <div className="project-detail-content">
                <div className="project-detail-head">
                  <div
                    className={`project-detail-logo ${item.logoBg ? 'has-solid-bg' : ''}`}
                    style={item.logoBg ? { backgroundColor: item.logoBg } : undefined}
                  >
                    {showLogo ? (
                      <img
                        src={item.logoImage}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        onError={() => setLogoErr(true)}
                      />
                    ) : (
                      <span>logo</span>
                    )}
                  </div>
                  <div>
                    <div className="project-detail-badges">
                      {(item.badges || []).map((b) => (
                        <span key={b} className="project-detail-badge">
                          {b}
                        </span>
                      ))}
                    </div>
                    <h3 id="project-detail-title" className="project-detail-title">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <div className="project-detail-section">
                  <strong className="project-detail-meta-label">Project Description</strong>
                  <p className="project-detail-explain">
                    {item.description || item.shortExplain}
                  </p>
                </div>

                {item.achievement && (
                  <div className="project-detail-callout">
                    <strong className="project-detail-meta-label">Achievement</strong>
                    <p className="project-detail-callout-text">{item.achievement}</p>
                  </div>
                )}

                {Array.isArray(item.features) && item.features.length > 0 && (
                  <div className="project-detail-meta">
                    <strong className="project-detail-meta-label">Core Features</strong>
                    <ul className="project-detail-features">
                      {item.features.map((feat) => (
                        <li key={feat} className="project-detail-feature-item">
                          <span className="project-detail-sparkle-bullet" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                              <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z" />
                            </svg>
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(item.role || item.roleDetails) && (
                  <div className="project-detail-meta">
                    <strong className="project-detail-meta-label">My Role</strong>
                    {item.role && <p className="project-detail-role-title">{item.role}</p>}
                    {item.roleDetails && (
                      <p className="project-detail-role-desc">{item.roleDetails}</p>
                    )}
                  </div>
                )}

                {item.modelMetrics && (
                  <div className="project-detail-metrics">
                    <strong className="project-detail-meta-label">Model Evaluation Results</strong>
                    <p className="project-detail-metrics-text">{item.modelMetrics}</p>
                  </div>
                )}

                {Array.isArray(item.techStack) && item.techStack.length > 0 && (
                  <div className="project-detail-meta">
                    <strong className="project-detail-meta-label">Tech Stack</strong>
                    <div className="project-detail-tech">
                      {item.techStack.map((tech) => (
                        <span key={tech} className="project-detail-tech-tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="project-detail-actions">
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-detail-link-btn"
                    >
                      {item.linkLabel || 'Live Demo'}
                    </a>
                  )}
                  <button
                    type="button"
                    className="project-detail-close-btn"
                    onClick={onClose}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function CategoryWorkspace({
  category,
  activeFilter,
  onFilterChange,
  limit,
  onOpenItem,
  onSeeMore,
  isFullPage = false,
}) {
  const hasFilters = Array.isArray(category?.filters) && category.filters.length > 0;

  const filteredItems = useMemo(() => {
    if (!category) return [];
    if (!hasFilters || activeFilter === 'All') return category.items;
    return category.items.filter((it) =>
      Array.isArray(it.categoryTypes)
        ? it.categoryTypes.includes(activeFilter)
        : it.categoryType === activeFilter
    );
  }, [category, activeFilter, hasFilters]);

  const visibleItems = limit ? filteredItems.slice(0, limit) : filteredItems;

  const realItems = category?.items.filter((i) => !i.isComingSoon) || [];
  const websiteCount =
    realItems.filter((i) =>
      Array.isArray(i.categoryTypes)
        ? i.categoryTypes.includes('Websites')
        : i.categoryType === 'Websites'
    ).length || 0;
  const appCount =
    realItems.filter((i) =>
      Array.isArray(i.categoryTypes)
        ? i.categoryTypes.includes('Apps')
        : i.categoryType === 'Apps'
    ).length || 0;

  return (
    <div className={`project-workspace ${isFullPage ? 'is-fullpage' : ''}`}>
      <div className="project-workspace-hero">
        <CategoryIcon category={category} />
        <h3 className="project-workspace-title">{category.heading}</h3>
        <p className="project-workspace-desc">{category.description}</p>
      </div>

      <div
        className={`project-workspace-toolbar ${!hasFilters || isFullPage ? 'is-centered' : ''
          }`}
      >
        <div className="mac-count-pills">
          {category.id === 'webapp' ? (
            <>
              <span className="mac-count-pill">{websiteCount} Website</span>
              <span className="mac-count-pill">{appCount} Application</span>
            </>
          ) : (
            <span className="mac-count-pill">
              {realItems.length} Projects
            </span>
          )}
        </div>

        {!isFullPage && hasFilters && (
          <div className="mac-filter-pill">
            {category.filters.map((f) => (
              <button
                key={f}
                type="button"
                className={`mac-filter-btn ${activeFilter === f ? 'is-active' : ''}`}
                onClick={() => onFilterChange(f)}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mac-projects-grid">
        {visibleItems.map((item) => (
          <ProjectItemCard key={item.id} item={item} onOpen={onOpenItem} />
        ))}
      </div>

      {!isFullPage && (
        <div className="mac-seemore-wrap">
          <button
            type="button"
            className="mac-seemore-btn"
            onClick={onSeeMore}
          >
            See more &gt;
          </button>
        </div>
      )}
    </div>
  );
}

export default function ProjectSection() {
  const isTouch = useIsTouchDevice();
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [hoveredCardId, setHoveredCardId] = useState(null);
  const [isDropActive, setIsDropActive] = useState(false);
  const [seeMoreOpen, setSeeMoreOpen] = useState(false);
  const [detailItem, setDetailItem] = useState(null);

  const dropzoneRef = useRef(null);
  const fullPageRef = useRef(null);
  const draggedRecentlyRef = useRef(false);

  const activeCategory = selectedCategoryId
    ? PROJECT_CATEGORIES[selectedCategoryId]
    : null;
  const selectedDeckCard = selectedCategoryId
    ? PROJECT_DECK_CARDS.find((c) => c.id === selectedCategoryId) || null
    : null;

  const selectCategory = (catId) => {
    if (!PROJECT_CATEGORIES[catId]) return;
    setSelectedCategoryId(catId);
    setActiveFilter('All');
  };

  const isPointInDropzone = (point) => {
    const el = dropzoneRef.current;
    if (!el || !point) return false;
    const rect = el.getBoundingClientRect();
    const vx = point.x - window.scrollX;
    const vy = point.y - window.scrollY;
    const pad = 48;
    return (
      vx >= rect.left - pad &&
      vx <= rect.right + pad &&
      vy >= rect.top - pad &&
      vy <= rect.bottom + pad
    );
  };

  useEffect(() => {
    if (!seeMoreOpen) return;
    lockPageScroll();
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !detailItem) {
        setSeeMoreOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [seeMoreOpen, detailItem]);

  return (
    <section
      id="project"
      className={`project-section ${detailItem || seeMoreOpen ? 'has-overlay' : ''}`}
      aria-label="My Project section"
    >
      {/* Cat landing slot in top-right corner */}
      <div
        id="project-cat-slot"
        data-cat-slot
        data-cat-section="#project"
        className="project-cat-slot"
        aria-hidden="true"
      />

      <div className="project-container">
        <div className="project-header">
          <h2 className="project-title-combo">
            <span className="project-title-my">My</span>
            <span className="project-title-main">Projects</span>
          </h2>
        </div>

        {/* Top Deck: Larger Left Drop-zone + 3 Draggable Particle Cards */}
        <LayoutGroup id="project-deck">
          <div className="project-deck-row">
            <div
              ref={dropzoneRef}
              className={`project-dropzone ${isDropActive ? 'is-drag-over' : ''} ${selectedDeckCard ? 'has-selection' : ''
                }`}
            >
              {selectedDeckCard ? (
                <motion.div
                  key={`active-${selectedDeckCard.id}`}
                  layoutId={`deck-card-${selectedDeckCard.id}`}
                  drag={!isTouch}
                  dragSnapToOrigin
                  dragElastic={0.22}
                  dragMomentum={false}
                  whileDrag={isTouch ? undefined : { scale: 1.03, zIndex: 60, cursor: 'grabbing' }}
                  whileTap={isTouch ? { scale: 0.98 } : undefined}
                  transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.85 }}
                  role="button"
                  tabIndex={0}
                  className="particle-card is-in-dropzone"
                  style={{
                    touchAction: isTouch ? 'pan-y' : 'none',
                    cursor: isTouch ? 'pointer' : 'grab',
                  }}
                  onDragStart={() => {
                    draggedRecentlyRef.current = true;
                  }}
                  onDragEnd={(_, info) => {
                    const stillInside = isPointInDropzone(info.point);
                    if (!stillInside || info.offset.x > 65) {
                      setSelectedCategoryId(null);
                      setActiveFilter('All');
                    }
                    window.setTimeout(() => {
                      draggedRecentlyRef.current = false;
                    }, 80);
                  }}
                  onClick={() => {
                    if (draggedRecentlyRef.current) return;
                    setSelectedCategoryId(null);
                    setActiveFilter('All');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedCategoryId(null);
                      setActiveFilter('All');
                    }
                  }}
                  aria-label={`Remove ${selectedDeckCard.pillLabel} from active slot`}
                  title="Drag out or click to put back"
                >
                  <span className="particle-card-pill is-on-border">
                    {selectedDeckCard.pillLabel}
                  </span>

                  <div className="particle-card-inner">
                    <img
                      src={selectedDeckCard.image}
                      alt={selectedDeckCard.pillLabel}
                      className="particle-portrait-photo"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      style={{ opacity: 1 }}
                    />

                    <div className="particle-card-overlay">
                      <span className="particle-card-number">
                        {selectedDeckCard.number}
                      </span>
                      <p className="particle-card-caption is-see-below">
                        See details below ↓
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  className="project-dropzone-idle"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <motion.div
                    className="project-dropzone-icon"
                    animate={{ scale: [1, 1.08, 1], opacity: [0.75, 1, 0.75] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    aria-hidden="true"
                  >
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3v12" />
                      <path d="m7 10 5 5 5-5" />
                      <path d="M5 19h14" />
                    </svg>
                  </motion.div>
                  <p className="project-dropzone-prompt">
                    Drag or Click
                    <br />
                    the card to
                    <br />
                    open it here
                  </p>
                </motion.div>
              )}
            </div>

            <div className="project-particle-cards">
              {PROJECT_DECK_CARDS.map((card) => {
                const isSelected = selectedCategoryId === card.id;
                const isHovered = hoveredCardId === card.id;

                return (
                  <div key={card.id} className="particle-card-col">
                    {isSelected ? (
                      <div className="particle-card-empty-slot" aria-hidden="true" />
                    ) : (
                      <motion.div
                        layoutId={`deck-card-${card.id}`}
                        drag={!isTouch}
                        dragSnapToOrigin
                        dragElastic={0.18}
                        dragMomentum={false}
                        whileDrag={isTouch ? undefined : { scale: 1.05, zIndex: 60, cursor: 'grabbing' }}
                        whileTap={isTouch ? { scale: 0.97 } : undefined}
                        transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.85 }}
                        role="button"
                        tabIndex={0}
                        className="particle-card-draggable"
                        style={{
                          touchAction: isTouch ? 'pan-y' : 'none',
                          cursor: isTouch ? 'pointer' : 'grab',
                        }}
                        onDragStart={() => {
                          draggedRecentlyRef.current = true;
                        }}
                        onDrag={(_, info) => {
                          setIsDropActive(isPointInDropzone(info.point));
                        }}
                        onDragEnd={(_, info) => {
                          const hit = isPointInDropzone(info.point);
                          setIsDropActive(false);
                          if (hit) {
                            selectCategory(card.id);
                          }
                          window.setTimeout(() => {
                            draggedRecentlyRef.current = false;
                          }, 80);
                        }}
                        onMouseEnter={() => setHoveredCardId(card.id)}
                        onMouseLeave={() => setHoveredCardId(null)}
                        onClick={() => {
                          if (draggedRecentlyRef.current) return;
                          selectCategory(card.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            selectCategory(card.id);
                          }
                        }}
                        aria-label={`Open ${card.pillLabel} projects`}
                      >
                        <span className="particle-card-pill">{card.pillLabel}</span>

                        <div className="particle-card">
                          <div className="particle-card-inner">
                            <Suspense fallback={null}>
                              <ParticlePortrait
                                src={card.image}
                                alt={card.pillLabel}
                                active={isHovered}
                                colorPixels
                                spacing={6}
                                dotSize={94}
                                shape="square"
                                intro={false}
                                photo
                              />
                            </Suspense>

                            <div className="particle-card-overlay">
                              <span className="particle-card-number">
                                {card.number}
                              </span>
                              <p className="particle-card-caption">
                                {card.caption}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </LayoutGroup>

        {/* macOS Safari-style Browser Window */}
        <div className="project-mac-window">
          <div className="project-mac-titlebar">
            <div className="mac-titlebar-left">
              <span className="mac-dot mac-dot--red" />
              <span className="mac-dot mac-dot--yellow" />
              <span className="mac-dot mac-dot--green" />
              <span className="mac-nav-chevrons" aria-hidden="true">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </span>
            </div>

            <div className="mac-address-pill">
              <svg className="mac-lock-icon" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>Review Project</span>
            </div>

            <div className="mac-titlebar-right" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                <polyline points="16 6 12 2 8 6" />
                <line x1="12" y1="2" x2="12" y2="15" />
              </svg>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </div>
          </div>

          <div className="project-mac-body">
            {activeCategory ? (
              <CategoryWorkspace
                category={activeCategory}
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                limit={8}
                onOpenItem={(item) => setDetailItem(item)}
                onSeeMore={() => setSeeMoreOpen(true)}
              />
            ) : (
              <div className="project-mac-empty">
                <img
                  src="/kucing%20mac.webp"
                  alt="Cat helper sticker"
                  className="project-mac-empty-cat"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
                <div className="project-mac-empty-copy">
                  <h4>Pick a Project Category</h4>
                  <p>
                    Choose the project you want to see by dragging and dropping a card
                    or clicking a card above.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Eclipse Orbit Certificate Gallery below MacBook Tab (auto-loaded from gambar/projects/certificates/) */}
        <Suspense fallback={<div className="eclipse-cert-section" aria-hidden="true" />}>
          <EclipseCertGallery certificates={AUTO_CERTIFICATES} />
        </Suspense>
      </div>

      {/* Full-Page "See more" View (rendered via Portal above everything) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {seeMoreOpen && activeCategory && (
              <motion.div
                ref={fullPageRef}
                data-lenis-prevent
                className="project-fullpage-overlay"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 18 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Fixed Back Trigger button (Framer Back Trigger style) */}
                <motion.button
                  type="button"
                  className="framer-back-trigger"
                  onClick={() => setSeeMoreOpen(false)}
                  whileHover="hover"
                  whileTap={{ scale: 0.96 }}
                  aria-label="Back to My Projects"
                >
                  <motion.span
                    className="framer-back-trigger-icon"
                    variants={{
                      hover: { x: -3 },
                    }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 12H5" />
                      <path d="M12 19l-7-7 7-7" />
                    </svg>
                  </motion.span>
                  <span className="framer-back-trigger-label">Back</span>
                </motion.button>

                {/* Fixed floating filter navbar that follows scroll */}
                {Array.isArray(activeCategory.filters) && activeCategory.filters.length > 0 && (
                  <nav className="project-fullpage-floating-nav" aria-label="Filter projects">
                    <div className="mac-filter-pill is-floating-nav">
                      {activeCategory.filters.map((f) => (
                        <button
                          key={f}
                          type="button"
                          className={`mac-filter-btn ${activeFilter === f ? 'is-active' : ''}`}
                          onClick={() => setActiveFilter(f)}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </nav>
                )}

                <ScrollIndicatorBar containerRef={fullPageRef} />

                <div className="project-fullpage-inner">
                  <CategoryWorkspace
                    category={activeCategory}
                    activeFilter={activeFilter}
                    onFilterChange={setActiveFilter}
                    limit={null}
                    onOpenItem={(item) => setDetailItem(item)}
                    onSeeMore={() => { }}
                    isFullPage
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Project Detail Popup ("Open >" button) */}
      <ProjectDetailPopup
        item={detailItem}
        categoryId={activeCategory?.id || 'webapp'}
        onClose={() => setDetailItem(null)}
      />
    </section>
  );
}
