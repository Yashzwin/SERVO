import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Shield, Heart, CheckCircle, XCircle } from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const panels = [
  {
    id: 'risks',
    emoji: '⚠️',
    title: "Risks We’ve Identified",
    borderColor: 'var(--warning, #eab308)',
    Icon: AlertTriangle,
    iconColor: '#eab308',
    items: [
      'AI might misclassify food safety — we always show a human verification prompt before any distribution',
      'AI might not know real-time local food bank capacity — we display current limits and availability',
      'AI route suggestions might not account for traffic conditions or volunteer availability',
      'Food descriptions might be incomplete — we flag low-confidence analyses with an uncertainty score',
    ],
    ItemIcon: CheckCircle,
    itemIconColor: '#eab308',
  },
  {
    id: 'does-not-decide',
    emoji: '🔒',
    title: 'What AI Does NOT Decide',
    borderColor: 'var(--danger, #ef4444)',
    Icon: Shield,
    iconColor: '#ef4444',
    items: [
      'AI does NOT declare food safe to eat — a human volunteer must physically verify every donation',
      'AI does NOT confirm a pickup is complete — the donor must manually confirm delivery',
      'AI does NOT share personal contact information without explicit user consent',
      'AI does NOT make final distribution decisions — community organizations decide how food is served',
    ],
    ItemIcon: XCircle,
    itemIconColor: '#ef4444',
  },
  {
    id: 'design-choices',
    emoji: '🌱',
    title: 'Our Design Choices',
    borderColor: 'var(--primary, #16a34a)',
    Icon: Heart,
    iconColor: '#16a34a',
    items: [
      'Every AI match shows its reasoning — users understand WHY a match was suggested',
      'Users can OVERRIDE any AI recommendation with a single click',
      'All data is anonymized — we never permanently store personal phone numbers',
      'Food safety comes first — when in doubt, AI recommends safely discarding rather than risk',
      'We use conservative estimates — shelf life calculations include a 20% safety margin',
    ],
    ItemIcon: CheckCircle,
    itemIconColor: '#16a34a',
  },
];

/* ------------------------------------------------------------------ */
/*  Styles (scoped)                                                    */
/* ------------------------------------------------------------------ */

const sectionStyle = {
  padding: '80px 24px',
  maxWidth: 800,
  margin: '0 auto',
};

const titleStyle = {
  fontFamily: 'var(--heading, system-ui, sans-serif)',
  fontSize: 'clamp(28px, 5vw, 42px)',
  fontWeight: 700,
  margin: '0 0 8px',
  background: 'linear-gradient(135deg, var(--primary-light, #22c55e), var(--accent, #f97316))',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
  textAlign: 'center',
};

const subtitleStyle = {
  fontSize: 'clamp(15px, 2.5vw, 18px)',
  color: 'var(--text-secondary, #86efac)',
  textAlign: 'center',
  margin: '0 auto 48px',
  maxWidth: 520,
  lineHeight: 1.6,
};

/* Panel card base */
function panelCardStyle(borderColor) {
  return {
    background: 'var(--bg-card, #111814)',
    border: `1px solid var(--border, #166534)`,
    borderLeft: `4px solid ${borderColor}`,
    borderRadius: 12,
    padding: 28,
    marginBottom: 28,
  };
}

const panelTitleRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  marginBottom: 20,
};

const panelTitleStyle = {
  fontSize: 20,
  fontWeight: 700,
  margin: 0,
  color: 'var(--text-primary, #f0fdf4)',
};

/* Bullet item row */
const itemRowStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 12,
  marginBottom: 14,
};

const itemTextStyle = {
  fontSize: 15,
  lineHeight: 1.6,
  color: 'var(--text-primary, #f0fdf4)',
  margin: 0,
};

/* Bottom statement */
const bottomStyle = {
  borderTop: '1px solid var(--border, #166534)',
  paddingTop: 32,
  marginTop: 24,
  textAlign: 'center',
  fontSize: 'clamp(15px, 2.5vw, 18px)',
  lineHeight: 1.7,
  color: 'var(--text-secondary, #86efac)',
  fontStyle: 'italic',
  maxWidth: 680,
  margin: '24px auto 0',
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ResponsibleAI() {
  return (
    <section id="responsible" style={sectionStyle}>
      <h2 style={titleStyle} className="section-title">
        🛡️ Responsible AI
      </h2>
      <p style={subtitleStyle} className="section-subtitle">
        Our commitment to ethical, transparent AI
      </p>

      {panels.map((panel, i) => {
        const PanelIcon = panel.Icon;
        const RowIcon = panel.ItemIcon;

        return (
          <motion.div
            key={panel.id}
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: i * 0.2, ease: 'easeOut' }}
            style={panelCardStyle(panel.borderColor)}
            className="responsible-panel"
          >
            {/* Title row */}
            <div style={panelTitleRowStyle}>
              <PanelIcon size={24} color={panel.iconColor} strokeWidth={2.2} />
              <h3 style={panelTitleStyle}>
                {panel.emoji} {panel.title}
              </h3>
            </div>

            {/* Bullet list */}
            {panel.items.map((text, j) => (
              <div key={j} style={itemRowStyle}>
                <RowIcon
                  size={20}
                  color={panel.itemIconColor}
                  style={{ flexShrink: 0, marginTop: 3 }}
                  strokeWidth={2}
                />
                <p style={itemTextStyle}>{text}</p>
              </div>
            ))}
          </motion.div>
        );
      })}

      {/* Closing statement */}
      <motion.p
        style={bottomStyle}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, delay: 0.6, ease: 'easeOut' }}
      >
        At SERVO, AI is a tool to help humans make faster, better decisions — not a
        replacement for human judgment. Every food rescue is verified by a real person.
      </motion.p>
    </section>
  );
}
