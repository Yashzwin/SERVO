import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Star, TrendingUp, ArrowRight } from 'lucide-react';
import { leaderboard } from '../data/impactStats';

const badgeSystem = [
  { emoji: '🌱', label: 'New', range: '0-5 rescues', color: '#4ade80' },
  { emoji: '💚', label: 'Active', range: '6-20 rescues', color: '#22c55e' },
  { emoji: '⭐', label: 'Star', range: '21-50 rescues', color: '#eab308' },
  { emoji: '🥉', label: 'Hero', range: '51-100 rescues', color: '#cd7f32' },
  { emoji: '🥈', label: 'Champion', range: '101-200 rescues', color: '#c0c0c0' },
  { emoji: '🏆', label: 'Legend', range: '200+ rescues', color: '#ffd700' },
];

function smoothScrollTo(id) {
  const el = document.querySelector(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Leaderboard() {
  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <section id="leaderboard" style={{ padding: '80px 0', background: 'var(--bg-dark)' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 20px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          style={{ textAlign: 'center', marginBottom: 48 }}
        >
          <h2 style={{
            fontSize: 'clamp(28px, 5vw, 42px)',
            fontWeight: 800,
            color: 'var(--text-primary)',
            margin: '0 0 12px',
          }}>
            🏆 Top Rescuers
          </h2>
          <p style={{
            fontSize: 'clamp(16px, 2.5vw, 20px)',
            color: 'var(--text-secondary)',
            maxWidth: 550,
            margin: '0 auto',
            lineHeight: 1.6,
          }}>
            Who's saving the most? Climb the ranks!
          </p>
        </motion.div>

        {/* Podium */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
          gap: 16,
          marginBottom: 56,
          flexWrap: 'wrap',
        }}>
          {/* 2nd Place - Silver */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              order: 1,
            }}
          >
            <div style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #c0c0c0, #e8e8e8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              color: '#333',
              fontWeight: 800,
              boxShadow: '0 0 20px rgba(192,192,192,0.3)',
            }}>
              🥈
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', textAlign: 'center' }}>
              {top3[1]?.name}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {top3[1]?.kg?.toLocaleString()} kg
            </div>
            <div style={{
              width: 140,
              height: 160,
              background: 'linear-gradient(180deg, #c0c0c0 0%, #a0a0a0 100%)',
              borderRadius: '12px 12px 0 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 40,
              color: '#333',
              fontWeight: 800,
            }}>
              2
            </div>
          </motion.div>

          {/* 1st Place - Gold */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              order: 2,
            }}
          >
            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ffd700, #ffaa00)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              color: '#333',
              fontWeight: 800,
              boxShadow: '0 0 30px rgba(255,215,0,0.4)',
              animation: 'glow-gold 2s ease-in-out infinite',
            }}>
              🏆
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', textAlign: 'center' }}>
              {top3[0]?.name}
            </div>
            <div style={{ fontSize: 13, color: '#eab308', fontWeight: 600 }}>
              {top3[0]?.kg?.toLocaleString()} kg
            </div>
            <div style={{
              width: 160,
              height: 200,
              background: 'linear-gradient(180deg, #ffd700 0%, #cc8800 100%)',
              borderRadius: '12px 12px 0 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 48,
              color: '#333',
              fontWeight: 800,
            }}>
              1
            </div>
          </motion.div>

          {/* 3rd Place - Bronze */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              order: 3,
            }}
          >
            <div style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #cd7f32, #a0522d)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 22,
              color: '#fff',
              fontWeight: 800,
              boxShadow: '0 0 20px rgba(205,127,50,0.3)',
            }}>
              🥉
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', textAlign: 'center' }}>
              {top3[2]?.name}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {top3[2]?.kg?.toLocaleString()} kg
            </div>
            <div style={{
              width: 140,
              height: 130,
              background: 'linear-gradient(180deg, #cd7f32 0%, #8b4513 100%)',
              borderRadius: '12px 12px 0 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 36,
              color: '#fff',
              fontWeight: 800,
            }}>
              3
            </div>
          </motion.div>
        </div>

        {/* Full Leaderboard Table */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            overflow: 'hidden',
            marginBottom: 48,
          }}
        >
          {/* Table Header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '60px 1fr 120px 100px 120px 140px',
            padding: '16px 24px',
            background: 'rgba(22,101,52,0.15)',
            borderBottom: '1px solid var(--border)',
            fontSize: 12,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: 'var(--text-muted)',
          }}
          className="leaderboard-table-header"
          >
            <div>Rank</div>
            <div>Rescuer</div>
            <div>City</div>
            <div>Rescues</div>
            <div>Saved</div>
            <div>Badge</div>
          </div>

          {/* Table Rows */}
          {leaderboard.map((entry, i) => (
            <motion.div
              key={entry.rank}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              style={{
                display: 'grid',
                gridTemplateColumns: '60px 1fr 120px 100px 120px 140px',
                padding: '14px 24px',
                borderBottom: i < leaderboard.length - 1 ? '1px solid rgba(22,101,52,0.2)' : 'none',
                background: entry.isYou
                  ? 'rgba(22,163,74,0.12)'
                  : i % 2 === 0
                    ? 'transparent'
                    : 'rgba(22,101,52,0.04)',
                borderLeft: entry.isYou ? '3px solid var(--primary-light)' : 'none',
                transition: 'background 0.2s ease',
                alignItems: 'center',
                fontSize: 14,
              }}
              className="leaderboard-row"
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(22,163,74,0.08)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = entry.isYou
                  ? 'rgba(22,163,74,0.12)'
                  : i % 2 === 0
                    ? 'transparent'
                    : 'rgba(22,101,52,0.04)';
              }}
            >
              <div style={{
                fontWeight: 800,
                color: entry.rank <= 3 ? '#eab308' : 'var(--text-muted)',
                fontSize: entry.rank <= 3 ? 18 : 14,
              }}>
                {entry.rank <= 3 ? ['', '🥇', '🥈', '🥉'][entry.rank] : `#${entry.rank}`}
              </div>
              <div style={{
                fontWeight: entry.isYou ? 800 : 600,
                color: entry.isYou ? 'var(--primary-light)' : 'var(--text-primary)',
              }}>
                {entry.name}
                {entry.isYou && (
                  <span style={{
                    marginLeft: 8,
                    fontSize: 11,
                    background: 'var(--primary)',
                    color: '#fff',
                    padding: '2px 8px',
                    borderRadius: 10,
                    fontWeight: 700,
                  }}>
                    YOU
                  </span>
                )}
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>{entry.city}</div>
              <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{entry.rescues}</div>
              <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {entry.kg?.toLocaleString()} kg
              </div>
              <div style={{ fontSize: 13 }}>{entry.badge}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Badge System Explanation */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ marginBottom: 48 }}
        >
          <h3 style={{
            fontSize: 22,
            fontWeight: 700,
            color: 'var(--text-primary)',
            textAlign: 'center',
            marginBottom: 24,
          }}>
            🎖️ Badge System
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 16,
          }}>
            {badgeSystem.map((badge, i) => (
              <motion.div
                key={badge.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  padding: '20px 16px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 8 }}>{badge.emoji}</div>
                <div style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: badge.color,
                  marginBottom: 4,
                }}>
                  {badge.label}
                </div>
                <div style={{
                  fontSize: 12,
                  color: 'var(--text-muted)',
                }}>
                  {badge.range}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center' }}
        >
          <p style={{
            fontSize: 18,
            color: 'var(--text-secondary)',
            marginBottom: 20,
            fontWeight: 500,
          }}>
            Every rescue earns you points. Start rescuing now!
          </p>
          <button
            onClick={() => smoothScrollTo('#scanner')}
            className="btn-primary"
            style={{
              padding: '14px 36px',
              fontSize: 16,
              fontWeight: 700,
              borderRadius: 50,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            🚨 Start Rescuing
            <ArrowRight size={18} />
          </button>
        </motion.div>
      </div>

      {/* Responsive */}
      <style>{`
        @keyframes glow-gold {
          0%, 100% { box-shadow: 0 0 20px rgba(255,215,0,0.3); }
          50% { box-shadow: 0 0 40px rgba(255,215,0,0.6); }
        }
        @media (max-width: 768px) {
          .leaderboard-table-header { display: none !important; }
          .leaderboard-row {
            grid-template-columns: 40px 1fr !important;
            grid-template-rows: auto auto !important;
            gap: 4px !important;
            padding: 16px !important;
          }
          .leaderboard-row > div:nth-child(n+3) {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}
