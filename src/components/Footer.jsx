import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Heart, Globe, Send, Users, Code } from 'lucide-react';

const columns = [
  {
    title: 'About',
    links: [
      { label: 'Our Mission', to: '/about' },
      { label: 'How It Works', to: '/#how-it-works' },
      { label: 'Impact Data', to: '/impact' },
    ],
  },
  {
    title: 'Get Involved',
    links: [
      { label: 'Post Food', to: '/scanner' },
      { label: 'Find Food', to: '/map' },
      { label: 'Volunteer', to: '/volunteer' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Leaderboard', to: '/leaderboard' },
      { label: 'Community', to: '/community' },
      { label: 'AI Ethics', to: '/ai-ethics' },
    ],
  },
];

const socials = [
  { icon: Globe, label: 'Website', href: 'https://servo-ai.com' },
  { icon: Send, label: 'Twitter', href: 'https://twitter.com/servo_ai' },
  { icon: Users, label: 'LinkedIn', href: 'https://linkedin.com/company/servo' },
  { icon: Code, label: 'GitHub', href: 'https://github.com/servo-ai' },
];

export default function Footer() {
  return (
    <footer
      className="liquid-glass liquid-glass--animated"
      style={{
        borderTop: '1px solid rgba(255,255,255,0.6)',
        padding: '64px 24px 32px',
        position: 'relative',
        borderRadius: 0,
        borderLeft: 'none',
        borderRight: 'none',
        borderBottom: 'none',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Top: Logo + Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 100, damping: 15 }}
          style={{ marginBottom: 48 }}
        >
          <Link to="/" style={{ textDecoration: 'none' }}>
            <span style={{
              fontSize: '1.4rem',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              fontFamily: 'var(--font-display)',
              background: 'linear-gradient(135deg, var(--text-primary), #F97316)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              SERVO
            </span>
          </Link>
          <p style={{
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
            marginTop: 8,
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
          }}>
            AI-Powered Food Rescue. Every meal matters.
          </p>
        </motion.div>

        {/* Columns */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 32,
            marginBottom: 48,
          }}
          className="footer-grid"
        >
          {columns.map((col, i) => (
            <motion.div
              key={col.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 100, damping: 15, delay: i * 0.08 }}
            >
              <h4 style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: 16,
                fontFamily: 'var(--font-display)',
              }}>
                {col.title}
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="underline-draw"
                      style={{
                        color: 'var(--text-secondary)',
                        textDecoration: 'none',
                        fontSize: '0.875rem',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 400,
                        transition: 'color 0.2s ease, transform 0.2s ease',
                        display: 'inline-block',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#F97316';
                        e.currentTarget.style.transform = 'translateX(3px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = '#64748b';
                        e.currentTarget.style.transform = '';
                      }}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}

          {/* Social Icons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 100, damping: 15, delay: 0.24 }}
          >
            <h4 style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#0f172a',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: 16,
              fontFamily: 'var(--font-display)',
            }}>
              Connect
            </h4>
            <div style={{ display: 'flex', gap: 10 }}>
              {socials.map((s) => {
                const Icon = s.icon;
                return (
                  <motion.a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    whileHover={{ y: -3, scale: 1.1 }}
                    whileTap={{ scale: 0.85 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                    className="liquid-glass liquid-glass--hoverable"
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      color: '#64748b',
                      textDecoration: 'none',
                    }}
                  >
                    <Icon size={16} />
                  </motion.a>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Bottom */}
        <div className="footer-bottom" style={{
          borderTop: '1px solid rgba(226, 232, 240, 0.5)',
          paddingTop: 24,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
        }}>
          <div style={{
            fontSize: '0.8rem',
            color: '#94a3b8',
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
          }}>
            Built with <Heart size={12} style={{ display: 'inline', verticalAlign: '-1px', color: '#F97316' }} /> for USAII Global AI Hackathon 2026
          </div>
          <div style={{
            fontSize: '0.75rem',
            color: '#94a3b8',
            fontFamily: 'var(--font-display)',
          }}>
            React &middot; Leaflet &middot; Recharts &middot; Claude AI &middot; Framer Motion
          </div>
          <div style={{
            fontSize: '0.75rem',
            color: '#cbd5e1',
            fontFamily: 'var(--font-display)',
          }}>
            &copy; 2026 SERVO. All rights reserved.
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .footer-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 480px) {
          .footer-grid { grid-template-columns: 1fr !important; }
          .footer-bottom { flex-direction: column !important; align-items: center !important; text-align: center !important; }
        }
      `}</style>
    </footer>
  );
}
