import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, X } from 'lucide-react';
import liquidMotion from '../utils/liquidMotion';

/**
 * Centered name input modal — replaces window.prompt().
 * Usage: <NameModal open={show} onSubmit={(name) => ...} onClose={() => ...} title="Your name" />
 */
export default function NameModal({ open, onSubmit, onClose, title = 'Enter your name', placeholder = 'Your name' }) {
  const [name, setName] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        setName('');
        inputRef.current?.focus();
      }, 100);
    }
  }, [open]);

  function handleSubmit(e) {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name.trim());
      setName('');
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(12px) saturate(1.6) brightness(0.98)',
            WebkitBackdropFilter: 'blur(12px) saturate(1.6) brightness(0.98)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={liquidMotion.modal}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: 20,
              padding: '36px 32px',
              maxWidth: 400,
              width: '100%',
              boxShadow: '0 24px 48px rgba(0,0,0,0.12)',
              position: 'relative',
            }}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              style={{
                position: 'absolute', top: 14, right: 14,
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#94a3b8', padding: 4, borderRadius: 6,
              }}
            >
              <X size={18} />
            </button>

            {/* Icon */}
            <div style={{
              width: 56, height: 56, borderRadius: 14,
              background: 'linear-gradient(135deg, #F97316, #EA580C)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
            }}>
              <User size={28} color="#fff" />
            </div>

            <h3 style={{
              fontSize: '1.15rem', fontWeight: 700, color: '#0f172a',
              textAlign: 'center', margin: '0 0 6px',
              fontFamily: 'var(--font-display)',
            }}>
              {title}
            </h3>
            <p style={{
              fontSize: '0.85rem', color: '#94a3b8',
              textAlign: 'center', margin: '0 0 24px',
              fontFamily: 'var(--font-display)',
            }}>
              This is shown to the donor when you claim a donation.
            </p>

            <form onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={placeholder}
                style={{
                  width: '100%', padding: '14px 16px',
                  borderRadius: 12, border: '1.5px solid #e2e8f0',
                  background: '#f8fafc', fontSize: '1rem',
                  fontFamily: 'var(--font-display)',
                  color: '#0f172a', outline: 'none',
                  transition: 'border-color 0.2s',
                  boxSizing: 'border-box',
                }}
                onFocus={(e) => e.target.style.borderColor = '#F97316'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
              <button
                type="submit"
                disabled={!name.trim()}
                style={{
                  width: '100%', marginTop: 14, padding: '14px',
                  borderRadius: 12, border: 'none',
                  background: name.trim() ? 'linear-gradient(135deg, #F97316, #EA580C)' : '#e2e8f0',
                  color: name.trim() ? '#fff' : '#94a3b8',
                  fontSize: '0.95rem', fontWeight: 600,
                  fontFamily: 'var(--font-display)',
                  cursor: name.trim() ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s',
                }}
              >
                Confirm
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
