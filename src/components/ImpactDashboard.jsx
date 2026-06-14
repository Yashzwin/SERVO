import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { globalStats, weeklyData, categoryData } from '../data/impactStats';
import AnimatedCounter from './AnimatedCounter';

const liveFeedActivities = [
  { id: 1, emoji: '🍛', text: 'Delhi — Ananya rescued 18kg → 45 meals saved', time: '2m ago' },
  { id: 2, emoji: '🥦', text: 'Mumbai — Robin Hood Army picked up 32kg from Andheri Market', time: '5m ago' },
  { id: 3, emoji: '🍞', text: 'Pune — Greenleaf Cafe daily bread rescue: 12kg', time: '8m ago' },
  { id: 4, emoji: '🥘', text: 'Chennai — Rahul rescued 25kg of sambar & rice', time: '11m ago' },
  { id: 5, emoji: '🍱', text: 'Kolkata — ISKCON distributed 40kg to children shelter', time: '14m ago' },
  { id: 6, emoji: '🥗', text: 'Bangalore — Priya saved 15kg of fresh salads', time: '17m ago' },
  { id: 7, emoji: '🍚', text: 'Delhi — Student Welfare Club rescued 11kg from DU canteen', time: '20m ago' },
  { id: 8, emoji: '🍲', text: 'Mumbai — Corporate rescue: 55kg from Bandra office park', time: '23m ago' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div style={{
      background: '#111814',
      border: '1px solid #166534',
      borderRadius: '10px',
      padding: '12px 16px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    }}>
      <p style={{ color: '#f0fdf4', fontWeight: 600, marginBottom: 6, fontSize: 14 }}>{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color, fontSize: 13, margin: '3px 0' }}>
          {entry.name}: <strong>{entry.value.toLocaleString('en-IN')}</strong>
        </p>
      ))}
    </div>
  );
};

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  if (percent < 0.08) return null;
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function ImpactDashboard() {
  const [feedItems, setFeedItems] = useState(liveFeedActivities.slice(0, 6));

  useEffect(() => {
    const interval = setInterval(() => {
      setFeedItems(prev => {
        const rotated = [...prev.slice(1)];
        const nextIdx = liveFeedActivities.indexOf(prev[prev.length - 1]);
        const newIdx = (nextIdx + 1) % liveFeedActivities.length;
        rotated.push(liveFeedActivities[newIdx]);
        return rotated;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const heroStats = [
    { emoji: '🥩', value: globalStats.kgRescued, label: 'Kg Rescued', suffix: '', prefix: '' },
    { emoji: '🍽️', value: globalStats.mealsProvided, label: 'Meals Served', suffix: '', prefix: '' },
    { emoji: '🌍', value: globalStats.co2Prevented, label: 'Kg CO₂ Prevented', suffix: '', prefix: '' },
    { emoji: '💰', value: 25.4, label: 'Crores Saved', suffix: ' Cr', prefix: '₹' },
  ];

  const envCards = [
    { emoji: '🌳', value: globalStats.treesEquivalent, label: 'Trees planted equivalent' },
    { emoji: '🚗', value: 1020000, label: 'km of driving prevented', suffix: '', displayValue: '1.02M' },
    { emoji: '💡', value: 2100000, label: 'Hours of lightbulb use saved', suffix: '', displayValue: '2.1M' },
    { emoji: '✈️', value: 112, label: 'Flights prevented' },
  ];

  return (
    <section id="impact" style={{
      padding: '80px 24px',
      maxWidth: 1200,
      margin: '0 auto',
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        style={{ textAlign: 'center', marginBottom: 60 }}
      >
        <h2 style={{
          fontSize: 'clamp(28px, 5vw, 42px)',
          fontWeight: 800,
          color: '#f0fdf4',
          margin: '0 0 12px',
          letterSpacing: '-0.5px',
        }}>
          📊 The Numbers That Matter
        </h2>
        <p style={{
          fontSize: 'clamp(16px, 2.5vw, 20px)',
          color: '#86efac',
          maxWidth: 600,
          margin: '0 auto',
          lineHeight: 1.6,
        }}>
          Every rescue counts. Here's our collective impact.
        </p>
      </motion.div>

      {/* Section 1 — Hero Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 20,
        marginBottom: 72,
      }}
      className="hero-stats-grid"
      >
        {heroStats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.12 }}
            className="card"
            style={{
              background: '#111814',
              border: '1px solid #166534',
              borderRadius: 16,
              padding: '32px 20px',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(22,163,74,0.15)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0,
              height: 3,
              background: 'linear-gradient(90deg, #16a34a, #22c55e)',
            }} />
            <div style={{ fontSize: 44, marginBottom: 12 }}>{stat.emoji}</div>
            <div style={{
              fontSize: 'clamp(28px, 3.5vw, 40px)',
              fontWeight: 800,
              color: '#f0fdf4',
              lineHeight: 1.1,
              marginBottom: 8,
              fontFamily: "'Inter', sans-serif",
            }}>
              <AnimatedCounter
                value={stat.value}
                duration={2.5}
                suffix={stat.suffix || ''}
                prefix={stat.prefix || ''}
              />
            </div>
            <div style={{
              fontSize: 14,
              color: '#86efac',
              fontWeight: 500,
              letterSpacing: '0.3px',
            }}>
              {stat.label}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Section 2 — Charts */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 24,
        marginBottom: 72,
      }}
      className="charts-grid"
      >
        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="card"
          style={{
            background: '#111814',
            border: '1px solid #166534',
            borderRadius: 16,
            padding: 28,
          }}
        >
          <h3 style={{
            fontSize: 20,
            fontWeight: 700,
            color: '#f0fdf4',
            margin: '0 0 20px',
          }}>
            📈 Rescues This Week
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData} barGap={4}>
              <XAxis dataKey="day" stroke="#86efac" tick={{ fontSize: 13, fill: '#86efac' }} />
              <YAxis stroke="#86efac" tick={{ fontSize: 12, fill: '#86efac' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 13, color: '#86efac', paddingTop: 8 }} />
              <Bar dataKey="kg" fill="#22c55e" name="Kg Rescued" radius={[4, 4, 0, 0]} />
              <Bar dataKey="meals" fill="#f97316" name="Meals" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="card"
          style={{
            background: '#111814',
            border: '1px solid #166534',
            borderRadius: 16,
            padding: 28,
          }}
        >
          <h3 style={{
            fontSize: 20,
            fontWeight: 700,
            color: '#f0fdf4',
            margin: '0 0 20px',
          }}>
            🍕 Food Categories
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={50}
                labelLine={false}
                label={renderCustomLabel}
                strokeWidth={2}
                stroke="#0a0f0d"
              >
                {categoryData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '8px 18px',
            marginTop: 8,
          }}>
            {categoryData.map((cat, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                <div style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: cat.color, flexShrink: 0,
                }} />
                <span style={{ color: '#86efac' }}>{cat.name}</span>
                <span style={{ color: '#f0fdf4', fontWeight: 600 }}>{cat.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Section 3 — Live Activity Feed */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="card"
        style={{
          background: '#111814',
          border: '1px solid #166534',
          borderRadius: 16,
          padding: 28,
          marginBottom: 72,
          overflow: 'hidden',
        }}
      >
        <h3 style={{
          fontSize: 20,
          fontWeight: 700,
          color: '#f0fdf4',
          margin: '0 0 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <span style={{
            display: 'inline-block',
            width: 10, height: 10, borderRadius: '50%',
            background: '#ef4444',
            animation: 'pulse-live 1.5s ease-in-out infinite',
          }} />
          🔴 LIVE — Rescues Happening Now
        </h3>
        <style>{`
          @keyframes pulse-live {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(1.3); }
          }
        `}</style>
        <div style={{
          maxHeight: 320,
          overflow: 'hidden',
          position: 'relative',
        }}>
          <AnimatePresence mode="popLayout">
            {feedItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: 60, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -60, scale: 0.95 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '14px 16px',
                  borderBottom: '1px solid rgba(22,101,52,0.3)',
                  borderRadius: 10,
                  marginBottom: 4,
                  background: 'rgba(22,163,74,0.04)',
                }}
              >
                <span style={{ fontSize: 28, flexShrink: 0 }}>{item.emoji}</span>
                <span style={{
                  flex: 1,
                  color: '#f0fdf4',
                  fontSize: 15,
                  lineHeight: 1.5,
                }}>
                  {item.text}
                </span>
                <span style={{
                  color: '#4ade80',
                  fontSize: 13,
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}>
                  {item.time}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Section 4 — Environmental Equivalents */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h3 style={{
          fontSize: 22,
          fontWeight: 700,
          color: '#f0fdf4',
          textAlign: 'center',
          margin: '0 0 32px',
        }}>
          🌍 What Our Impact Looks Like
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 20,
        }}
        className="env-grid"
        >
          {envCards.map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="card"
              style={{
                background: '#111814',
                border: '1px solid #166534',
                borderRadius: 16,
                padding: '28px 16px',
                textAlign: 'center',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(22,163,74,0.12)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ fontSize: 44, marginBottom: 14 }}>{card.emoji}</div>
              <div style={{
                fontSize: 'clamp(26px, 3vw, 34px)',
                fontWeight: 800,
                color: '#f0fdf4',
                lineHeight: 1.1,
                marginBottom: 10,
                fontFamily: "'Inter', sans-serif",
              }}>
                {card.displayValue ? (
                  <span>{card.displayValue}</span>
                ) : (
                  <AnimatedCounter value={card.value} duration={2.5} suffix={card.suffix || ''} />
                )}
              </div>
              <div style={{
                fontSize: 14,
                color: '#86efac',
                fontWeight: 500,
              }}>
                {card.label}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 900px) {
          .hero-stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .charts-grid { grid-template-columns: 1fr !important; }
          .env-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 500px) {
          .hero-stats-grid { grid-template-columns: 1fr !important; }
          .env-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
