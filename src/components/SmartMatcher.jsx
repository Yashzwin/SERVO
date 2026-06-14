import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Phone, MapPin, Clock, Users, Leaf, Truck, ChevronRight, Loader2, AlertTriangle, Star, ArrowRight, Navigation } from 'lucide-react';
import { findBestMatches } from '../utils/aiEngine';
import mockRecipients from '../data/mockRecipients';

/* ------------------------------------------------------------------ */
/*  Scoped CSS                                                         */
/* ------------------------------------------------------------------ */

const scopedCSS = `
  .matcher-section { padding: 80px 0; }
  .matcher-wrapper { max-width: 1200px; margin: 0 auto; padding: 0 20px; }

  .matcher-flex { display: flex; gap: 24px; align-items: flex-start; }
  .matcher-form-col { flex: 1; max-width: 480px; }
  .matcher-results-col { flex: 1; min-width: 0; }

  .matcher-card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 28px;
  }
  .matcher-card h3 {
    font-size: 20px;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .form-group { margin-bottom: 20px; }
  .form-label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-secondary);
    margin-bottom: 8px;
  }
  .form-select {
    width: 100%;
    background: var(--bg-card);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 12px 16px;
    font-size: 15px;
    font-family: inherit;
    appearance: none;
    cursor: pointer;
    outline: none;
    transition: border-color 0.3s ease;
  }
  .form-select:focus {
    border-color: var(--primary-light);
    box-shadow: 0 0 0 3px rgba(34,197,94,0.1);
  }

  .form-input {
    width: 100%;
    background: var(--bg-card);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 12px 16px;
    font-size: 15px;
    font-family: inherit;
    outline: none;
    transition: border-color 0.3s ease;
  }
  .form-input:focus {
    border-color: var(--primary-light);
    box-shadow: 0 0 0 3px rgba(34,197,94,0.1);
  }
  .form-input::placeholder { color: var(--text-muted); opacity: 0.5; }

  .range-wrapper {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .range-input {
    flex: 1;
    -webkit-appearance: none;
    appearance: none;
    height: 6px;
    background: var(--border);
    border-radius: 3px;
    outline: none;
  }
  .range-input::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--primary);
    cursor: pointer;
    border: 2px solid var(--bg-card);
    box-shadow: 0 0 8px rgba(22,163,74,0.4);
  }
  .range-input::-moz-range-thumb {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--primary);
    cursor: pointer;
    border: 2px solid var(--bg-card);
  }
  .range-value {
    min-width: 50px;
    text-align: center;
    font-size: 16px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 8px;
    background: rgba(255,255,255,0.05);
  }

  .checkbox-group { display: flex; flex-wrap: wrap; gap: 10px; }
  .checkbox-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--bg-card);
    cursor: pointer;
    transition: all 0.25s ease;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-secondary);
    user-select: none;
  }
  .checkbox-item:hover { border-color: var(--primary); }
  .checkbox-item.checked {
    background: rgba(22,163,74,0.15);
    border-color: var(--primary);
    color: var(--primary-light);
  }
  .checkbox-item input { display: none; }

  .find-btn {
    width: 100%;
    background: linear-gradient(135deg, var(--accent), var(--accent-light));
    color: #fff;
    border: none;
    padding: 16px 32px;
    border-radius: 14px;
    font-size: 17px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 8px;
  }
  .find-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(249,115,22,0.4);
  }
  .find-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; box-shadow: none; }

  .spinner {
    animation: spin 1s linear infinite;
    display: inline-flex;
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  /* Results */
  .results-placeholder {
    text-align: center;
    padding: 60px 24px;
    color: var(--text-muted);
    opacity: 0.5;
  }
  .results-placeholder-icon { font-size: 48px; margin-bottom: 16px; }

  .match-card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 24px;
    margin-bottom: 16px;
    transition: all 0.3s ease;
  }
  .match-card:hover {
    border-color: var(--primary-light);
    box-shadow: 0 0 24px rgba(34,197,94,0.12);
  }

  .match-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; flex-wrap: wrap; gap: 10px; }
  .match-name { font-size: 18px; font-weight: 700; color: var(--text-primary); }
  .match-type-badge {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    background: rgba(34,197,94,0.15);
    color: var(--primary-light);
    border: 1px solid rgba(34,197,94,0.3);
  }

  .score-circle {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    border: 6px solid;
    margin: 0 auto 12px;
    position: relative;
  }
  .score-number { font-size: 26px; font-weight: 800; line-height: 1; }
  .score-label { font-size: 11px; color: var(--text-muted); margin-top: 2px; }
  .score-text { text-align: center; font-size: 13px; color: var(--text-muted); margin-bottom: 12px; }

  .match-reason {
    font-size: 14px;
    color: var(--text-secondary);
    line-height: 1.6;
    margin-bottom: 12px;
  }

  .match-meta {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }
  .match-meta-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: var(--text-muted);
  }

  .urgent-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(239,68,68,0.15);
    color: #ef4444;
    border: 1px solid rgba(239,68,68,0.3);
    border-radius: 8px;
    padding: 6px 14px;
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 12px;
    animation: urgent-pulse 1.5s ease-in-out infinite;
  }
  @keyframes urgent-pulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0); }
    50% { box-shadow: 0 0 16px 2px rgba(239,68,68,0.25); }
  }

  .match-advice {
    font-size: 13px;
    color: var(--text-muted);
    font-style: italic;
    margin-bottom: 14px;
    line-height: 1.5;
  }

  .match-actions { display: flex; gap: 10px; flex-wrap: wrap; }
  .match-btn-contact {
    background: linear-gradient(135deg, var(--primary), var(--primary-light));
    color: #fff;
    border: none;
    padding: 10px 20px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.25s ease;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .match-btn-contact:hover { box-shadow: 0 6px 20px rgba(34,197,94,0.4); transform: translateY(-1px); }
  .match-btn-directions {
    background: transparent;
    color: var(--text-secondary);
    border: 1px solid var(--border);
    padding: 10px 20px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: all 0.25s ease;
    text-decoration: none;
  }
  .match-btn-directions:hover { border-color: var(--primary); color: var(--primary-light); }

  .overall-insight {
    margin-top: 24px;
    padding: 20px;
    background: rgba(34,197,94,0.06);
    border: 1px solid rgba(34,197,94,0.2);
    border-radius: 14px;
  }
  .overall-insight-label {
    font-size: 14px;
    font-weight: 700;
    color: var(--primary-light);
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .overall-insight-text {
    font-size: 14px;
    color: var(--text-secondary);
    line-height: 1.6;
    font-style: italic;
  }

  .loading-overlay {
    text-align: center;
    padding: 60px 24px;
    color: var(--text-primary);
  }
  .loading-dots { display: flex; justify-content: center; gap: 6px; margin-top: 16px; }
  .loading-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--primary-light);
    animation: dot-bounce 1.2s ease-in-out infinite;
  }
  .loading-dot:nth-child(2) { animation-delay: 0.15s; }
  .loading-dot:nth-child(3) { animation-delay: 0.3s; }
  @keyframes dot-bounce {
    0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
    40% { transform: scale(1); opacity: 1; }
  }

  @media (max-width: 900px) {
    .matcher-flex { flex-direction: column; }
    .matcher-form-col { max-width: 100%; }
  }
`;

/* ------------------------------------------------------------------ */
/*  Food type options                                                  */
/* ------------------------------------------------------------------ */

const FOOD_TYPES = [
  { value: 'cooked', label: '🍛 Cooked Meals', category: 'cooked' },
  { value: 'raw', label: '🥦 Fresh Produce', category: 'raw' },
  { value: 'packaged', label: '🍞 Bakery', category: 'packaged' },
  { value: 'packaged2', label: '📦 Packaged', category: 'packaged' },
  { value: 'dairy', label: '🥛 Dairy', category: 'cooked' },
];

const SPECIAL_REQUIREMENTS = [
  { key: 'vegetarian', label: '🥬 Vegetarian' },
  { key: 'halal', label: '🍖 Halal' },
  { key: 'nuts', label: '🥜 Contains Nuts' },
  { key: 'refrigeration', label: '❄️ Needs Refrigeration' },
];

/* ------------------------------------------------------------------ */
/*  Score color                                                        */
/* ------------------------------------------------------------------ */

function getScoreColor(score) {
  if (score >= 90) return '#22c55e';
  if (score >= 70) return '#eab308';
  return '#f97316';
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function SmartMatcher() {
  const [foodType, setFoodType] = useState('cooked');
  const [quantity, setQuantity] = useState(10);
  const [location, setLocation] = useState('');
  const [expiryHours, setExpiryHours] = useState(12);
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  /* Toggle requirement */
  const toggleRequirement = (key) => {
    setRequirements((prev) =>
      prev.includes(key) ? prev.filter((r) => r !== key) : [...prev, key]
    );
  };

  /* Handle submit */
  const handleSubmit = async () => {
    setLoading(true);
    setResults(null);

    const donation = {
      id: 'D-FORM',
      donor: 'You',
      type: FOOD_TYPES.find((f) => f.value === foodType)?.label || 'Cooked Meals',
      category: FOOD_TYPES.find((f) => f.value === foodType)?.category || 'cooked',
      quantity: `${quantity} portions`,
      kg: quantity * 0.4,
      expiresIn: `${expiryHours}hrs`,
      expiryStatus: expiryHours < 6 ? 'critical' : expiryHours < 24 ? 'expiring' : 'fresh',
      lat: 28.6139 + (Math.random() - 0.5) * 0.1,
      lng: 77.209 + (Math.random() - 0.5) * 0.1,
      location: location || 'New Delhi',
      description: `Food donation: ${quantity} portions of ${foodType} food, expires in ${expiryHours} hours. Location: ${location || 'New Delhi'}. Requirements: ${requirements.join(', ') || 'none'}.`,
    };

    try {
      const matchResults = await findBestMatches(donation, mockRecipients);
      setResults(matchResults);
    } catch (err) {
      console.error('Matching failed:', err);
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  /* Expiry color */
  const expiryColor = expiryHours < 6 ? '#ef4444' : expiryHours < 24 ? '#f97316' : '#22c55e';

  return (
    <>
      <style>{scopedCSS}</style>

      <section id="match" className="matcher-section">
        <div className="matcher-wrapper">
          {/* Header */}
          <h2 className="section-title">🤝 Smart Rescue Matcher</h2>
          <p className="section-subtitle">AI Finds the Perfect Match in Seconds</p>

          <div className="matcher-flex">
            {/* Left Column — Form */}
            <div className="matcher-form-col">
              <div className="matcher-card">
                <h3>📝 Your Donation Details</h3>

                {/* Food Type */}
                <div className="form-group">
                  <label className="form-label">Food Type</label>
                  <select
                    className="form-select"
                    value={foodType}
                    onChange={(e) => setFoodType(e.target.value)}
                  >
                    {FOOD_TYPES.map((ft) => (
                      <option key={ft.value} value={ft.value}>
                        {ft.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity */}
                <div className="form-group">
                  <label className="form-label">Quantity (portions)</label>
                  <input
                    type="number"
                    className="form-input"
                    min={1}
                    max={500}
                    step={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  />
                </div>

                {/* Location */}
                <div className="form-group">
                  <label className="form-label">Pickup Location</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Connaught Place, New Delhi"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>

                {/* Expiry Hours */}
                <div className="form-group">
                  <label className="form-label">
                    Hours Until Expiry: <span style={{ color: expiryColor, fontWeight: 700 }}>{expiryHours}h</span>
                  </label>
                  <div className="range-wrapper">
                    <input
                      type="range"
                      className="range-input"
                      min={1}
                      max={72}
                      step={1}
                      value={expiryHours}
                      onChange={(e) => setExpiryHours(Number(e.target.value))}
                    />
                  </div>
                </div>

                {/* Special Requirements */}
                <div className="form-group">
                  <label className="form-label">Special Requirements</label>
                  <div className="checkbox-group">
                    {SPECIAL_REQUIREMENTS.map((req) => (
                      <div
                        key={req.key}
                        className={`checkbox-item ${requirements.includes(req.key) ? 'checked' : ''}`}
                        onClick={() => toggleRequirement(req.key)}
                      >
                        <input type="checkbox" readOnly checked={requirements.includes(req.key)} />
                        {req.label}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Find Button */}
                <button
                  className="find-btn"
                  onClick={handleSubmit}
                  disabled={loading || !location.trim()}
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="spinner" />
                      AI is matching...
                    </>
                  ) : (
                    <>
                      <Search size={20} />
                      🔍 Find Best Match
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Column — Results */}
            <div className="matcher-results-col">
              <AnimatePresence mode="wait">
                {loading && (
                  <motion.div
                    key="loading"
                    className="matcher-card"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="loading-overlay">
                      <div style={{ fontSize: 48, marginBottom: 16 }}>🤖</div>
                      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
                        AI is finding the best matches...
                      </div>
                      <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 16 }}>
                        Analyzing distance, capacity, and dietary compatibility
                      </div>
                      <div className="loading-dots">
                        <div className="loading-dot" />
                        <div className="loading-dot" />
                        <div className="loading-dot" />
                      </div>
                    </div>
                  </motion.div>
                )}

                {!loading && !results && (
                  <motion.div
                    key="placeholder"
                    className="matcher-card"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="results-placeholder">
                      <div className="results-placeholder-icon">🎯</div>
                      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
                        Fill the form and click <span style={{ color: 'var(--accent)' }}>Find Best Match</span> to see AI-powered results
                      </div>
                      <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                        Our AI analyzes distance, capacity, dietary needs, and urgency to find the perfect recipient for your food donation.
                      </div>
                    </div>
                  </motion.div>
                )}

                {!loading && results && results.matches && (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.4 }}
                  >
                    {/* Match Cards */}
                    {results.matches.map((match, index) => {
                      const scoreColor = getScoreColor(match.matchScore);
                      const recipient = mockRecipients.find((r) => r.id === match.recipientId);
                      const dist = recipient
                        ? Math.sqrt(
                            Math.pow((28.6139 - recipient.lat) * 111, 2) +
                            Math.pow((77.209 - recipient.lng) * 111 * Math.cos((28.6139 * Math.PI) / 180), 2)
                          ).toFixed(1)
                        : '?';
                      const travelTime = recipient
                        ? Math.round(dist * 3 + 10)
                        : '?';

                      return (
                        <motion.div
                          key={match.recipientId}
                          className="match-card"
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.2, duration: 0.4 }}
                        >
                          {/* Top Row */}
                          <div className="match-top">
                            <div className="match-name">{match.recipientName}</div>
                            <span className="match-type-badge">
                              {recipient?.type || 'Recipient'}
                            </span>
                          </div>

                          {/* Score Circle */}
                          <div className="score-circle" style={{ borderColor: scoreColor }}>
                            <div className="score-number" style={{ color: scoreColor }}>
                              {match.matchScore}
                            </div>
                            <div className="score-label">%</div>
                          </div>
                          <div className="score-text">Match Score: {match.matchScore}%</div>

                          {/* Reason */}
                          <div className="match-reason">{match.reason}</div>

                          {/* Meta */}
                          <div className="match-meta">
                            <div className="match-meta-item">
                              <MapPin size={14} />
                              📍 {dist} km
                            </div>
                            <div className="match-meta-item">
                              <Clock size={14} />
                              ~{travelTime} min
                            </div>
                            <div className="match-meta-item">
                              <Truck size={14} />
                              {match.estimatedPickupTime}
                            </div>
                          </div>

                          {/* Urgency */}
                          {recipient?.urgencyLevel === 'high' && (
                            <div className="urgent-badge">
                              <AlertTriangle size={14} />
                              🚨 URGENT — High Priority Recipient
                            </div>
                          )}

                          {/* Advice */}
                          <div className="match-advice">
                            💡 {match.transportSuggestion}
                          </div>

                          {/* Actions */}
                          <div className="match-actions">
                            <button
                              className="match-btn-contact"
                              onClick={() => {
                                window.location.href = `tel:${recipient?.phone || ''}`;
                              }}
                            >
                              <Phone size={14} />
                              📞 Contact Now
                            </button>
                            <a
                              className="match-btn-directions"
                              href={`https://www.google.com/maps/dir/?api=1&destination=${recipient?.lat || 28.6139},${recipient?.lng || 77.209}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Navigation size={14} />
                              🗺️ Get Directions
                            </a>
                          </div>
                        </motion.div>
                      );
                    })}

                    {/* Overall Insight */}
                    {results.priorityAction && (
                      <motion.div
                        className="overall-insight"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: results.matches.length * 0.2 + 0.2 }}
                      >
                        <div className="overall-insight-label">
                          <Leaf size={16} />
                          AI Strategic Insight
                        </div>
                        <div className="overall-insight-text">
                          "{results.priorityAction}"
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
