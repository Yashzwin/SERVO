import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPinOff, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <section style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '80px 24px',
      textAlign: 'center',
      fontFamily: 'var(--font-display)',
    }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 100, damping: 15 }}
      >
        <MapPinOff size={64} color="#F97316" style={{ marginBottom: 24 }} />
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 700, color: '#0f172a', marginBottom: 8 }}
      >
        404 — Page Not Found
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{ fontSize: 'clamp(1rem, 1.5vw, 1.15rem)', color: '#64748b', marginBottom: 32, maxWidth: 420, lineHeight: 1.6 }}
      >
        Looks like this page went to waste. Let's get you back on track.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '14px 30px',
            borderRadius: 12,
            background: 'linear-gradient(135deg, #F97316, #EA580C)',
            color: '#ffffff',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.95rem',
            fontFamily: 'var(--font-display)',
            boxShadow: '0 4px 16px rgba(249, 115, 22, 0.25)',
          }}
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </motion.div>
    </section>
  );
}
