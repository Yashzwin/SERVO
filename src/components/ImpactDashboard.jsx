import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Scale, UtensilsCrossed, Leaf, DollarSign, TreePine, Car, Lightbulb, Plane, Brain, AlertTriangle, TrendingUp, Zap, X } from 'lucide-react';
import { globalStats, weeklyData, categoryData } from '../data/impactStats';
import { generateSmartInsight } from '../utils/aiEngine';
import { getDonations } from '../utils/donationStore';
import { useState, useEffect } from 'react';
import AnimatedCounter from './AnimatedCounter';
import TextReveal from './TextReveal';
import GlassCard from './GlassCard';
import liquidMotion from '../utils/liquidMotion';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      padding: '12px 16px',
      boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
      fontFamily: "var(--font-display)",
    }}>
      <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: 6, fontSize: 14, fontFamily: "var(--font-display)" }}>{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color, fontSize: 13, margin: '3px 0', fontFamily: "var(--font-display)" }}>
          {entry.name}: <strong>{entry.value.toLocaleString()}</strong>
        </p>
      ))}
    </div>
  );
};

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  if (percent < 0.08) return null;
  return (
    <text x={x} y={y} fill="#ffffff" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600} fontFamily="var(--font-display)">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function ImpactDashboard() {
  const [insight, setInsight] = useState(null);
  const [insightLoading, setInsightLoading] = useState(true);
  const [insightDismissed, setInsightDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function fetchInsight() {
      setInsightLoading(true);
      try {
        const result = await generateSmartInsight(getDonations());
        if (!cancelled) setInsight(result);
      } catch {
        // Insight failed to load — not critical
      } finally {
        if (!cancelled) setInsightLoading(false);
      }
    }
    fetchInsight();
    return () => { cancelled = true; };
  }, []);

  const heroStats = [
    { icon: Scale, value: globalStats.kgRescued, label: 'Kg Rescued', prefix: '' },
    { icon: UtensilsCrossed, value: globalStats.mealsProvided, label: 'Meals Served', prefix: '' },
    { icon: Leaf, value: globalStats.co2Prevented, label: 'Kg CO2 Prevented', prefix: '' },
    { icon: DollarSign, value: globalStats.moneyValueSaved, label: 'Food Value Saved', prefix: '$' },
  ];

  const envCards = [
    { icon: TreePine, value: globalStats.treesEquivalent, label: 'Trees planted equivalent' },
    { icon: Car, value: 1020000, label: 'Miles of driving prevented', suffix: '', displayValue: '1.02M' },
    { icon: Lightbulb, value: 2100000, label: 'Hours of lightbulb use saved', suffix: '', displayValue: '2.1M' },
    { icon: Plane, value: 112, label: 'Flights prevented' },
  ];

  return (
    <section id="impact" className="liquid-glass liquid-glass--animated" style={{
      padding: '80px 24px',
      maxWidth: 1200,
      margin: '0 auto',
      fontFamily: "var(--font-display)",
      background: '#ffffff',
      position: 'relative',
      overflow: 'hidden',
    }}>

      <div style={{ position: 'relative', zIndex: 1 }}>

      {/* Header */}
      <div
        style={{ textAlign: 'center', marginBottom: 60, position: 'relative', zIndex: 1 }}
      >
        <TextReveal
          text="The Numbers That Matter"
          as="h2"
          stagger={0.04}
          style={{
            textAlign: 'center',
            marginBottom: 12,
          }}
        />
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.3 }}
          style={{
            fontSize: 'clamp(16px, 2.5vw, 20px)',
            color: '#64748b',
            maxWidth: 600,
            margin: '0 auto',
            lineHeight: 1.6,
            fontFamily: "var(--font-display)",
          }}
        >
          Every rescue counts. Here's our collective impact.
        </motion.p>
      </div>

      {/* AI Insight Card */}
      {!insightDismissed && (insight || insightLoading) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ type: 'spring', stiffness: 100, damping: 15 }}
          style={{
            background: '#ffffff',
            border: '1px solid rgba(249,115,22,0.2)',
            borderRadius: 16,
            padding: '24px 28px',
            marginBottom: 48,
            position: 'relative',
            zIndex: 1,
            boxShadow: '0 4px 20px rgba(249,115,22,0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: 'linear-gradient(135deg, rgba(249,115,22,0.15), rgba(249,115,22,0.05))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Brain size={20} color="#F97316" />
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', fontFamily: 'var(--font-display)' }}>
                  AI Insight of the Day
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8', fontFamily: 'var(--font-display)' }}>
                  Powered by SERVO AI Analysis
                </div>
              </div>
              <span style={{
                background: 'rgba(249,115,22,0.1)',
                color: '#EA580C',
                border: '1px solid rgba(249,115,22,0.2)',
                borderRadius: 20,
                padding: '3px 10px',
                fontSize: 11,
                fontWeight: 700,
                fontFamily: 'var(--font-display)',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}>
                <Brain size={11} />
                AI Analyzed
              </span>
            </div>
            <motion.button
              onClick={() => setInsightDismissed(true)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 4 }}
            >
              <X size={16} />
            </motion.button>
          </div>

          {insightLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', color: '#94a3b8', fontSize: 14, fontFamily: 'var(--font-display)' }}>
              <div style={{ width: 18, height: 18, border: '2px solid #e2e8f0', borderTopColor: '#F97316', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              Analyzing current donation landscape...
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : insight ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
              {[
                { icon: AlertTriangle, color: '#ef4444', label: 'Bottleneck', value: insight.bottleneck },
                { icon: TrendingUp, color: '#F97316', label: 'Prediction', value: insight.predictedDemandIncrease },
                { icon: Zap, color: '#22c55e', label: 'Recommendation', value: insight.recommendation },
                { icon: Brain, color: '#3b82f6', label: 'Next Action', value: insight.suggestedAction },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    style={{
                      padding: 16,
                      borderRadius: 12,
                      background: '#f8fafc',
                      border: '1px solid #f1f5f9',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                      <Icon size={14} color={item.color} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: item.color, fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {item.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: '#334155', lineHeight: 1.5, fontFamily: 'var(--font-display)' }}>
                      {item.value}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : null}

          {insight?.urgencyAlert && !insightLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{
                marginTop: 14,
                padding: '10px 16px',
                borderRadius: 10,
                background: 'rgba(239,68,68,0.06)',
                border: '1px solid rgba(239,68,68,0.2)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                color: '#991b1b',
                fontWeight: 500,
                fontFamily: 'var(--font-display)',
              }}
            >
              <AlertTriangle size={16} color="#ef4444" />
              <strong style={{ color: '#ef4444' }}>Urgency:</strong> {insight.urgencyAlert}
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Section 1 — Hero Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 20,
        marginBottom: 72,
        position: 'relative',
        zIndex: 1,
      }}
      className="hero-stats-grid"
      >
        {heroStats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <GlassCard
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={liquidMotion.card}
              whileHover={{ y: -6, scale: 1.02 }}
              className="card"
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: '32px 20px',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
                cursor: 'default',
              }}
            >
              <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0,
                height: 3,
                background: 'linear-gradient(90deg, #F97316, #FB923C)',
              }} />
              <div style={{
                width: 48, height: 48,
                borderRadius: 12,
                background: 'rgba(249, 115, 22, 0.08)',
                border: '1px solid rgba(249, 115, 22, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 14px',
              }}>
                <Icon size={24} color="#F97316" />
              </div>
              <div style={{
                fontSize: 'clamp(28px, 3.5vw, 40px)',
                fontWeight: 800,
                color: '#0f172a',
                lineHeight: 1.1,
                marginBottom: 8,
                fontFamily: "var(--font-display)",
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
                color: '#64748b',
                fontWeight: 500,
                letterSpacing: '0.3px',
                fontFamily: "var(--font-display)",
              }}>
                {stat.label}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Section 2 — Charts */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 24,
        marginBottom: 72,
        position: 'relative',
        zIndex: 1,
      }}
      className="charts-grid"
      >
        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 80, damping: 14 }}
          className="card"
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 28,
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}
        >
          <h3 style={{
            fontSize: 20,
            fontWeight: 700,
            color: '#0f172a',
            margin: '0 0 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontFamily: "var(--font-display)",
          }}>
            Rescues This Week
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData} barGap={4}>
              <XAxis dataKey="day" stroke="#e2e8f0" tick={{ fontSize: 13, fill: '#64748b', fontFamily: "var(--font-display)" }} />
              <YAxis stroke="#e2e8f0" tick={{ fontSize: 12, fill: '#94a3b8', fontFamily: "var(--font-display)" }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 13, color: '#64748b', paddingTop: 8, fontFamily: "var(--font-display)" }} />
              <Bar dataKey="kg" fill="#F97316" name="Kg Rescued" radius={[4, 4, 0, 0]} />
              <Bar dataKey="meals" fill="#FB923C" name="Meals" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 80, damping: 14, delay: 0.15 }}
          className="card"
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 28,
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}
        >
          <h3 style={{
            fontSize: 20,
            fontWeight: 700,
            color: '#0f172a',
            margin: '0 0 20px',
            fontFamily: "var(--font-display)",
          }}>
            Food Categories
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
                stroke="#ffffff"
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
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontFamily: "var(--font-display)" }}>
                <div style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: cat.color, flexShrink: 0,
                }} />
                <span style={{ color: '#64748b' }}>{cat.name}</span>
                <span style={{ color: '#0f172a', fontWeight: 600 }}>{cat.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Section 3 — Environmental Equivalents */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 80, damping: 14 }}
        style={{ position: 'relative', zIndex: 1 }}
      >
        <h3 style={{
          fontSize: 22,
          fontWeight: 700,
          color: '#0f172a',
          textAlign: 'center',
          margin: '0 0 32px',
          fontFamily: "var(--font-display)",
        }}>
          What Our Impact Looks Like
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 20,
        }}
        className="env-grid"
        >
          {envCards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 80, damping: 14, delay: i * 0.12 }}
                className="card"
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: '28px 16px',
                  textAlign: 'center',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.04)',
                  animation: `float-subtle 4s ease-in-out infinite`,
                  animationDelay: `${i * 0.5}s`,
                  cursor: 'default',
                }}
              >
                <div style={{
                  width: 56, height: 56,
                  borderRadius: 14,
                  background: 'rgba(249, 115, 22, 0.08)',
                  border: '1px solid rgba(249, 115, 22, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                }}>
                  <Icon size={28} color="#F97316" />
                </div>
                <div style={{
                  fontSize: 'clamp(26px, 3vw, 34px)',
                  fontWeight: 800,
                  color: '#0f172a',
                  lineHeight: 1.1,
                  marginBottom: 10,
                  fontFamily: "var(--font-display)",
                }}>
                  {card.displayValue ? (
                    <span>{card.displayValue}</span>
                  ) : (
                    <AnimatedCounter value={card.value} duration={2.5} suffix={card.suffix || ''} />
                  )}
                </div>
                <div style={{
                  fontSize: 14,
                  color: '#64748b',
                  fontWeight: 500,
                  fontFamily: "var(--font-display)",
                }}>
                  {card.label}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Responsive styles + float-subtle animation */}
      <style>{`
        @keyframes float-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
      </div>
    </section>
  );
}
