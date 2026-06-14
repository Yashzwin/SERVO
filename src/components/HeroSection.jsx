import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import AnimatedCounter from './AnimatedCounter';

/* ───────── Radar Blip Data ───────── */
const radarBlips = [
  { emoji: '🍛', label: 'Curry Palace — 12 kg', top: '25%', left: '62%', color: 'var(--accent)' },
  { emoji: '🥗', label: 'GreenLeaf Café — 8 kg', top: '42%', left: '28%', color: 'var(--primary-light)' },
  { emoji: '🍞', label: 'BakeHouse Co. — 15 kg', top: '58%', left: '68%', color: 'var(--primary-light)' },
  { emoji: '🥦', label: 'FarmFresh Hub — 6 kg', top: '72%', left: '35%', color: 'var(--accent)' },
  { emoji: '🍎', label: 'Orchard Market — 4 kg', top: '30%', left: '78%', color: 'var(--primary-light)' },
  { emoji: '🥜', label: 'NutCo Supplies — 9 kg', top: '68%', left: '55%', color: 'var(--accent)' },
];

/* ───────── Floating Food Emojis ───────── */
const floatingEmojis = ['🥗', '🍛', '🥦', '🍞', '🥜', '🍎', '🍽️', '🥬'];

/* ───────── Stats ───────── */
const stats = [
  { emoji: '🥩', value: 847392, suffix: '', desc: 'kg rescued' },
  { emoji: '🍽️', value: 2300000, suffix: '', desc: 'meals provided' },
  { emoji: '🌱', value: 423, suffix: '', desc: 'tonnes CO₂ prevented' },
  { emoji: '👥', value: 12847, suffix: '', desc: 'volunteers' },
];

function smoothScrollTo(id) {
  const el = document.querySelector(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ───────── Animated Headline ───────── */
function AnimatedHeadline() {
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setVisibleLines(1), 300),
      setTimeout(() => setVisibleLines(2), 1300),
      setTimeout(() => setVisibleLines(3), 2300),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const lines = [
    { text: 'Food is Wasted.', gradient: false },
    { text: 'People Are Hungry.', gradient: false },
    { text: 'AI Can Fix This.', gradient: true },
  ];

  return (
    <div style={{ marginBottom: 20 }}>
      {lines.map((line, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={visibleLines > i ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 900,
            lineHeight: 1.15,
            color: line.gradient ? undefined : 'var(--text-primary)',
            background: line.gradient
              ? 'linear-gradient(135deg, #22c55e, #4ade80, #f97316)'
              : undefined,
            WebkitBackgroundClip: line.gradient ? 'text' : undefined,
            WebkitTextFillColor: line.gradient ? 'transparent' : undefined,
            backgroundClip: line.gradient ? 'text' : undefined,
          }}
        >
          {line.text}
        </motion.div>
      ))}
    </div>
  );
}

/* ───────── Radar Visualization ───────── */
function RadarVisualization() {
  const [hoveredBlip, setHoveredBlip] = useState(null);

  return (
    <div
      style={{
        width: 300,
        height: 300,
        borderRadius: '50%',
        background: 'rgba(10, 15, 13, 0.8)',
        border: '1px solid var(--border)',
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
        boxShadow: '0 0 40px rgba(34, 197, 94, 0.1), inset 0 0 40px rgba(34, 197, 94, 0.05)',
      }}
    >
      {/* Concentric Rings */}
      {[60, 110, 150].map((size, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: size,
            height: size,
            marginTop: -size / 2,
            marginLeft: -size / 2,
            borderRadius: '50%',
            border: '2px solid var(--primary-light)',
            animation: 'radar-pulse 2s ease-out infinite',
            animationDelay: `${i * 0.5}s`,
            opacity: 0.4,
          }}
        />
      ))}

      {/* Center Dot */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 8,
          height: 8,
          marginTop: -4,
          marginLeft: -4,
          borderRadius: '50%',
          background: 'var(--primary-light)',
          boxShadow: '0 0 12px rgba(34, 197, 94, 0.6)',
          zIndex: 5,
        }}
      />

      {/* Sweep Arm */}
      <div
        style={{
          position: 'absolute',
          bottom: '50%',
          left: '50%',
          width: 2,
          height: '50%',
          marginLeft: -1,
          background: 'linear-gradient(to top, transparent 0%, var(--primary-light) 100%)',
          transformOrigin: 'bottom center',
          animation: 'radar-spin 3s linear infinite',
          zIndex: 4,
        }}
      />

      {/* Blips */}
      {radarBlips.map((blip, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: blip.top,
            left: blip.left,
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: blip.color,
            boxShadow: `0 0 8px ${blip.color}, 0 0 16px ${blip.color}`,
            animation: 'glow-green-pulse 2s ease-in-out infinite',
            animationDelay: `${i * 0.3}s`,
            cursor: 'pointer',
            zIndex: 6,
            transition: 'transform 0.2s ease',
            transform: hoveredBlip === i ? 'scale(1.8)' : 'scale(1)',
          }}
          onMouseEnter={() => setHoveredBlip(i)}
          onMouseLeave={() => setHoveredBlip(null)}
        >
          {/* Tooltip */}
          {hoveredBlip === i && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                position: 'absolute',
                bottom: 20,
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '6px 12px',
                whiteSpace: 'nowrap',
                fontSize: '0.7rem',
                color: 'var(--text-primary)',
                pointerEvents: 'none',
                zIndex: 10,
                boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
              }}
            >
              {blip.emoji} {blip.label}
            </motion.div>
          )}
        </div>
      ))}

      {/* Crosshairs */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: 0,
          right: 0,
          height: 1,
          background: 'rgba(34, 197, 94, 0.1)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 0,
          bottom: 0,
          width: 1,
          background: 'rgba(34, 197, 94, 0.1)',
        }}
      />
    </div>
  );
}

/* ───────── Hero Section ───────── */
export default function HeroSection() {
  const [showSubtext, setShowSubtext] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowSubtext(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  /* Pre-computed random positions for floating emojis */
  const particles = useMemo(() => {
    return floatingEmojis.map((emoji, i) => ({
      emoji,
      left: `${8 + Math.random() * 84}%`,
      animDuration: 3 + Math.random() * 3,
      animDelay: Math.random() * 5,
      size: 18 + Math.random() * 14,
    }));
  }, []);

  return (
    <section
      id="home"
      className="hero-bg"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        paddingTop: 64,
      }}
    >
      {/* Floating Food Emojis */}
      {particles.map((p, i) => (
        <span
          key={i}
          className="food-particle"
          style={{
            left: p.left,
            bottom: '-20px',
            fontSize: p.size,
            animationDuration: `${p.animDuration}s`,
            animationDelay: `${p.animDelay}s`,
            zIndex: 0,
          }}
        >
          {p.emoji}
        </span>
      ))}

      {/* Animated Pill Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
        style={{
          display: 'flex',
          justifyContent: 'center',
          paddingTop: 60,
          paddingBottom: 24,
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 20px',
            borderRadius: 999,
            border: '1px solid var(--border)',
            background: 'rgba(17, 24, 20, 0.7)',
            backdropFilter: 'blur(8px)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            fontWeight: 500,
          }}
        >
          <span style={{ animation: 'pulse-badge 2s ease-in-out infinite' }}>🌍</span>
          <span>47 Cities · 12,847 Rescuers · 1 Mission</span>
        </div>
      </motion.div>

      {/* Main Content */}
      <div
        className="container"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          zIndex: 2,
          paddingTop: 'clamp(20px, 4vh, 60px)',
          paddingBottom: 40,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: 40,
            width: '100%',
            alignItems: 'center',
          }}
          className="hero-grid"
        >
          {/* Left: Text Content */}
          <div style={{ maxWidth: 700 }}>
            {/* Headlines */}
            <AnimatedHeadline />

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={showSubtext ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{
                fontSize: 'clamp(1rem, 2vw, 1.2rem)',
                color: 'var(--text-secondary)',
                lineHeight: 1.7,
                marginBottom: 36,
                maxWidth: 560,
              }}
            >
              SERVO uses real-time AI to connect surplus food with the people who need it — before it hits the landfill.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={showSubtext ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 48 }}
            >
              <button
                onClick={() => smoothScrollTo('#scanner')}
                className="btn-orange"
                style={{
                  padding: '14px 32px',
                  fontSize: '1rem',
                  fontWeight: 700,
                  borderRadius: 50,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                🚨 Post Surplus Food
              </button>
              <button
                onClick={() => smoothScrollTo('#radar')}
                style={{
                  padding: '14px 32px',
                  fontSize: '1rem',
                  fontWeight: 700,
                  borderRadius: 50,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'transparent',
                  border: '2px solid var(--primary)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(34, 197, 94, 0.1)';
                  e.currentTarget.style.boxShadow = 'var(--glow)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                📍 Find Food Near Me
              </button>
            </motion.div>
          </div>

          {/* Right: Radar Visualization (visible on both layouts) */}
          <div className="hero-radar-wrapper" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
            >
              <RadarVisualization />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div
        style={{
          background: 'rgba(17, 24, 20, 0.8)',
          borderTop: '1px solid var(--border)',
          padding: '28px 0',
          position: 'relative',
          zIndex: 2,
          backdropFilter: 'blur(10px)',
        }}
      >
        <div
          className="container hero-stats-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 20,
          }}
        >
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 3.2 + i * 0.15 }}
              style={{
                textAlign: 'center',
                padding: '8px 4px',
              }}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{stat.emoji}</div>
              <div style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)', fontWeight: 800 }}>
                <AnimatedCounter
                  value={stat.value}
                  duration={2.5}
                  suffix={stat.suffix}
                  prefix=""
                  className="counter-value"
                />
              </div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                  marginTop: 4,
                  fontWeight: 500,
                }}
              >
                {stat.desc}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Responsive Grid Styles */}
      <style>{`
        @media (min-width: 901px) {
          .hero-grid {
            grid-template-columns: 1.5fr 1fr !important;
          }
        }
        @media (max-width: 900px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
            text-align: center;
          }
          .hero-radar-wrapper {
            justify-content: center !important;
          }
          .hero-grid > div:first-child {
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .hero-grid > div:first-child > div:last-child {
            justify-content: center;
          }
        }
        @media (max-width: 600px) {
          .hero-stats-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (max-width: 480px) {
          .hero-grid > div:last-child > div {
            transform: scale(0.8);
          }
          .hero-stats-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 12px !important;
          }
        }
      `}</style>
    </section>
  );
}
