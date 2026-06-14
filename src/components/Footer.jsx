import { Heart, ChevronRight, Globe, Send, Users, Code } from 'lucide-react';

const columns = [
  {
    title: 'About',
    links: [
      { label: 'Our Mission', href: '#how-it-works' },
      { label: 'How It Works', href: '#how-it-works' },
      { label: 'Impact Data', href: '#impact' },
    ],
  },
  {
    title: 'Get Involved',
    links: [
      { label: 'Post Food', href: '#scanner' },
      { label: 'Find Food', href: '#radar' },
      { label: 'Volunteer', href: '#community' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'API Docs', href: '#' },
      { label: 'Research', href: '#' },
      { label: 'Press Kit', href: '#' },
    ],
  },
];

const socialLinks = [
  { icon: Globe, label: 'Instagram', href: '#' },
  { icon: Send, label: 'Twitter/X', href: '#' },
  { icon: Users, label: 'LinkedIn', href: '#' },
  { icon: Code, label: 'GitHub', href: '#' },
];

function handleLinkClick(e, href) {
  if (href.startsWith('#') && href.length > 1) {
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--bg-card)',
        borderTop: '1px solid var(--border)',
        padding: '60px 0 30px',
      }}
    >
      <div className="container">
        {/* Top: Logo + Tagline */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: 48,
            paddingBottom: 40,
            borderBottom: '1px solid rgba(22, 101, 52, 0.3)',
          }}
        >
          <div
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              marginBottom: 12,
              background: 'linear-gradient(135deg, #22c55e, #16a34a, #4ade80)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              display: 'inline-block',
            }}
          >
            🥗 SERVO
          </div>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '1rem',
              maxWidth: 400,
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            AI-Powered Food Rescue. Every meal matters.
          </p>
        </div>

        {/* Middle: 4 Columns */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 40,
            marginBottom: 48,
          }}
        >
          {columns.map((col) => (
            <div key={col.title}>
              <h4
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: 'var(--text-primary)',
                  marginBottom: 16,
                }}
              >
                {col.title}
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => handleLinkClick(e, link.href)}
                      style={{
                        color: 'var(--text-secondary)',
                        textDecoration: 'none',
                        fontSize: '0.9rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        transition: 'color 0.2s ease, transform 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.color = 'var(--primary-light)';
                        e.target.style.transform = 'translateX(4px)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.color = 'var(--text-secondary)';
                        e.target.style.transform = 'translateX(0)';
                      }}
                    >
                      <ChevronRight size={12} style={{ opacity: 0.5 }} />
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Connect column with social icons */}
          <div>
            <h4
              style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--text-primary)',
                marginBottom: 16,
              }}
            >
              Connect
            </h4>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {socialLinks.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  title={label}
                  aria-label={label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: 'rgba(22, 101, 52, 0.15)',
                    border: '1px solid rgba(22, 101, 52, 0.3)',
                    color: 'var(--text-secondary)',
                    transition: 'all 0.25s ease',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--primary-light)';
                    e.currentTarget.style.background = 'rgba(34, 197, 94, 0.15)';
                    e.currentTarget.style.borderColor = 'var(--primary-light)';
                    e.currentTarget.style.boxShadow = '0 0 12px rgba(34, 197, 94, 0.3)';
                    e.currentTarget.style.transform = 'translateY(-3px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-secondary)';
                    e.currentTarget.style.background = 'rgba(22, 101, 52, 0.15)';
                    e.currentTarget.style.borderColor = 'rgba(22, 101, 52, 0.3)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div
          style={{
            borderTop: '1px solid rgba(22, 101, 52, 0.3)',
            paddingTop: 24,
            textAlign: 'center',
          }}
        >
          <p
            style={{
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
              lineHeight: 1.8,
            }}
          >
            Built with <Heart size={12} style={{ display: 'inline', verticalAlign: '-1px', color: 'var(--danger)', fill: 'var(--danger)' }} /> for USAII Global AI Hackathon 2026
          </p>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '0.8rem',
              lineHeight: 1.8,
              marginTop: 4,
            }}
          >
            Challenge: Environment — Make Climate Action Local and Real
          </p>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '0.8rem',
              lineHeight: 1.8,
              marginTop: 4,
            }}
          >
            Stack: React · Leaflet · Recharts · Claude AI · Framer Motion
          </p>
          <p
            style={{
              color: 'rgba(74, 222, 128, 0.4)',
              fontSize: '0.75rem',
              lineHeight: 1.8,
              marginTop: 12,
            }}
          >
            © 2026 SERVO. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
