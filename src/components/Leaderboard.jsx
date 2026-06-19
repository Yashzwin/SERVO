import { motion } from 'framer-motion';
import { Trophy, ArrowRight, Award, Scale as ScaleIcon, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { leaderboard as defaultLeaderboard } from '../data/impactStats';
import TextReveal from './TextReveal';
import { useState, useEffect } from 'react';
import { getUserProfile, getPhone, isProfileComplete } from '../utils/userProfile';
import { getStats, onStatsChange } from '../utils/appStore';
import { getDeviceId } from '../utils/deviceId';
import liquidMotion from '../utils/liquidMotion';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../utils/firebase';

function RankMedal({ rank, size = 32 }) {
  const configs = {
    1: { bg: 'linear-gradient(135deg, #ffd700, #ffaa00)', label: '1', color: '#333' },
    2: { bg: 'linear-gradient(135deg, #c0c0c0, #e8e8e8)', label: '2', color: '#333' },
    3: { bg: 'linear-gradient(135deg, #cd7f32, #a0522d)', label: '3', color: '#fff' },
  };
  if (!configs[rank]) return <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)' }}>#{rank}</span>;
  const c = configs[rank];
  return (
    <motion.span
      initial={{ scale: 0, rotate: -20 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 300, damping: 15, delay: rank * 0.08 }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: '50%',
        background: c.bg,
        fontSize: size * 0.4,
        fontWeight: 700,
        color: c.color,
        fontFamily: 'var(--font-display)',
      }}
    >
      {c.label}
    </motion.span>
  );
}

export default function Leaderboard() {
  const navigate = useNavigate();
  const [userStats, setUserStats] = useState(() => getStats());
  const [realUsers, setRealUsers] = useState([]);
  const profile = getUserProfile();
  const myDeviceId = getDeviceId(); // matches Firestore stats doc ID

  // Listen to real user stats from Firestore
  useEffect(() => {
    const statsRef = collection(db, 'stats');
    const q = query(statsRef, orderBy('rescues', 'desc'), limit(20));
    const unsub = onSnapshot(q, (snapshot) => {
      const users = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          name: doc.id === myDeviceId ? (profile?.name || 'You') : (data.name || 'Anonymous'),
          rescues: data.rescues || 0,
          kg: data.kg || 0,
          badge: data.rescues >= 500 ? 'Legend' : data.rescues >= 200 ? 'Hero' : data.rescues >= 100 ? 'Star' : data.rescues >= 50 ? 'Active' : 'New',
          isYou: doc.id === myDeviceId,
        };
      });
      setRealUsers(users);
    }, () => {});
    return unsub;
  }, [profile?.name, profile?.phone, myDeviceId]);

  // Only show "You" in leaderboard if logged in
  const loggedIn = isProfileComplete();

  // Build dynamic leaderboard with "You" inserted at correct position (only if logged in)
  const leaderboardWithYou = defaultLeaderboard
    .filter(e => !e.isYou)
    .map(e => ({ ...e }));

  if (loggedIn) {
    const youEntry = {
      rank: 0,
      name: profile?.name || 'You',
      city: profile?.city || 'Your City',
      rescues: userStats.rescues,
      kg: userStats.kg,
      badge: userStats.rescues >= 500 ? 'Legend' : userStats.rescues >= 200 ? 'Hero' : userStats.rescues >= 100 ? 'Star' : userStats.rescues >= 50 ? 'Active' : 'Starter',
      isYou: true,
    };
    // Insert "You" at correct position based on rescues
    leaderboardWithYou.push(youEntry);
  }
  leaderboardWithYou.sort((a, b) => b.rescues - a.rescues);
  const rankedLeaderboard = leaderboardWithYou.map((entry, i) => ({
    ...entry,
    rank: i + 1,
  }));
  return (
    <section id="leaderboard" className="liquid-glass liquid-glass--animated" style={{ padding: '100px 0', background: 'var(--bg-card)', position: 'relative', overflow: 'hidden' }}>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 250, damping: 15, delay: 0.1 }}
            >
              <Trophy size={28} style={{ color: '#F97316' }} />
            </motion.div>
            <TextReveal
              text="Top Rescuers"
              as="h2"
              stagger={0.05}
              delay={0.15}
              style={{
                fontSize: '2.2rem',
                fontWeight: 700,
                color: '#0f172a',
                margin: 0,
                letterSpacing: '-0.02em',
                fontFamily: 'var(--font-display)',
              }}
            />
          </div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 100, damping: 15, delay: 0.35 }}
            style={{
              fontSize: '1.1rem',
              color: '#64748b',
              maxWidth: 480,
              margin: '0 auto',
              lineHeight: 1.6,
              fontFamily: 'var(--font-display)',
            }}
          >
            Who's saving the most? Climb the ranks!
          </motion.p>
        </div>

        {/* Your Stats Card — only when logged in */}
        {loggedIn && (<motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 100, damping: 15 }}
          style={{
            background: 'linear-gradient(135deg, #fff7ed, #ffffff)',
            border: '1px solid rgba(249,115,22,0.2)',
            borderRadius: 16,
            padding: '24px 28px',
            marginBottom: 24,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
            boxShadow: '0 4px 16px rgba(249,115,22,0.08)',
          }}
          className="liquid-glass liquid-glass--hoverable your-stats-grid"
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 6 }}>
              <Trophy size={16} color="#F97316" />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#F97316', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'var(--font-display)' }}>
                Your Rank ({profile?.city || 'Your City'})
              </span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', fontFamily: 'var(--font-display)' }}>
              #{rankedLeaderboard.find(e => e.isYou)?.rank || '—'}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 6 }}>
              <Award size={16} color="#22c55e" />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#22c55e', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'var(--font-display)' }}>
                Rescues
              </span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', fontFamily: 'var(--font-display)' }}>
              {userStats.rescues}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 6 }}>
              <ScaleIcon size={16} color="#3b82f6" />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'var(--font-display)' }}>
                Kg Saved
              </span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', fontFamily: 'var(--font-display)' }}>
              {userStats.kg.toLocaleString()}
            </div>
          </div>
          <style>{`
            @media (max-width: 600px) { .your-stats-grid { grid-template-columns: 1fr !important; } }
          `}</style>
        </motion.div>)}

        {/* Community Rankings — real users from Firestore */}
        {realUsers.length > 0 && (
          <div style={{ marginBottom: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Users size={18} color="#F97316" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: 0, fontFamily: 'var(--font-display)' }}>
                Community Rankings
              </h3>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 90, damping: 15, delay: 0.1 }}
              className="liquid-glass"
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div style={{
                display: 'grid',
                gridTemplateColumns: '60px 1fr 100px 120px',
                padding: '14px 24px',
                background: '#f8fafc',
                borderBottom: '1px solid #e2e8f0',
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#94a3b8',
                fontFamily: 'var(--font-display)',
              }}
              className="lb-header"
              >
                <div>Rank</div>
                <div>Rescuer</div>
                <div>Rescues</div>
                <div>Saved</div>
              </div>

              {realUsers.map((entry, i) => (
                <motion.div
                  key={entry.id || i}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    type: 'spring',
                    stiffness: liquidMotion.card.stiffness,
                    damping: liquidMotion.card.damping,
                    mass: liquidMotion.card.mass,
                    delay: i * 0.06,
                  }}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '60px 1fr 100px 120px',
                    padding: '13px 24px',
                    borderBottom: i < realUsers.length - 1 ? '1px solid #f1f5f9' : 'none',
                    background: entry.isYou
                      ? 'rgba(249, 115, 22, 0.04)'
                      : i % 2 === 0
                        ? '#ffffff'
                        : '#f8fafc',
                    borderLeft: entry.isYou ? '3px solid #F97316' : '3px solid transparent',
                    alignItems: 'center',
                    fontSize: 14,
                    fontFamily: 'var(--font-display)',
                    transition: 'background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
                    ...(entry.isYou && { animation: 'pulse-glow-orange 3s ease-in-out infinite' }),
                  }}
                  className="lb-row"
                >
                  <div style={{
                    fontWeight: 700,
                    color: i < 3 ? '#F97316' : '#94a3b8',
                    fontSize: i < 3 ? 16 : 14,
                    display: 'flex',
                    alignItems: 'center',
                  }}>
                    {i < 3 ? (
                      <RankMedal rank={i + 1} />
                    ) : (
                      `#${i + 1}`
                    )}
                  </div>
                  <div style={{
                    fontWeight: entry.isYou ? 700 : 600,
                    color: '#0f172a',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}>
                    {entry.name}
                    {entry.isYou && (
                      <motion.span
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.5 }}
                        style={{
                          fontSize: 10,
                          background: '#F97316',
                          color: '#fff',
                          padding: '2px 8px',
                          borderRadius: 8,
                          fontWeight: 700,
                          letterSpacing: '0.05em',
                        }}
                      >
                        YOU
                      </motion.span>
                    )}
                  </div>
                  <div style={{ color: '#0f172a', fontWeight: 600 }}>{entry.rescues}</div>
                  <div style={{ color: '#0f172a', fontWeight: 600 }}>
                    {entry.kg?.toLocaleString()} kg
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        )}

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 90, damping: 15, delay: 0.1 }}
          className="liquid-glass"
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 16,
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          {/* Table Header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '60px 1fr 120px 100px 120px 100px',
            padding: '14px 24px',
            background: '#f8fafc',
            borderBottom: '1px solid #e2e8f0',
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#94a3b8',
            fontFamily: 'var(--font-display)',
          }}
          className="lb-header"
          >
            <div>Rank</div>
            <div>Rescuer</div>
            <div>City</div>
            <div>Rescues</div>
            <div>Saved</div>
            <div>Badge</div>
          </div>

          {/* Table Rows */}
          {rankedLeaderboard.map((entry, i) => (
            <motion.div
              key={entry.rank}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{
                type: 'spring',
                stiffness: liquidMotion.card.stiffness,
                damping: liquidMotion.card.damping,
                mass: liquidMotion.card.mass,
                delay: i * 0.06,
              }}
              style={{
                display: 'grid',
                gridTemplateColumns: '60px 1fr 120px 100px 120px 100px',
                padding: '13px 24px',
                borderBottom: i < rankedLeaderboard.length - 1 ? '1px solid #f1f5f9' : 'none',
                background: entry.isYou
                  ? 'rgba(249, 115, 22, 0.04)'
                  : i % 2 === 0
                    ? '#ffffff'
                    : '#f8fafc',
                borderLeft: entry.isYou ? '3px solid #F97316' : '3px solid transparent',
                alignItems: 'center',
                fontSize: 14,
                fontFamily: 'var(--font-display)',
                transition: 'background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
                ...(entry.isYou && { animation: 'pulse-glow-orange 3s ease-in-out infinite' }),
              }}
              className="lb-row"
            >
              <div style={{
                fontWeight: 700,
                color: entry.rank <= 3 ? '#F97316' : '#94a3b8',
                fontSize: entry.rank <= 3 ? 16 : 14,
                display: 'flex',
                alignItems: 'center',
              }}>
                {entry.rank <= 3 ? (
                  <RankMedal rank={entry.rank} />
                ) : (
                  `#${entry.rank}`
                )}
              </div>
              <div style={{
                fontWeight: entry.isYou ? 700 : 600,
                color: '#0f172a',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                {entry.name}
                {entry.isYou && (
                  <motion.span
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.5 }}
                    style={{
                      fontSize: 10,
                      background: '#F97316',
                      color: '#fff',
                      padding: '2px 8px',
                      borderRadius: 8,
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                    }}
                  >
                    YOU
                  </motion.span>
                )}
              </div>
              <div style={{ color: '#64748b' }}>{entry.city}</div>
              <div style={{ color: '#0f172a', fontWeight: 600 }}>{entry.rescues}</div>
              <div style={{ color: '#0f172a', fontWeight: 600 }}>
                {entry.kg?.toLocaleString()} kg
              </div>
              <div style={{ fontSize: 13, color: '#64748b' }}>{entry.badge}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 100, damping: 15, delay: 0.2 }}
          style={{ textAlign: 'center', marginTop: 40 }}
        >
          <p style={{
            fontSize: '0.95rem',
            color: '#94a3b8',
            marginBottom: 16,
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
          }}>
            Every rescue earns you points. Start rescuing now!
          </p>
          <motion.button
            onClick={() => navigate('/scanner')}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={liquidMotion.button}
            style={{
              padding: '13px 32px',
              fontSize: '0.95rem',
              fontWeight: 600,
              borderRadius: 12,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'linear-gradient(135deg, #F97316, #EA580C)',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--font-display)',
              boxShadow: '0 4px 16px rgba(249, 115, 22, 0.25)',
            }}
          >
            Start Rescuing
            <ArrowRight size={16} />
          </motion.button>
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .lb-header {
            grid-template-columns: 44px 1fr 80px 70px !important;
            padding: 12px 16px !important;
            font-size: 10px !important;
          }
          .lb-header > div:nth-child(5),
          .lb-header > div:nth-child(6) { display: none !important; }
          .lb-row {
            grid-template-columns: 44px 1fr 80px 70px !important;
            padding: 12px 16px !important;
            font-size: 13px !important;
          }
          .lb-row > div:nth-child(5),
          .lb-row > div:nth-child(6) { display: none !important; }
        }
        @media (max-width: 480px) {
          .lb-header {
            grid-template-columns: 40px 1fr 70px !important;
            padding: 10px 12px !important;
          }
          .lb-header > div:nth-child(4),
          .lb-header > div:nth-child(5),
          .lb-header > div:nth-child(6) { display: none !important; }
          .lb-row {
            grid-template-columns: 40px 1fr 70px !important;
            padding: 10px 12px !important;
          }
          .lb-row > div:nth-child(4),
          .lb-row > div:nth-child(5),
          .lb-row > div:nth-child(6) { display: none !important; }
        }
      `}</style>
    </section>
  );
}
