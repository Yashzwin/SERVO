import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight, Settings } from 'lucide-react';
import liquidMotion from '../utils/liquidMotion';
import { getUserData } from '../utils/storage';

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'Scanner', path: '/scanner' },
  { label: 'Map', path: '/map' },
  { label: 'Volunteer', path: '/volunteer' },
  { label: 'Impact', path: '/impact' },
  { label: 'Community', path: '/community' },
  { label: 'Leaderboard', path: '/leaderboard' },
];

/**
 * DraggablePill — Glass pill with smooth drag and bouncy spring.
 * Uses refs + requestAnimationFrame during drag for zero-jank movement.
 */
function DraggablePill({ activeIndex, onNavigate, links }) {
  const containerRef = useRef(null);
  const pillRef = useRef(null);
  const tabsRef = useRef([]);
  const [ready, setReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Pill visual state — only for non-drag updates (click nav, mount, resize)
  const [pillLeft, setPillLeft] = useState(0);
  const [pillWidth, setPillWidth] = useState(0);
  const [pillScale, setPillScale] = useState(1);
  const [pillScaleY, setPillScaleY] = useState(1);
  const [posTransition, setPosTransition] = useState('none');
  const [widthTransition, setWidthTransition] = useState('none');

  // Drag state — refs for zero-jank updates during drag
  const dragStartX = useRef(null);
  const dragStartY = useRef(null);
  const dragStartLeft = useRef(0);
  const hasMoved = useRef(false);
  const justDragged = useRef(false);
  const lastHoverWidth = useRef(0);
  const isDraggingRef = useRef(false);
  const holdTimerRef = useRef(null);

  const isSettings = activeIndex === -1;

  // Bouncy transition strings
  const BOUNCY_POS = 'left 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
  const BOUNCY_WIDTH = 'width 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
  const SMOOTH_POS = 'left 0.3s cubic-bezier(0.25, 0.1, 0.25, 1)';
  const SMOOTH_WIDTH = 'width 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)';

  // iOS-style rubber-band: heavy resistance past edges
  function rubberBand(offset, maxOverscroll) {
    return (1 - 1 / ((offset / maxOverscroll * 0.55) + 1)) * maxOverscroll;
  }

  // Get clamped or rubber-banded pill left
  function getPillLeft(rawLeft) {
    const tabs = tabsRef.current;
    if (tabs.length === 0) return rawLeft;
    const minLeft = tabs[0].left;
    const maxLeft = tabs[tabs.length - 1].left;
    if (rawLeft < minLeft) {
      return minLeft - rubberBand(minLeft - rawLeft, 80);
    } else if (rawLeft > maxLeft) {
      return maxLeft + rubberBand(rawLeft - maxLeft, 80);
    }
    return rawLeft;
  }

  // Hard clamp — used only on initial mount to prevent escape
  function clampPillLeft(left) {
    const tabs = tabsRef.current;
    if (tabs.length === 0) return left;
    const minLeft = tabs[0].left;
    const maxLeft = tabs[tabs.length - 1].left;
    return Math.max(minLeft, Math.min(maxLeft, left));
  }

  // Measure tabs on mount, resize, AND when links change (tab appears/disappears)
  useEffect(() => {
    function measure() {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const els = container.querySelectorAll('[data-nav-tab]');
      if (els.length === 0) return;
      tabsRef.current = Array.from(els).map((el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - rect.left,
          width: r.width,
          center: r.left - rect.left + r.width / 2,
        };
      });
      const t = tabsRef.current[activeIndex] || tabsRef.current[0] || { left: 0, width: 0 };
      // Clamp on initial render — prevents escape on refresh
      setPillLeft(clampPillLeft(t.left));
      setPillWidth(t.width);
      lastHoverWidth.current = t.width;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setPosTransition(BOUNCY_POS);
          setWidthTransition(BOUNCY_WIDTH);
          setReady(true);
        });
      });
    }
    const t1 = setTimeout(measure, 30);
    const t2 = setTimeout(measure, 200);
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', measure);
    };
  }, [links]); // eslint-disable-line react-hooks/exhaustive-deps

  // When activeIndex changes (click navigation), animate to new tab
  useEffect(() => {
    if (!ready) return;
    if (isSettings) {
      setTimeout(() => {
        setPillScale(0);
        setPillScaleY(0);
      }, 0);
      return;
    }
    const t = tabsRef.current[activeIndex] || { left: 0, width: 0 };
    setTimeout(() => {
      setPosTransition(BOUNCY_POS);
      setWidthTransition(BOUNCY_WIDTH);
      setPillScale(1);
      setPillScaleY(1);
      setPillLeft(clampPillLeft(t.left));
      setPillWidth(t.width);
    }, 0);
    lastHoverWidth.current = t.width;
  }, [activeIndex, ready, isSettings]);

  function findTab(clientX) {
    const container = containerRef.current;
    if (!container) return 0;
    const relX = clientX - container.getBoundingClientRect().left;
    let best = 0, bestDist = Infinity;
    tabsRef.current.forEach((t, i) => {
      const d = Math.abs(relX - t.center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  }

  // Drag listeners — smooth via refs + rAF, no React state during drag
  useEffect(() => {
    let rafId = null;

    function onMove(e) {
      if (dragStartX.current === null) return;
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      const dx = cx - dragStartX.current;
      const dy = cy - dragStartY.current;

      if (!hasMoved.current && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
        hasMoved.current = true;
        isDraggingRef.current = true;
        setIsDragging(true);
        clearTimeout(holdTimerRef.current);
        // Kill transitions for instant drag following
        const el = pillRef.current;
        if (el) {
          el.style.transition = 'none';
        }
      }
      if (hasMoved.current) {
        e.preventDefault();
        // Direct DOM update via rAF — zero React re-renders during drag
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const el = pillRef.current;
          if (!el) return;
          const tabs = tabsRef.current;
          const rawLeft = dragStartLeft.current + dx;
          const minLeft = tabs[0]?.left ?? 0;
          const maxLeft = tabs[tabs.length - 1]?.left ?? 0;
          const isOverscroll = rawLeft < minLeft || rawLeft > maxLeft;
          const left = getPillLeft(rawLeft);
          el.style.left = left + 'px';

          // Horizontal stretch when past the edge
          let scaleX = 1.06, scaleY = 0.93, skewX = 0;
          if (isOverscroll) {
            const overscroll = rawLeft < minLeft ? minLeft - rawLeft : rawLeft - maxLeft;
            const stretchFactor = Math.min(overscroll / 60, 0.15);
            const dir = rawLeft < minLeft ? -1 : 1;
            scaleX = 1.06 + stretchFactor * 0.5;
            skewX = dir * stretchFactor * 8;
          }

          // Vertical drag → stretch in the direction of the pull
          let translateY = 0, skewY = 0;
          if (Math.abs(dy) > 5) {
            const vFactor = Math.min(Math.abs(dy) / 100, 0.1);
            const vDir = dy > 0 ? 1 : -1; // 1 = down, -1 = up
            scaleY += vFactor * 0.6;       // grow taller in drag direction
            scaleX += vFactor * 0.25;      // slightly wider
            translateY = vDir * vFactor * 8; // shift slightly in drag direction
            skewY = vDir * vFactor * 3;    // subtle tilt toward drag
          }

          el.style.transform = `scaleX(${scaleX}) scaleY(${scaleY}) skewX(${skewX}deg) skewY(${skewY}deg) translateY(${translateY}px)`;

          // Width follows nearest tab
          const container = containerRef.current;
          if (container) {
            const relX = cx - container.getBoundingClientRect().left;
            let best = 0, bestDist = Infinity;
            tabs.forEach((t, i) => {
              const d = Math.abs(relX - t.center);
              if (d < bestDist) { bestDist = d; best = i; }
            });
            const newWidth = tabs[best]?.width || 0;
            if (Math.abs(newWidth - lastHoverWidth.current) > 1) {
              el.style.width = newWidth + 'px';
              lastHoverWidth.current = newWidth;
            }
          }
        });
      }
    }

    function onUp(e) {
      if (dragStartX.current === null) return;
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(holdTimerRef.current);

      const el = pillRef.current;
      const wasDragging = hasMoved.current;

      if (wasDragging) {
        justDragged.current = true;
        setTimeout(() => { justDragged.current = false; }, 300);

        const cx = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
        const idx = findTab(cx);
        const target = tabsRef.current[idx] || { left: 0, width: 0 };

        // Snap back via direct DOM — transition fires from current position
        if (el) {
          const tabs = tabsRef.current;
          const firstLeft = tabs[0]?.left ?? 0;
          const lastLeft = tabs[tabs.length - 1]?.left ?? 0;
          const currentLeft = parseFloat(el.style.left) || target.left;
          const isOverscroll = currentLeft < firstLeft || currentLeft > lastLeft;
          const snapTransition = isOverscroll
            ? `${BOUNCY_POS}, ${BOUNCY_WIDTH}, transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)`
            : `${SMOOTH_POS}, ${SMOOTH_WIDTH}, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)`;

          el.style.transition = snapTransition;
          el.style.left = clampPillLeft(target.left) + 'px';
          el.style.width = target.width + 'px';
          el.style.transform = '';
        }

        // Sync React state so future renders are consistent
        setPosTransition(BOUNCY_POS);
        setWidthTransition(SMOOTH_WIDTH);
        setPillLeft(clampPillLeft(target.left));
        setPillWidth(target.width);
        lastHoverWidth.current = target.width;
        setPillScale(1);
        setPillScaleY(1);

        if (idx !== activeIndex) onNavigate(idx);
      } else {
        // Tap — no drag happened, just a press-and-release. Bounce back from hold grow.
        if (el) {
          el.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
          el.style.transform = '';
        }
      }

      dragStartX.current = null;
      hasMoved.current = false;
      isDraggingRef.current = false;
      setIsDragging(false);
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(holdTimerRef.current);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [activeIndex, onNavigate]); // eslint-disable-line react-hooks/exhaustive-deps

  // Combined transition string
  const combinedTransition = [
    posTransition,
    widthTransition,
    `transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)`,
  ].join(', ');

  // --- Render ---
  return (
    <div
      ref={containerRef}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        flex: 1,
        justifyContent: 'center',
        position: 'relative',
        height: '100%',
      }}
      className="nav-links-desktop"
    >
      {/* Tab text links */}
      {links.map((link, i) => (
        <Link
          key={link.path}
          to={link.path}
          data-nav-tab
          onClick={(e) => {
            e.preventDefault();
            if (!justDragged.current && !hasMoved.current) onNavigate(i);
          }}
          tabIndex={-1}
          onMouseDown={(e) => e.preventDefault()}
          onFocus={(e) => e.target.blur()}
          style={{
            padding: '7px 14px',
            fontSize: '0.875rem',
            fontWeight: i === activeIndex ? 600 : 500,
            color: i === activeIndex ? '#0f172a' : '#64748b',
            textDecoration: 'none',
            borderRadius: 10,
            whiteSpace: 'nowrap',
            fontFamily: 'var(--font-display)',
            position: 'relative',
            zIndex: 1,
            outline: 'none',
            background: 'transparent',
            transition: 'color 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
          onMouseEnter={(e) => {
            if (i !== activeIndex) e.currentTarget.style.color = '#0f172a';
          }}
          onMouseLeave={(e) => {
            if (i !== activeIndex) e.currentTarget.style.color = '#64748b';
          }}
        >
          {link.label}
        </Link>
      ))}

      {/* Glass pill — CSS transition driven, ref-based during drag */}
      {ready && (
        <div
          ref={pillRef}
          className="liquid-glass-pill"
          onMouseDown={(e) => {
            dragStartX.current = e.clientX;
            dragStartY.current = e.clientY;
            dragStartLeft.current = pillLeft;
            hasMoved.current = false;
            // Hold → grow after a short delay
            clearTimeout(holdTimerRef.current);
            holdTimerRef.current = setTimeout(() => {
              const el = pillRef.current;
              if (el && !hasMoved.current) {
                el.style.transition = 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
                el.style.transform = 'scale(1.08) scaleY(0.94)';
              }
            }, 150);
            e.preventDefault();
          }}
          onTouchStart={(e) => {
            dragStartX.current = e.touches[0].clientX;
            dragStartY.current = e.touches[0].clientY;
            dragStartLeft.current = pillLeft;
            hasMoved.current = false;
            // Hold → grow after a short delay
            clearTimeout(holdTimerRef.current);
            holdTimerRef.current = setTimeout(() => {
              const el = pillRef.current;
              if (el && !hasMoved.current) {
                el.style.transition = 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
                el.style.transform = 'scale(1.08) scaleY(0.94)';
              }
            }, 150);
          }}
          style={{
            position: 'absolute',
            top: 8,
            bottom: 8,
            left: pillLeft,
            width: pillWidth,
            borderRadius: 14,
            cursor: isDragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            userSelect: 'none',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.1) 40%, rgba(0,0,0,0.04) 100%)',
            borderTop: '1.5px solid rgba(255,255,255,0.95)',
            borderRight: '1px solid rgba(255,255,255,0.2)',
            borderBottom: '1px solid rgba(0,0,0,0.08)',
            borderLeft: '1px solid rgba(255,255,255,0.12)',
            boxShadow: isDragging
              ? '0 4px 20px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,1), inset 0 -1px 0 rgba(255,255,255,0.4), inset 0 0 8px rgba(255,255,255,0.3), 0 0 0 1px rgba(255,255,255,0.1)'
              : '0 2px 8px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(255,255,255,0.3), inset 0 0 6px rgba(255,255,255,0.2)',
            backdropFilter: 'blur(18px) saturate(1.8) brightness(1.08)',
            WebkitBackdropFilter: 'blur(18px) saturate(1.8) brightness(1.08)',
            zIndex: 2,
            opacity: isSettings ? 0 : 1,
            pointerEvents: isSettings ? 'none' : 'auto',
            transform: `scale(${isSettings ? 0.85 : pillScale}) scaleY(${isSettings ? 0.85 : pillScaleY})`,
            transition: isSettings
              ? `opacity 0.25s ease, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)`
              : combinedTransition,
          }}
        >
          {/* Orange underline — centered inside pill */}
          <div style={{
            position: 'absolute',
            bottom: -4,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 20,
            height: 2.5,
            borderRadius: 2,
            background: 'linear-gradient(90deg, #F97316, #FB923C)',
            boxShadow: '0 0 10px rgba(249, 115, 22, 0.35), 0 0 4px rgba(249, 115, 22, 0.2)',
            pointerEvents: 'none',
            zIndex: 3,
          }} />
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);

  // Build dynamic nav links — include temporary active pickup/delivery tab
  // Uses a dedicated localStorage key so the tab persists independently
  const [activeTab, setActiveTab] = useState(() => getUserData('active_tab', null));

  // Listen for storage changes (from other tabs or same tab)
  useEffect(() => {
    const handler = () => {
      setActiveTab(getUserData('active_tab', null));
    };
    window.addEventListener('storage', handler);
    // Also listen for same-tab events
    window.addEventListener('servo-tab-change', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('servo-tab-change', handler);
    };
  }, []);

  const navLinksForRender = activeTab
    ? [...navLinks, activeTab]
    : navLinks;

  const activeIndex = navLinksForRender.findIndex((l) => l.path === location.pathname);

  // Fixed gray glass tint — never changes
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    el.style.setProperty('--lg-tint-r', '0');
    el.style.setProperty('--lg-tint-g', '0');
    el.style.setProperty('--lg-tint-b', '0');
    el.style.setProperty('--lg-tint-a', '0.12');
    el.style.setProperty('--lg-border-a', '0.18');
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  function handleNavNavigate(index) {
    setMobileMenuOpen(false);
    navigate(navLinksForRender[index].path);
  }

  function handleNavClick(path) {
    setMobileMenuOpen(false);
    navigate(path);
  }

  return (
    <>
      <motion.nav
        ref={navRef}
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 140, damping: 22, delay: 0.05 }}
        className="liquid-glass liquid-glass--navbar"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          zIndex: 1000,
          borderRadius: 0,
          borderLeft: 'none',
          borderRight: 'none',
          borderTop: 'none',
          borderBottom: 'none',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 64,
          }}
        >
          {/* Logo */}
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              textDecoration: 'none',
              flexShrink: 0,
              gap: 8,
            }}
          >
            <motion.img
              src="/logo.png"
              alt=""
              whileHover={{ scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
              style={{
                height: 34,
                width: 'auto',
                objectFit: 'contain',
              }}
            />
            <motion.span
              whileHover={{ scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
              style={{
                fontSize: '1.4rem',
                fontWeight: 700,
                color: '#0f172a',
                letterSpacing: '-0.03em',
                fontFamily: 'var(--font-display)',
              }}
            >
              SERVO
            </motion.span>
          </Link>

          {/* Desktop Nav — DraggablePill wraps tabs */}
          <DraggablePill activeIndex={activeIndex} onNavigate={handleNavNavigate} links={navLinksForRender} />

          {/* CTA + Hamburger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            {/* Live indicator */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 20,
                background: 'rgba(34, 197, 94, 0.08)',
                border: '1px solid rgba(34, 197, 94, 0.15)',
              }}
              className="live-indicator-desktop"
            >
              <div style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: '#22c55e',
                animation: 'live-dot-pulse 2s ease-in-out infinite',
              }} />
              <span
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  color: '#22c55e',
                  letterSpacing: '0.1em',
                  fontFamily: 'var(--font-display)',
                }}
              >
                LIVE
              </span>
            </div>

            {/* Settings - Desktop */}
            <Link
              to="/settings"
              className="nav-settings-desktop"
              style={{
                padding: 8,
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: location.pathname === '/settings' ? '#F97316' : '#94a3b8',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
              }}
              title="Settings"
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(0,0,0,0.04)';
                e.currentTarget.style.color = '#F97316';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = location.pathname === '/settings' ? '#F97316' : '#94a3b8';
              }}
            >
              <Settings size={18} />
            </Link>

            {/* CTA Button - Desktop */}
            <Link
              to="/scanner"
              onClick={() => handleNavClick('/scanner')}
              className="nav-cta-desktop"
              style={{
                padding: '9px 22px',
                fontSize: '0.8rem',
                fontWeight: 600,
                borderRadius: 12,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                whiteSpace: 'nowrap',
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
                color: '#ffffff',
                fontFamily: 'var(--font-display)',
                boxShadow: '0 2px 12px rgba(249, 115, 22, 0.2)',
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 6px 24px rgba(249, 115, 22, 0.3)';
                e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 2px 12px rgba(249, 115, 22, 0.2)';
                e.currentTarget.style.transform = '';
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96) scaleX(1.04)';
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
              }}
            >
              Post Food
              <ChevronRight size={14} />
            </Link>

            {/* Hamburger - Mobile */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{
                display: 'none',
                background: 'rgba(0,0,0,0.04)',
                border: 'none',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -1px 0 rgba(0,0,0,0.04)',
                color: '#0f172a',
                cursor: 'pointer',
                padding: 8,
                borderRadius: 10,
              }}
              className="hamburger-btn"
              aria-label="Toggle menu"
            >
              <AnimatePresence mode="wait">
                {mobileMenuOpen ? (
                  <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <X size={24} />
                  </motion.div>
                ) : (
                  <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <Menu size={24} />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        <style>{`
          @media (max-width: 900px) {
            .nav-links-desktop { display: none !important; }
            .nav-cta-desktop { display: none !important; }
            .nav-settings-desktop { display: none !important; }
            .live-indicator-desktop { display: none !important; }
            .hamburger-btn { display: flex !important; }
          }
        `}</style>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -10, scaleY: 0.95 }}
            transition={liquidMotion.sheet}
            className="liquid-glass liquid-glass--animated"
            style={{
              position: 'fixed',
              top: 64,
              left: 0,
              width: '100%',
              zIndex: 999,
              borderBottom: '1px solid rgba(255,255,255,0.6)',
              padding: '16px 24px 24px',
              borderRadius: 0,
              borderLeft: 'none',
              borderRight: 'none',
              borderTop: 'none',
              transformOrigin: 'top center',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {navLinksForRender.map((link, i) => (
                <motion.div
                  key={link.path}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 200,
                    damping: 20,
                    delay: i * 0.04,
                  }}
                >
                  <Link
                    to={link.path}
                    onClick={() => handleNavClick(link.path)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      fontSize: '1rem',
                      fontWeight: location.pathname === link.path ? 600 : 500,
                      color: location.pathname === link.path ? '#0f172a' : '#334155',
                      textDecoration: 'none',
                      borderRadius: 12,
                      transition: 'all 0.2s ease',
                      background: location.pathname === link.path
                        ? 'rgba(0,0,0,0.04)'
                        : 'transparent',
                      backdropFilter: location.pathname === link.path ? 'blur(14px) saturate(1.4) brightness(1.04)' : 'none',
                      WebkitBackdropFilter: location.pathname === link.path ? 'blur(14px) saturate(1.4) brightness(1.04)' : 'none',
                      border: 'none',
                      boxShadow: location.pathname === link.path
                        ? 'inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.06), inset 1px 0 0 rgba(255,255,255,0.5), inset -1px 0 0 rgba(255,255,255,0.25), 0 1px 3px rgba(0,0,0,0.05)'
                        : 'none',
                      fontFamily: 'var(--font-display)',
                    }}
                    onMouseEnter={(e) => {
                      if (location.pathname !== link.path) {
                        e.currentTarget.style.background = 'rgba(0,0,0,0.04)';
                        e.currentTarget.style.backdropFilter = 'blur(12px) saturate(1.3) brightness(1.03)';
                        e.currentTarget.style.WebkitBackdropFilter = 'blur(12px) saturate(1.3) brightness(1.03)';
                        e.currentTarget.style.boxShadow = 'inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -1px 0 rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.04)';
                      }
                      e.currentTarget.style.color = '#0f172a';
                      e.currentTarget.style.transform = 'translateX(4px)';
                    }}
                    onMouseLeave={(e) => {
                      if (location.pathname !== link.path) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.backdropFilter = 'none';
                        e.currentTarget.style.WebkitBackdropFilter = 'none';
                        e.currentTarget.style.boxShadow = 'none';
                      }
                      e.currentTarget.style.color = location.pathname === link.path ? '#0f172a' : '#334155';
                      e.currentTarget.style.transform = '';
                    }}
                  >
                    {link.label}
                    <ChevronRight size={16} style={{ opacity: 0.3 }} />
                  </Link>
                </motion.div>
              ))}
            </div>

            <div
              style={{
                marginTop: 16,
                paddingTop: 16,
                borderTop: '1px solid rgba(226, 232, 240, 0.6)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <Link
                to="/settings"
                onClick={() => handleNavClick('/settings')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '12px 16px',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  color: location.pathname === '/settings' ? '#F97316' : '#64748b',
                  textDecoration: 'none',
                  borderRadius: 12,
                  backdropFilter: 'blur(14px) saturate(1.4)',
                  WebkitBackdropFilter: 'blur(14px) saturate(1.4)',
                  background: 'rgba(0,0,0,0.04)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.06), inset 1px 0 0 rgba(255,255,255,0.5), inset -1px 0 0 rgba(255,255,255,0.25), 0 1px 3px rgba(0,0,0,0.05)',
                  border: 'none',
                  fontFamily: 'var(--font-display)',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(0,0,0,0.07)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(0,0,0,0.04)';
                }}
              >
                <Settings size={16} /> Settings
              </Link>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e' }} />
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: '#64748b',
                    letterSpacing: '0.05em',
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  Real-time rescues happening now
                </span>
              </div>

              <Link
                to="/scanner"
                onClick={() => handleNavClick('/scanner')}
                style={{
                  padding: '14px 24px',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  borderRadius: 12,
                  textDecoration: 'none',
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  background: 'linear-gradient(135deg, #F97316, #EA580C)',
                  color: '#ffffff',
                  fontFamily: 'var(--font-display)',
                  boxShadow: '0 4px 16px rgba(249, 115, 22, 0.25)',
                  transition: 'all 0.2s ease',
                }}
                onMouseDown={(e) => {
                  e.currentTarget.style.transform = 'scale(0.96) scaleX(1.04)';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = '';
                }}
              >
                Post Food Now
                <ChevronRight size={18} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
