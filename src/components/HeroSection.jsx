import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Utensils, Heart, Truck } from 'lucide-react';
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
   Hero Section — fills viewport exactly
   ═══════════════════════════════════════════ */
export default function HeroSection() {
  const navigate = useNavigate();
  const sectionRef = useRef(null);

  return (
    <>
      <section
        ref={sectionRef}
        id="home"
        className="hero-section"
        style={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'clip',
          marginTop: 64,
          paddingTop: 20,
          paddingBottom: 0,
        }}
      >
        <div
          className="container"
          style={{
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div className="hero-grid">
            {/* Left: Text + Buttons */}
            <div className="hero-text-col">
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                className="hero-title-main"
              >
                Rescue Food,
              </motion.h1>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
                className="hero-title-sub"
              >
                Feed Communities
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="hero-desc"
              >
                AI-powered food rescue connecting surplus with communities that need it most.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.65 }}
                className="hero-buttons"
              >
                <RoleButton
                  icon={Heart}
                  label="Share Food"
                  color="#F97316"
                  onClick={() => {
                    if (isProfileComplete()) navigate('/scanner');
                    else openOnboarding('/scanner');
                  }}
                />
                <RoleButton
                  icon={Utensils}
                  label="Get Food"
                  color="#ef4444"
                  onClick={() => {
                    if (isProfileComplete()) navigate('/map');
                    else openOnboarding('/map');
                  }}
                />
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

            {/* Hero Image */}
            <div className="hero-radar-wrapper">
              <GlassCard
                highlight={true}
                hoverable={true}
                data-cursor="card"
                className="hero-image-card"
                style={{
                  width: '100%',
                  height: 420,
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
            </div>
          </div>
        </div>

        <style>{`
          .hero-grid {
            display: grid;
            grid-template-columns: 1.1fr 1fr;
            gap: 24px;
            width: 100%;
            align-items: start;
          }
          .hero-text-col {
            display: flex;
            flex-direction: column;
            gap: 0;
          }
          .hero-text-col {
            display: flex;
            flex-direction: column;
            gap: 0;
          }
          .hero-title-main {
            font-size: clamp(4rem, 8vw, 7rem);
            font-weight: 700;
            line-height: 1.05;
            color: #0f172a;
            margin: 0;
            letter-spacing: -0.02em;
            font-family: var(--font-display);
          }
          .hero-title-sub {
            font-size: clamp(2.8rem, 5.5vw, 4.2rem);
            font-weight: 700;
            line-height: 1.1;
            letter-spacing: -0.02em;
            font-family: var(--font-display);
            margin: 0;
            margin-bottom: 8px;
            background: linear-gradient(135deg, #F97316 0%, #FB923C 40%, #f59e0b 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          .hero-desc {
            font-size: clamp(1rem, 1.6vw, 1.3rem);
            color: #64748b;
            line-height: 1.5;
            margin: 0 0 12px 0;
            max-width: 500px;
            font-family: var(--font-display);
            font-weight: 400;
          }
          .hero-buttons {
            display: flex;
            gap: 14px;
            flex-wrap: wrap;
            margin-top: 8px;
          }
          .hero-radar-wrapper {
            display: flex;
            justify-content: center;
          }
          .hero-image-card {
            height: 400px !important;
          }

          /* Big screens — scale everything up */
          @media (min-width: 1400px) {
            .hero-title-main {
              font-size: 5.5rem;
            }
            .hero-title-sub {
              font-size: 3.4rem;
            }
            .hero-desc {
              font-size: 1.2rem;
            }
            .hero-image-card {
              height: 420px !important;
            }
          }
          @media (min-width: 1800px) {
            .hero-title-main {
              font-size: 6.5rem;
            }
            .hero-title-sub {
              font-size: 4rem;
            }
            .hero-image-card {
              height: 480px !important;
            }
          }

          /* Mobile */
          @media (max-width: 900px) {
            .hero-section {
              height: auto !important;
              min-height: 100vh;
              margin-top: 64px;
            }
            .hero-grid {
              grid-template-columns: 1fr !important;
              text-align: center;
              gap: 16px;
            }
            .hero-radar-wrapper { justify-content: center !important; }
            .hero-text-col { align-items: center; }
            .hero-buttons { justify-content: center !important; }
            .hero-title-main {
              font-size: clamp(2.2rem, 8vw, 3rem) !important;
            }
            .hero-title-sub {
              font-size: clamp(1.6rem, 6vw, 2.2rem) !important;
            }
            .hero-image-card {
              height: 50vw !important;
              max-height: 350px !important;
            }
          }
        `}</style>
      </section>
    </>
  );
}
