import { motion } from 'framer-motion';
import { Heart, Globe, Users, Target, Shield, Zap } from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MorphBlob from '../components/MorphBlob';
import GlassCard from '../components/GlassCard';
import liquidMotion from '../utils/liquidMotion';

const values = [
  {
    icon: Heart,
    title: 'Compassion First',
    desc: 'Every food rescue starts with empathy. We believe no meal should go to waste when someone is hungry.',
    color: '#EF4444',
  },
  {
    icon: Globe,
    title: 'Zero Waste',
    desc: 'Our goal is a world where surplus food reaches plates, not landfills. Technology is our tool.',
    color: '#22c55e',
  },
  {
    icon: Users,
    title: 'Community Driven',
    desc: 'SERVO connects donors, volunteers, and recipients. The community makes it happen.',
    color: '#3b82f6',
  },
  {
    icon: Shield,
    title: 'Safe & Verified',
    desc: 'Every donation is checked. Every match is transparent. Safety is non-negotiable.',
    color: '#F97316',
  },
  {
    icon: Zap,
    title: 'AI Powered',
    desc: 'Smart matching, freshness analysis, and real-time logistics — all driven by responsible AI.',
    color: '#8b5cf6',
  },
  {
    icon: Target,
    title: 'Measurable Impact',
    desc: 'Track every kilogram rescued, every meal served, every gram of CO2 prevented.',
    color: '#eab308',
  },
];

export default function About() {
  return (
    <section className="liquid-glass liquid-glass--animated" style={{ padding: '120px 24px 80px', background: '#ffffff', position: 'relative', overflow: 'hidden' }}>
      <MorphBlob size={400} style={{ top: '-10%', right: '-8%', opacity: 0.4 }} duration={18} />

      <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <TextReveal
          text="About SERVO"
          as="h2"
          className="section-title"
          stagger={0.05}
          style={{ textAlign: 'center', marginBottom: 8 }}
        />
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="section-subtitle"
        >
          AI-powered food rescue — connecting surplus with communities that need it most
        </motion.p>

        {/* Mission */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 90, damping: 15 }}
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 20,
            padding: '40px 36px',
            marginBottom: 64,
            textAlign: 'center',
          }}
        >
          <h3 style={{
            fontSize: '1.5rem',
            fontWeight: 700,
            color: '#0f172a',
            marginBottom: 16,
            fontFamily: 'var(--font-display)',
          }}>
            Our Mission
          </h3>
          <p style={{
            fontSize: '1.05rem',
            color: '#475569',
            lineHeight: 1.8,
            maxWidth: 640,
            margin: '0 auto',
            fontFamily: 'var(--font-display)',
          }}>
            Every day, restaurants, markets, and events throw away millions of meals — while millions go hungry.
            SERVO uses AI to bridge that gap. We identify surplus food, match it with nearby shelters and food banks,
            and coordinate volunteers to deliver it safely. Our technology handles the logistics so the community
            can focus on what matters: feeding people.
          </p>
        </motion.div>

        {/* Values Grid */}
        <h3 style={{
          fontSize: '1.3rem',
          fontWeight: 700,
          color: '#0f172a',
          textAlign: 'center',
          marginBottom: 32,
          fontFamily: 'var(--font-display)',
        }}>
          What We Stand For
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 20,
          marginBottom: 64,
        }}
        className="about-values-grid"
        >
          {values.map((v) => {
            const Icon = v.icon;
            return (
              <GlassCard
                key={v.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={liquidMotion.card}
                whileHover={{ y: -4 }}
                data-cursor="card"
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 16,
                  padding: '28px 24px',
                }}
              >
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: `${v.color}10`,
                  border: `1px solid ${v.color}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}>
                  <Icon size={22} color={v.color} />
                </div>
                <h4 style={{
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  marginBottom: 8,
                  fontFamily: 'var(--font-display)',
                }}>
                  {v.title}
                </h4>
                <p style={{
                  fontSize: '0.85rem',
                  color: '#64748b',
                  lineHeight: 1.6,
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                }}>
                  {v.desc}
                </p>
              </GlassCard>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .about-values-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
