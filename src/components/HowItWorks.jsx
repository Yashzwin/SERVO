import React from 'react';
import { motion } from 'framer-motion';

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const steps = [
  {
    emoji: '📸',
    label: 'DETECT',
    description:
      'Donor takes a photo or describes surplus food. SERVO instantly identifies what it is.',
    detail:
      'AI recognizes food type, estimates quantity, and calculates initial shelf life.',
  },
  {
    emoji: '🤖',
    label: 'ANALYZE',
    description:
      'AI calculates urgency, CO₂ impact, and how many people can be fed.',
    detail:
      'Every second counts. The AI starts a countdown and finds the best options.',
  },
  {
    emoji: '🎯',
    label: 'MATCH',
    description:
      'AI finds the perfect recipient — nearby, ready, and the right type.',
    detail:
      'Distance, capacity, food preferences, and timing all factored into the match.',
  },
  {
    emoji: '🚀',
    label: 'RESCUE',
    description:
      'Volunteer or NGO picks up the food and delivers it to those in need.',
    detail:
      'Impact is logged. Community is updated. Points are awarded.',
  },
];

/* ------------------------------------------------------------------ */
/*  Styles (scoped)                                                    */
/* ------------------------------------------------------------------ */

const sectionStyle = {
  padding: '80px 24px',
  maxWidth: 960,
  margin: '0 auto',
  position: 'relative',
};

const titleStyle = {
  fontFamily: 'var(--heading, system-ui, sans-serif)',
  fontSize: 'clamp(28px, 5vw, 42px)',
  fontWeight: 700,
  margin: '0 0 8px',
  background: 'linear-gradient(135deg, var(--primary-light), var(--accent))',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
  textAlign: 'center',
};

const subtitleStyle = {
  fontSize: 'clamp(15px, 2.5vw, 18px)',
  color: 'var(--text-secondary, #86efac)',
  textAlign: 'center',
  margin: '0 auto 56px',
  maxWidth: 480,
  lineHeight: 1.6,
};

/* Timeline vertical line */
const timelineLineStyle = {
  position: 'absolute',
  left: '50%',
  top: 160,
  bottom: 40,
  width: 2,
  background: 'var(--primary, #16a34a)',
  transform: 'translateX(-50%)',
};

/* Timeline dot on the line */
function TimelineDot({ index }) {
  const isLeft = index % 2 === 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 36,
        width: 16,
        height: 16,
        borderRadius: '50%',
        background: 'var(--primary, #16a34a)',
        boxShadow: '0 0 12px 4px rgba(22,163,74,0.55)',
        transform: 'translate(-50%, -50%)',
        zIndex: 2,
      }}
    />
  );
}

/* Single step wrapper – positions left or right of the line */
function StepWrapper({ index, children }) {
  const isLeft = index % 2 === 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: isLeft ? -60 : 60 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay: index * 0.2, ease: 'easeOut' }}
      style={{
        position: 'relative',
        width: 'calc(50% - 40px)',
        marginLeft: isLeft ? 0 : 'auto',
        marginRight: isLeft ? 'auto' : 0,
        marginBottom: 48,
      }}
      className="how-step"
    >
      <TimelineDot index={index} />
      {children}
    </motion.div>
  );
}

/* Card inner styles */
const cardStyle = {
  background: 'var(--bg-card, #111814)',
  border: '1px solid var(--border, #166534)',
  borderRadius: 16,
  padding: '28px 24px',
  transition: 'background 0.25s, border-color 0.25s, box-shadow 0.25s',
};

const emojiStyle = {
  fontSize: 48,
  marginBottom: 12,
  display: 'block',
  lineHeight: 1,
};

const labelStyle = {
  fontSize: 18,
  fontWeight: 800,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  margin: '0 0 8px',
  background: 'linear-gradient(135deg, var(--primary-light, #22c55e), var(--accent, #f97316))',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
};

const descStyle = {
  fontSize: 15,
  color: 'var(--text-primary, #f0fdf4)',
  lineHeight: 1.6,
  margin: '0 0 8px',
};

const detailStyle = {
  fontSize: 13,
  color: 'var(--text-muted, #4ade80)',
  opacity: 0.75,
  lineHeight: 1.5,
  margin: 0,
};

/* ------------------------------------------------------------------ */
/*  Inline responsive styles injected once                             */
/* ------------------------------------------------------------------ */

const responsiveCSS = `
  .how-step .card:hover {
    background: var(--bg-card-hover, #1a2420);
    border-color: var(--primary, #16a34a);
    box-shadow: 0 0 24px rgba(22,163,74,0.15);
  }

  /* Mobile: all steps left-aligned, line moves to left edge */
  @media (max-width: 768px) {
    .how-timeline-line {
      left: 24px !important;
    }
    .how-step {
      width: calc(100% - 56px) !important;
      margin-left: 56px !important;
      margin-right: 0 !important;
    }
  }
`;

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function HowItWorks() {
  return (
    <>
      <style>{responsiveCSS}</style>

      <section id="how-it-works" style={sectionStyle}>
        <h2 style={titleStyle} className="section-title">
          ⚡ How SERVO Works
        </h2>
        <p style={subtitleStyle} className="section-subtitle">
          From surplus to serve — in under 5 minutes
        </p>

        <div style={{ position: 'relative' }}>
          {/* Vertical timeline line */}
          <div className="how-timeline-line" style={timelineLineStyle} />

          {steps.map((step, i) => (
            <StepWrapper key={step.label} index={i}>
              <div className="card" style={cardStyle}>
                <span style={emojiStyle} role="img" aria-label={step.label}>
                  {step.emoji}
                </span>
                <p style={labelStyle}>{step.label}</p>
                <p style={descStyle}>{step.description}</p>
                <p style={detailStyle}>{step.detail}</p>
              </div>
            </StepWrapper>
          ))}
        </div>
      </section>
    </>
  );
}
