import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

/**
 * Confirmation dialog shown before completing a pickup/delivery.
 * Matches the existing NameModal / ClaimChoiceModal visual style.
 *
 * Usage:
 * <CompletionConfirmModal
 *   open={showConfirm}
 *   title="Complete Pickup?"
 *   message="This will mark the donation as completed."
 *   onConfirm={handleComplete}
 *   onCancel={() => setShowConfirm(false)}
 * />
 */
export default function CompletionConfirmModal({ open, title, message, onConfirm, onCancel }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed', inset: 0, zIndex: 10000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(12px)',
            padding: 16,
          }}
          onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            style={{
              background: '#fff', borderRadius: 20, padding: 36,
              maxWidth: 400, width: '100%',
              boxShadow: '0 24px 48px rgba(0,0,0,0.12)',
              fontFamily: 'var(--font-display)',
            }}
          >
            {/* Warning icon */}
            <div style={{
              width: 56, height: 56, borderRadius: 14,
              background: 'rgba(239,68,68,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
            }}>
              <AlertTriangle size={28} color="#ef4444" />
            </div>

            <h3 style={{
              fontSize: '1.15rem', fontWeight: 700, color: '#0f172a',
              textAlign: 'center', margin: '0 0 8px',
            }}>
              {title}
            </h3>
            <p style={{
              fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5,
              textAlign: 'center', margin: '0 0 28px',
            }}>
              {message}
            </p>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={onCancel}
                style={{
                  flex: 1, padding: '12px 16px', borderRadius: 12,
                  border: '1.5px solid #e2e8f0', background: '#fff',
                  color: '#64748b', fontWeight: 600, fontSize: 14,
                  cursor: 'pointer', fontFamily: 'var(--font-display)',
                }}
              >
                No, Keep It
              </button>
              <button
                onClick={onConfirm}
                style={{
                  flex: 1, padding: '12px 16px', borderRadius: 12,
                  border: 'none',
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: '#fff', fontWeight: 700, fontSize: 14,
                  cursor: 'pointer', fontFamily: 'var(--font-display)',
                }}
              >
                Yes, Complete
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
