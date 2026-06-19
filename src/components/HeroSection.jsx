import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Utensils, Heart, Truck, Hand } from 'lucide-react';
import TextReveal from './TextReveal';
import ScrollVideoSection from './ScrollVideoSection';
import useParticleBurst from '../hooks/useParticleBurst';
import liquidMotion from '../utils/liquidMotion';
import GlassCard from './GlassCard';
import { isProfileComplete } from '../utils/userProfile';
import { openOnboarding } from '../utils/onboarding';

/* ═══════════════════════════════════════════
   Role Button Component
   ═══════════════════════════════════════════ */
function RoleButton({ icon: Icon, label, color, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.04, y: -2 }}
      whileTap={{ scale: 0.95 }}
      transition={liquidMotion.button}
      style={{
        padding: '10px 20px',
        borderRadius: 10,
        border: `1.5px solid ${color}30`,
        background: `linear-gradient(135deg, ${color}08, ${color}14)`,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        fontFamily: 'var(--font-display)',
        transition: 'border-color 0.2s, background 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = color;
        e.currentTarget.style.background = `linear-gradient(135deg, ${color}14, ${color}22)`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = `${color}30`;
        e.currentTarget.style.background = `linear-gradient(135deg, ${color}08, ${color}14)`;
      }}
    >
      <Icon size={16} color={color} strokeWidth={2.2} />
      <span style={{
        fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)',
      }}>
        {label}
      </span>
    </motion.button>
  );
}

/* ═══════════════════════════════════════════
   Hero Section — Parallax + Glass + Elastic
   ═══════════════════════════════════════════ */
export default function HeroSection() {
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { burst } = useParticleBurst();

  // Parallax: scroll-driven transforms for depth layers
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const parallaxMult = prefersReducedMotion ? 0 : 1;
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 120 * parallaxMult]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 60 * parallaxMult]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.35], [1, 0]);
  const contentScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.97]);

  return (
    <>
      <section
        ref={sectionRef}
        id="home"
        style={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'clip',
          paddingTop: 64,
          paddingBottom: 40,
        }}
      >
        {/* Layer 1: Main text content */}
        <motion.div
          className="container"
          style={{
            y: textY,
            opacity: contentOpacity,
            scale: contentScale,
            flex: 1, display: 'flex', alignItems: 'center',
            position: 'relative', zIndex: 2,
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: 32,
              width: '100%',
              alignItems: 'center',
            }}
            className="hero-grid"
          >
            {/* Left: Text */}
            <div style={{ maxWidth: 580 }}>
              <TextReveal
                text="Rescue Food,"
                as="h1"
                delay={0.3}
                stagger={0.06}
                style={{
                  fontSize: 'clamp(2.4rem, 5vw, 3.5rem)',
                  fontWeight: 700,
                  lineHeight: 1.1,
                  color: '#0f172a',
                  marginBottom: 2,
                  letterSpacing: '-0.02em',
                  fontFamily: 'var(--font-display)',
                }}
              />

              <motion.div
                initial={{ opacity: 0, y: 20, rotateX: -40 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.6, delay: 0.65, ease: [0.25, 0.1, 0.25, 1] }}
                style={{ overflow: 'hidden', perspective: 600, marginBottom: 20 }}
              >
                <h1 style={{
                  fontSize: 'clamp(2.4rem, 5vw, 3.5rem)',
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: '-0.02em',
                  fontFamily: 'var(--font-display)',
                  margin: 0,
                  background: 'linear-gradient(135deg, #F97316 0%, #FB923C 40%, #f59e0b 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>
                  Feed Communities
                </h1>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.85, ease: [0.25, 0.1, 0.25, 1] }}
                style={{
                  fontSize: 'clamp(0.9rem, 1.3vw, 1.05rem)',
                  color: '#64748b',
                  lineHeight: 1.6,
                  marginBottom: 24,
                  maxWidth: 480,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 400,
                }}
              >
                AI-powered food rescue connecting surplus with communities that need it most.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1.0 }}
                style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
                className="hero-role-grid"
              >
                {/* Share Food */}
                <RoleButton
                  icon={Heart}
                  label="Share Food"
                  color="#F97316"
                  onClick={() => {
                    if (isProfileComplete()) navigate('/scanner');
                    else openOnboarding('/scanner');
                  }}
                />
                {/* Get Food */}
                <RoleButton
                  icon={Utensils}
                  label="Get Food"
                  color="#ef4444"
                  onClick={() => {
                    if (isProfileComplete()) navigate('/map');
                    else openOnboarding('/map');
                  }}
                />
                {/* Deliver */}
                <RoleButton
                  icon={Truck}
                  label="Deliver"
                  color="#22c55e"
                  onClick={() => {
                    if (isProfileComplete()) navigate('/volunteer');
                    else openOnboarding('/volunteer');
                  }}
                />
              </motion.div>
            </div>

            {/* Hero Image — Liquid Glass Card */}
            <motion.div className="hero-radar-wrapper" style={{ y: imageY, display: 'flex', justifyContent: 'center' }}>
              <GlassCard
                highlight={true}
                hoverable={true}
                data-cursor="card"
                style={{
                  width: '100%',
                  maxWidth: 520,
                  height: 400,
                  borderRadius: 24,
                  overflow: 'hidden',
                  padding: 0,
                  boxShadow: '0 32px 80px rgba(0, 0, 0, 0.12), 0 40px 100px rgba(249,115,22,0.15)',
                  position: 'relative',
                }}
              >
                <img
                  src="/hero-food.png"
                  alt="Food rescue — reducing waste, feeding communities"
                  loading="eager"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.2) 100%)',
                  pointerEvents: 'none',
                  borderRadius: 'inherit',
                }} />
              </GlassCard>
            </motion.div>
          </div>
        </motion.div>

        <style>{`
          @media (min-width: 901px) {
            .hero-grid { grid-template-columns: 1.1fr 1fr !important; }
          }
          @media (max-width: 900px) {
            .hero-grid { grid-template-columns: 1fr !important; text-align: center; }
            .hero-radar-wrapper { justify-content: center !important; }
            .hero-grid > div:first-child { display: flex; flex-direction: column; align-items: center; }
            .hero-role-grid { justify-content: center !important; }
          }
        `}</style>
      </section>
    </>
  );
}
