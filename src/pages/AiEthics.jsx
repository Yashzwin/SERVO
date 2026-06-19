import { motion } from 'framer-motion';
import { Shield, Heart, Eye, Lock, Users, BrainCircuit, CheckCircle } from 'lucide-react';
import TextReveal from '../components/TextReveal';
import MorphBlob from '../components/MorphBlob';

const principles = [
  {
    icon: Shield,
    title: 'Human-Verified Safety',
    desc: 'AI never declares food safe. Every donation is checked by a real person before distribution. Our estimates include a 20% safety margin.',
    color: '#EF4444',
  },
  {
    icon: Eye,
    title: 'Transparency',
    desc: 'Every match shows its reasoning. You can see why a recipient was suggested and override any recommendation with one click.',
    color: '#3b82f6',
  },
  {
    icon: Lock,
    title: 'Privacy Protection',
    desc: 'We never share personal information without explicit consent. Donor and recipient details are only shared when both parties agree.',
    color: '#22c55e',
  },
  {
    icon: Users,
    title: 'No Bias',
    desc: 'Our AI treats all communities equally. Matches are based on proximity, capacity, and dietary needs — never on demographics.',
    color: '#8b5cf6',
  },
  {
    icon: BrainCircuit,
    title: 'Explainable AI',
    desc: 'No black boxes. Our matching algorithm provides plain-language explanations for every recommendation.',
    color: '#F97316',
  },
  {
    icon: Heart,
    title: 'Community First',
    desc: 'AI helps humans make faster decisions. Technology serves the mission — never the other way around.',
    color: '#ec4899',
  },
];

const faqs = [
  {
    q: 'Does AI decide if food is safe?',
    a: 'No. AI provides freshness estimates and urgency levels, but a human verifier always makes the final safety check before food is distributed.',
  },
  {
    q: 'Is my personal data shared?',
    a: 'Only with your explicit consent. We use anonymized data for matching. Your name, phone, and address are only shared when you choose to connect with a recipient or donor.',
  },
  {
    q: 'Can I override AI recommendations?',
    a: 'Absolutely. Every match comes with an "Override" option. You know your community best — AI is a tool, not a decision-maker.',
  },
  {
    q: 'How do you prevent bias?',
    a: 'Our algorithm is trained on anonymized data and audited regularly. Matches are based on logistics (distance, capacity, dietary needs) — never on demographics or location prestige.',
  },
];

export default function AiEthics() {
  return (
    <section style={{ padding: '120px 24px 80px', background: '#ffffff', position: 'relative', overflow: 'hidden' }}>
      <MorphBlob size={350} style={{ top: '-5%', left: '-8%', opacity: 0.3 }} duration={22} color1="rgba(139, 92, 246, 0.05)" color2="rgba(249, 115, 22, 0.03)" />

      <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <TextReveal
          text="AI Ethics"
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
          How we build responsible, transparent, and fair AI for food rescue
        </motion.p>

        {/* Principles */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 20,
          marginBottom: 64,
        }}
        className="ethics-grid"
        >
          {principles.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 90, damping: 14, delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                data-cursor="card"
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 16,
                  padding: '28px 24px',
                }}
              >
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: `${p.color}10`,
                  border: `1px solid ${p.color}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}>
                  <Icon size={24} color={p.color} />
                </div>
                <h3 style={{
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  margin: '0 0 10px',
                  fontFamily: 'var(--font-display)',
                }}>
                  {p.title}
                </h3>
                <p style={{
                  fontSize: '0.85rem',
                  color: '#64748b',
                  lineHeight: 1.6,
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                }}>
                  {p.desc}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* FAQ */}
        <h3 style={{
          fontSize: '1.3rem',
          fontWeight: 700,
          color: '#0f172a',
          textAlign: 'center',
          marginBottom: 32,
          fontFamily: 'var(--font-display)',
        }}>
          Frequently Asked Questions
        </h3>

        <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 100, damping: 15, delay: i * 0.1 }}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 14,
                padding: '24px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
                <CheckCircle size={18} color="#22c55e" style={{ flexShrink: 0, marginTop: 2 }} />
                <h4 style={{
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                }}>
                  {faq.q}
                </h4>
              </div>
              <p style={{
                fontSize: '0.85rem',
                color: '#64748b',
                lineHeight: 1.6,
                margin: 0,
                paddingLeft: 28,
                fontFamily: 'var(--font-display)',
              }}>
                {faq.a}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Commitment */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 90, damping: 15 }}
          style={{
            marginTop: 64,
            textAlign: 'center',
            padding: '32px',
            background: 'rgba(249, 115, 22, 0.04)',
            border: '1px solid rgba(249, 115, 22, 0.15)',
            borderRadius: 16,
          }}
        >
          <p style={{
            fontSize: '0.9rem',
            color: '#64748b',
            lineHeight: 1.7,
            maxWidth: 520,
            margin: '0 auto',
            fontFamily: 'var(--font-display)',
            fontStyle: 'italic',
          }}>
            "AI helps humans make faster decisions — every food rescue is verified by a real person.
            Technology serves the mission of feeding communities, never the other way around."
          </p>
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .ethics-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
