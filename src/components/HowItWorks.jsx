import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { ScanLine, BrainCircuit, Target, Rocket } from 'lucide-react';
import ClipPathReveal from './ClipPathReveal';
import GradientBorderCard from './GradientBorderCard';

const steps = [
  {
    icon: ScanLine,
    number: '01',
    title: 'Detect',
    description: 'Describe surplus food and SERVO instantly identifies type, freshness, and urgency.',
    image: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=480&h=320&fit=crop',
  },
  {
    icon: BrainCircuit,
    number: '02',
    title: 'Analyze',
    description: 'AI assesses freshness, urgency, and estimated meals — in seconds.',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=480&h=320&fit=crop',
  },
  {
    icon: Target,
    number: '03',
    title: 'Match',
    description: 'Find the closest shelter, pantry, or kitchen that needs exactly this.',
    image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=480&h=320&fit=crop',
  },
  {
    icon: Rocket,
    number: '04',
    title: 'Rescue',
    description: 'Volunteer picks up, delivers. Food goes from waste to plate.',
    image: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=480&h=320&fit=crop',
  },
];

/* ── Enhanced card variants with scale, rotation, and stagger ── */
const cardVariants = {
  hidden: (i) => ({
    opacity: 0,
    y: 60,
    scale: 0.8,
    rotate: i % 2 === 0 ? -5 : 5,
  }),
  visible: (i) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 60,
      damping: 10,
      mass: 1.1,
      delay: i * 0.12,
    },
  }),
};

/* ── StepCard with multi-layer depth parallax + liquid glass ── */
function StepCard({ step, index }) {
  const Icon = step.icon;
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  const badgeRef = useRef(null);
  const iconRef = useRef(null);

  function applyTilt(x, y) {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = `perspective(600px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px) scale(1.01)`;
    card.style.boxShadow = `${-x * 20}px ${y * 20}px 40px rgba(249, 115, 22, 0.08), 0 8px 24px rgba(0,0,0,0.06)`;
    if (imgRef.current) imgRef.current.style.transform = `scale(1.08) translate(${x * -8}px, ${y * -8}px)`;
    if (badgeRef.current) badgeRef.current.style.transform = `translate(${x * -14}px, ${y * -14}px)`;
    if (iconRef.current) iconRef.current.style.transform = `translate(${x * -20}px, ${y * -20}px) scale(1.15)`;
  }

  function resetTilt() {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'perspective(600px) rotateY(0) rotateX(0) translateY(0) scale(1)';
    cardRef.current.style.boxShadow = '';
    if (imgRef.current) imgRef.current.style.transform = 'scale(1.05) translate(0, 0)';
    if (badgeRef.current) badgeRef.current.style.transform = 'translate(0, 0)';
    if (iconRef.current) iconRef.current.style.transform = 'translate(0, 0) scale(1)';
  }

  function handleMouseMove(e) {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    applyTilt(x, y);
  }

  function handleMouseLeave() {
    resetTilt();
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      resetTilt();
      e.currentTarget.blur();
    }
  }

  function handleFocus() {
    applyTilt(0, -0.15);
  }

  function handleBlur() {
    resetTilt();
  }

  return (
    <GradientBorderCard borderRadius={18} borderWidth={2} style={{ height: '100%' }}>
      <motion.div
        custom={index}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={cardVariants}
        ref={cardRef}
        tabIndex={0}
        role="article"
        aria-label={`Step ${step.number}: ${step.title} — ${step.description}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        data-cursor="card"
        className="liquid-glass liquid-glass--hoverable"
        style={{
          borderRadius: 16,
          padding: 0,
          overflow: 'hidden',
          cursor: 'default',
          transformStyle: 'preserve-3d',
          transition: 'transform 0.12s ease-out, box-shadow 0.3s ease',
          height: '100%',
        }}
      >
        <div style={{ height: 175, overflow: 'hidden', borderRadius: '16px 16px 0 0' }}>
          <img
            ref={imgRef}
            src={step.image}
            alt={step.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              transform: 'scale(1.05)',
              transition: 'transform 0.3s ease-out',
              willChange: 'transform',
            }}
          />
        </div>
        <div style={{ padding: '24px 22px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <span
              ref={badgeRef}
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: '#fff',
                letterSpacing: '0.08em',
                fontFamily: 'var(--font-display)',
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
                borderRadius: '50%',
                width: 28,
                height: 28,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                willChange: 'transform',
                transition: 'transform 0.3s ease-out',
                boxShadow: '0 2px 8px rgba(249, 115, 22, 0.25)',
              }}
            >
              {step.number}
            </span>
            <div
              ref={iconRef}
              style={{
                willChange: 'transform',
                transition: 'transform 0.3s ease-out',
              }}
            >
              <Icon size={16} color="#FB923C" />
            </div>
          </div>
          <h3 style={{
            fontSize: '1.15rem',
            fontWeight: 700,
            color: '#0f172a',
            marginBottom: 6,
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.01em',
          }}>
            {step.title}
          </h3>
          <p style={{
            fontSize: 14,
            color: '#64748b',
            lineHeight: 1.6,
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
          }}>
            {step.description}
          </p>
        </div>
      </motion.div>
    </GradientBorderCard>
  );
}

/* ── Animated connecting SVG line ── */
function ConnectorLine() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <svg
      ref={ref}
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: '100%',
        height: 4,
        pointerEvents: 'none',
        zIndex: 2,
      }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="connector-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="transparent" />
          <stop offset="15%" stopColor="#F97316" />
          <stop offset="50%" stopColor="#FB923C" />
          <stop offset="85%" stopColor="#F97316" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
      </defs>
      <motion.line
        x1="0"
        y1="2"
        x2="100%"
        y2="2"
        stroke="url(#connector-gradient)"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={inView ? { pathLength: 1 } : {}}
        transition={{ duration: 1.5, delay: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      />
    </svg>
  );
}

export default function HowItWorks() {
  return (
    <section id="how-it-works" style={{ padding: '100px 24px', background: '#f8fafc', position: 'relative', overflow: 'hidden' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Section title with clip-path wipe reveal */}
        <ClipPathReveal
          text="How SERVO Works"
          as="h2"
          className="section-title"
          duration={0.8}
          delay={0.1}
          style={{ textAlign: 'center', marginBottom: 8 }}
        />

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="section-subtitle"
        >
          From surplus to serve — in under 5 minutes
        </motion.p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 24,
            position: 'relative',
          }}
          className="how-grid"
        >
          {steps.map((step, i) => (
            <StepCard key={step.title} step={step} index={i} />
          ))}
        </div>

        {/* Animated connector line */}
        <div style={{ position: 'relative', marginTop: 32 }}>
          <ConnectorLine />
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .how-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 540px) {
          .how-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
