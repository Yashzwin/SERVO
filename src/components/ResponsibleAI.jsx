import { motion } from 'framer-motion';
import { AlertTriangle, Shield, Heart } from 'lucide-react';
import TextReveal from './TextReveal';
import liquidMotion from '../utils/liquidMotion';
import GlassCard from './GlassCard';

const panels = [
  {
    id: 'risks',
    title: 'Risks We Address',
    icon: AlertTriangle,
    color: '#F97316',
    items: [
      'Food safety verification — every donation gets a human check before distribution.',
      'Low-confidence analyses flagged with uncertainty scores so users can verify.',
    ],
  },
  {
    id: 'does-not-decide',
    title: 'What AI Does Not Decide',
    icon: Shield,
    color: '#EF4444',
    items: [
      'AI does NOT declare food safe — a human verifies every donation.',
      'AI does NOT share personal info without your explicit consent.',
    ],
  },
  {
    id: 'design-choices',
    title: 'Our Design Choices',
    icon: Heart,
    color: '#F97316',
    items: [
      'Every match shows its reasoning — understand why it was suggested.',
      'Users can override any recommendation with one click.',
      'Shelf life estimates include a 20% safety margin.',
    ],
  },
];

export default function ResponsibleAI() {
  return (
    <section id="responsible" style={{ padding: '100px 24px', maxWidth: 1040, margin: '0 auto', position: 'relative', overflow: 'hidden' }}>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <TextReveal
          text="Responsible AI"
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
          Our commitment to ethical, transparent food rescue
        </motion.p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 24,
          }}
          className="rai-grid"
        >
          {panels.map((panel) => {
            const Icon = panel.icon;
            return (
              <GlassCard
                key={panel.id}
                initial={{ opacity: 0, y: 32, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={liquidMotion.card}
                whileHover={{ y: -5, scale: 1.01 }}
                data-cursor="card"
                highlight={true}
                hoverable={true}
                style={{
                  borderRadius: 16,
                  padding: '28px 24px',
                }}
              >
                <motion.div
                  whileHover={{ rotate: 8, scale: 1.1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: `${panel.color}10`,
                    border: `1px solid ${panel.color}20`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 18,
                  }}
                >
                  <Icon size={20} color={panel.color} />
                </motion.div>

                <h3 style={{
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  margin: '0 0 16px',
                  fontFamily: 'var(--font-display)',
                  letterSpacing: '-0.01em',
                }}>
                  {panel.title}
                </h3>

                <ul style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}>
                  {panel.items.map((text, j) => (
                    <li key={j} style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      fontSize: 15,
                      color: '#334155',
                      lineHeight: 1.6,
                      fontFamily: 'var(--font-display)',
                      fontWeight: 400,
                    }}>
                      <span style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: panel.color,
                        marginTop: 7,
                        flexShrink: 0,
                      }} />
                      {text}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            );
          })}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: 'spring', stiffness: 100, damping: 15, delay: 0.3 }}
          style={{
            textAlign: 'center',
            color: '#64748b',
            fontSize: 15,
            lineHeight: 1.7,
            maxWidth: 580,
            margin: '48px auto 0',
            fontStyle: 'italic',
            fontFamily: 'var(--font-display)',
          }}
        >
          AI helps humans make faster decisions — every food rescue is verified by a real person.
        </motion.p>
      </div>

      <style>{`
        @media (max-width: 900px) { .rai-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}
