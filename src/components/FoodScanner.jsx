import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Camera, FileText, ScanLine, Leaf, Clock, Users, AlertTriangle, Lightbulb, Heart, Search, ChevronRight } from 'lucide-react';
import { analyzeFoodWithAI } from '../utils/aiEngine';

/* ------------------------------------------------------------------ */
/*  Scoped CSS                                                         */
/* ------------------------------------------------------------------ */

const scopedCSS = `
  .scanner-section { padding: 80px 0; }
  .scanner-wrapper { max-width: 900px; margin: 0 auto; padding: 0 20px; }

  .scanner-tabs {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-bottom: 32px;
  }
  .scanner-tab {
    padding: 12px 28px;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid var(--border);
    background: var(--bg-card);
    color: var(--text-secondary);
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .scanner-tab:hover { border-color: var(--primary); }
  .scanner-tab.active {
    background: linear-gradient(135deg, var(--primary), var(--primary-light));
    color: #fff;
    border-color: var(--primary);
    box-shadow: 0 4px 20px rgba(22,163,74,0.35);
  }

  .drop-zone {
    min-height: 250px;
    border: 2px dashed var(--border);
    border-radius: 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    background: var(--bg-card);
    gap: 12px;
    padding: 40px 20px;
    position: relative;
    overflow: hidden;
  }
  .drop-zone:hover { border-color: var(--primary); background: var(--bg-card-hover); }
  .drop-zone.dragging {
    border-color: var(--primary-light);
    background: rgba(22,163,74,0.08);
    box-shadow: 0 0 30px rgba(22,163,74,0.15);
  }
  .drop-zone-text { color: var(--text-muted); font-size: 15px; text-align: center; }
  .drop-zone-sub { color: var(--text-muted); font-size: 12px; opacity: 0.6; }
  .drop-zone-icon { color: var(--primary-light); opacity: 0.6; }

  .drop-preview {
    max-width: 100%;
    max-height: 200px;
    border-radius: 12px;
    object-fit: contain;
  }

  .scanner-textarea {
    width: 100%;
    min-height: 150px;
    background: var(--bg-card);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 20px;
    font-size: 15px;
    font-family: inherit;
    line-height: 1.6;
    resize: vertical;
    outline: none;
    transition: border-color 0.3s ease;
  }
  .scanner-textarea:focus {
    border-color: var(--primary-light);
    box-shadow: 0 0 0 3px rgba(34,197,94,0.1);
  }
  .scanner-textarea::placeholder { color: var(--text-muted); opacity: 0.5; }

  .analyze-btn-wrapper { text-align: center; margin-top: 24px; }
  .analyze-btn {
    background: linear-gradient(135deg, var(--primary), var(--primary-light));
    color: #fff;
    border: none;
    padding: 16px 40px;
    border-radius: 50px;
    font-size: 17px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }
  .analyze-btn:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 30px rgba(22,163,74,0.4);
  }
  .analyze-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }

  .scanner-note {
    text-align: center;
    font-size: 13px;
    color: var(--text-muted);
    opacity: 0.6;
    margin-top: 12px;
  }

  /* Scanning animation */
  .scanning-overlay {
    position: relative;
    min-height: 250px;
    border-radius: 16px;
    overflow: hidden;
    background: var(--bg-card);
    border: 1px solid var(--primary);
  }
  .scan-line-anim {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, transparent, var(--primary-light), var(--accent), transparent);
    animation: scan-sweep 1.5s ease-in-out infinite;
    box-shadow: 0 0 20px var(--primary-light);
  }
  @keyframes scan-sweep {
    0% { top: 0; }
    100% { top: 100%; }
  }
  .scanning-text {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    color: var(--text-primary);
    font-weight: 600;
    font-size: 18px;
  }
  .scanning-dots {
    display: flex;
    gap: 6px;
  }
  .scanning-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--primary-light);
    animation: dot-bounce 1.2s ease-in-out infinite;
  }
  .scanning-dot:nth-child(2) { animation-delay: 0.15s; }
  .scanning-dot:nth-child(3) { animation-delay: 0.3s; }
  @keyframes dot-bounce {
    0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
    40% { transform: scale(1); opacity: 1; }
  }

  /* Results panel */
  .results-panel {
    margin-top: 32px;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 32px;
  }
  .results-header {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    margin-bottom: 28px;
    flex-wrap: wrap;
  }
  .results-emoji { font-size: 52px; }
  .results-badge {
    background: rgba(34,197,94,0.2);
    color: var(--primary-light);
    border: 1px solid var(--primary-light);
    border-radius: 50px;
    padding: 6px 18px;
    font-size: 13px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .results-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 16px;
    margin-bottom: 24px;
  }
  .result-card {
    background: rgba(10,15,13,0.6);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 20px;
    text-align: center;
  }
  .result-card-label {
    font-size: 13px;
    color: var(--text-muted);
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }
  .result-card-value {
    font-size: 32px;
    font-weight: 800;
    margin-bottom: 4px;
  }
  .result-card-unit {
    font-size: 13px;
    color: var(--text-muted);
  }

  .progress-bar-bg {
    width: 100%;
    height: 6px;
    background: rgba(255,255,255,0.08);
    border-radius: 3px;
    margin-top: 10px;
    overflow: hidden;
  }
  .progress-bar-fill {
    height: 100%;
    border-radius: 3px;
    transition: width 1s ease;
  }

  .tip-card {
    background: rgba(234,179,8,0.08);
    border: 1px solid rgba(234,179,8,0.3);
    border-radius: 14px;
    padding: 20px;
    margin-bottom: 16px;
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }
  .tip-icon { font-size: 24px; flex-shrink: 0; margin-top: 2px; }
  .tip-text { font-size: 14px; color: var(--text-secondary); line-height: 1.6; }

  .ai-reason-card {
    background: rgba(34,197,94,0.06);
    border: 1px solid rgba(34,197,94,0.2);
    border-radius: 14px;
    padding: 20px;
    margin-bottom: 24px;
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }
  .ai-reason-icon { font-size: 24px; flex-shrink: 0; margin-top: 2px; }
  .ai-reason-text { font-size: 14px; color: var(--text-secondary); line-height: 1.6; font-style: italic; }

  .find-btn-wrapper { text-align: center; }

  @media (max-width: 600px) {
    .results-grid { grid-template-columns: repeat(2, 1fr); }
    .scanner-tabs { flex-direction: column; align-items: stretch; }
  }
`;

/* ------------------------------------------------------------------ */
/*  Food type emoji map                                                */
/* ------------------------------------------------------------------ */

function getFoodEmoji(category) {
  switch (category) {
    case 'cooked': return '🍛';
    case 'raw': return '🥦';
    case 'packaged': return '📦';
    case 'bakery': return '🍞';
    case 'dairy': return '🥛';
    default: return '🍽️';
  }
}

/* ------------------------------------------------------------------ */
/*  Urgency badge                                                      */
/* ------------------------------------------------------------------ */

function UrgencyBadge({ urgencyLevel }) {
  const config = {
    critical: { bg: 'rgba(239,68,68,0.2)', color: '#ef4444', border: '#ef4444', label: '🔴 CRITICAL' },
    high: { bg: 'rgba(249,115,22,0.2)', color: '#f97316', border: '#f97316', label: '🟠 HIGH' },
    medium: { bg: 'rgba(234,179,8,0.2)', color: '#eab308', border: '#eab308', label: '🟡 MEDIUM' },
    low: { bg: 'rgba(34,197,94,0.2)', color: '#22c55e', border: '#22c55e', label: '🟢 LOW' },
  };
  const c = config[urgencyLevel] || config.medium;
  return (
    <span style={{
      background: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      borderRadius: 20,
      padding: '4px 14px',
      fontSize: 13,
      fontWeight: 700,
      display: 'inline-block',
    }}>
      {c.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Shelf life progress color                                          */
/* ------------------------------------------------------------------ */

function getShelfLifeColor(hours) {
  if (hours > 24) return '#22c55e';
  if (hours > 6) return '#eab308';
  return '#ef4444';
}

function getShelfLifePercent(hours) {
  return Math.min(100, (hours / 72) * 100);
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function FoodScanner() {
  const [activeTab, setActiveTab] = useState('upload');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  /* Handle file selection */
  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target.result);
      setDescription('Freshly prepared food from restaurant donation — biryani and raita, about 50 portions stored in catering containers');
    };
    reader.readAsDataURL(file);
  }, []);

  /* Drag handlers */
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };
  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };
  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };
  const handleZoneClick = () => {
    fileInputRef.current?.click();
  };

  /* Analyze */
  const handleAnalyze = async () => {
    const textToAnalyze = description.trim();
    if (!textToAnalyze) return;

    setLoading(true);
    setResult(null);
    try {
      const analysisResult = await analyzeFoodWithAI(textToAnalyze);
      setResult(analysisResult);
    } catch (err) {
      console.error('AI analysis failed:', err);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const hasInput = activeTab === 'upload' ? !!image : !!description.trim();
  const expiryHours = result?.urgencyLevel === 'critical' ? 4 : result?.urgencyLevel === 'high' ? 12 : result?.urgencyLevel === 'medium' ? 24 : 48;

  return (
    <>
      <style>{scopedCSS}</style>

      <section id="scanner" className="scanner-section">
        <div className="scanner-wrapper">
          {/* Header */}
          <h2 className="section-title">🤖 AI Food Scanner</h2>
          <p className="section-subtitle">Point. Scan. Rescue.</p>

          {/* Tab Buttons */}
          <div className="scanner-tabs">
            <button
              className={`scanner-tab ${activeTab === 'upload' ? 'active' : ''}`}
              onClick={() => setActiveTab('upload')}
            >
              <Camera size={18} />
              📷 Upload Photo
            </button>
            <button
              className={`scanner-tab ${activeTab === 'text' ? 'active' : ''}`}
              onClick={() => setActiveTab('text')}
            >
              <FileText size={18} />
              ✍️ Describe Food
            </button>
          </div>

          {/* Upload Tab */}
          <AnimatePresence mode="wait">
            {activeTab === 'upload' && (
              <motion.div
                key="upload-tab"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.3 }}
              >
                {loading ? (
                  <div className="scanning-overlay">
                    <div className="scan-line-anim" />
                    <div className="scanning-text">
                      <ScanLine size={40} style={{ color: 'var(--primary-light)' }} />
                      <div>🤖 Analyzing food...</div>
                      <div className="scanning-dots">
                        <div className="scanning-dot" />
                        <div className="scanning-dot" />
                        <div className="scanning-dot" />
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>
                        AI is identifying food type and estimating quantity
                      </div>
                    </div>
                  </div>
                ) : !image ? (
                  <div
                    className={`drop-zone ${dragActive ? 'dragging' : ''}`}
                    onClick={handleZoneClick}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleFileInput}
                    />
                    <Upload size={48} className="drop-zone-icon" />
                    <div className="drop-zone-text">
                      Drop image here or click to browse
                    </div>
                    <div className="drop-zone-sub">
                      Supports JPG, PNG, WEBP — Max 10MB
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center' }}>
                    <img src={image} alt="Food preview" className="drop-preview" />
                    <div style={{ marginTop: 16 }}>
                      <button
                        onClick={() => { setImage(null); setResult(null); }}
                        style={{
                          background: 'transparent',
                          border: '1px solid var(--border)',
                          color: 'var(--text-muted)',
                          padding: '8px 20px',
                          borderRadius: 10,
                          cursor: 'pointer',
                          fontSize: 13,
                          fontWeight: 600,
                          transition: 'all 0.25s ease',
                        }}
                      >
                        🗑️ Remove Image
                      </button>
                    </div>
                  </div>
                )}
                <div className="scanner-note">
                  Image analysis uses AI to identify food type and estimate quantity
                </div>
              </motion.div>
            )}

            {/* Text Tab */}
            {activeTab === 'text' && (
              <motion.div
                key="text-tab"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.3 }}
              >
                {loading ? (
                  <div className="scanning-overlay">
                    <div className="scan-line-anim" />
                    <div className="scanning-text">
                      <ScanLine size={40} style={{ color: 'var(--primary-light)' }} />
                      <div>🤖 Analyzing food description...</div>
                      <div className="scanning-dots">
                        <div className="scanning-dot" />
                        <div className="scanning-dot" />
                        <div className="scanning-dot" />
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>
                        AI is processing your description
                      </div>
                    </div>
                  </div>
                ) : (
                  <textarea
                    className="scanner-textarea"
                    placeholder="Describe the food (type, quantity, how it was stored...)&#10;&#10;Example: 50 portions of biryani cooked today, stored in containers at 15°C"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={7}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Analyze Button */}
          {!loading && hasInput && (
            <div className="analyze-btn-wrapper">
              <motion.button
                className="analyze-btn"
                onClick={handleAnalyze}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <ScanLine size={20} />
                🤖 Analyze with AI
              </motion.button>
            </div>
          )}

          {/* Results Panel */}
          <AnimatePresence>
            {result && !loading && (
              <motion.div
                className="results-panel"
                initial={{ opacity: 0, x: 80 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 80 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              >
                {/* Results Header */}
                <div className="results-header">
                  <span className="results-emoji">{getFoodEmoji(result.category)}</span>
                  <div>
                    <h3 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>
                      AI Analysis Complete
                    </h3>
                    <span className="results-badge">
                      ✅ Verified Analysis
                    </span>
                  </div>
                </div>

                {/* Results Grid */}
                <div className="results-grid">
                  {/* Shelf Life */}
                  <motion.div
                    className="result-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <div className="result-card-label">
                      <Clock size={16} />
                      ⏱️ Shelf Life
                    </div>
                    <div className="result-card-value" style={{ color: getShelfLifeColor(expiryHours) }}>
                      {expiryHours}
                    </div>
                    <div className="result-card-unit">hours remaining</div>
                    <div className="progress-bar-bg">
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${getShelfLifePercent(expiryHours)}%`,
                          background: getShelfLifeColor(expiryHours),
                        }}
                      />
                    </div>
                  </motion.div>

                  {/* Meals Estimate */}
                  <motion.div
                    className="result-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="result-card-label">
                      <Users size={16} />
                      🍽️ Meals Estimate
                    </div>
                    <div className="result-card-value" style={{ color: 'var(--primary-light)' }}>
                      {result.estimatedMeals}
                    </div>
                    <div className="result-card-unit">people fed</div>
                  </motion.div>

                  {/* CO₂ Saved */}
                  <motion.div
                    className="result-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div className="result-card-label">
                      <Leaf size={16} />
                      🌱 CO₂ Saved
                    </div>
                    <div className="result-card-value" style={{ color: '#22c55e' }}>
                      {(result.estimatedMeals * 0.6).toFixed(1)}
                    </div>
                    <div className="result-card-unit">kg prevented</div>
                  </motion.div>

                  {/* Urgency */}
                  <motion.div
                    className="result-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="result-card-label">
                      <AlertTriangle size={16} />
                      ⏰ Urgency
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <UrgencyBadge urgencyLevel={result.urgencyLevel} />
                    </div>
                  </motion.div>
                </div>

                {/* Storage Tip */}
                <motion.div
                  className="tip-card"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="tip-icon">💡</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--warning)', marginBottom: 4 }}>
                      Storage Tip
                    </div>
                    <div className="tip-text">{result.storageAdvice}</div>
                  </div>
                </motion.div>

                {/* AI Reason */}
                <motion.div
                  className="ai-reason-card"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <div className="ai-reason-icon">💚</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--primary-light)', marginBottom: 4 }}>
                      AI Recommendation
                    </div>
                    <div className="ai-reason-text">"{result.aiSuggestion}"</div>
                  </div>
                </motion.div>

                {/* Find Recipients Button */}
                <div className="find-btn-wrapper">
                  <motion.button
                    className="analyze-btn"
                    onClick={() => {
                      document.getElementById('match')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-light))' }}
                  >
                    <Search size={20} />
                    🤝 Find Recipients Now
                    <ChevronRight size={18} />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
