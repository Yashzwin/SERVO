import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { Phone, Search, MapPin, Clock, ChevronRight } from 'lucide-react';
import mockDonations from '../data/mockDonations';

/* ------------------------------------------------------------------ */
/*  Scoped CSS                                                         */
/* ------------------------------------------------------------------ */

const scopedCSS = `
  .radar-section { padding: 80px 0 60px; }
  .radar-wrapper { max-width: 1400px; margin: 0 auto; padding: 0 20px; }

  .radar-map .leaflet-tile { filter: none !important; }
  .radar-map .leaflet-popup-content-wrapper {
    background: var(--bg-card) !important;
    color: var(--text-primary) !important;
    border: 1px solid var(--border) !important;
    border-radius: 12px !important;
    box-shadow: 0 8px 32px rgba(0,0,0,0.5) !important;
  }
  .radar-map .leaflet-popup-tip { background: var(--bg-card) !important; }
  .radar-map .leaflet-popup-close-button { color: var(--text-muted) !important; }
  .radar-map .leaflet-popup-content { margin: 14px 16px !important; }

  .radar-flex { display: flex; gap: 20px; align-items: flex-start; }
  .radar-sidebar {
    width: 380px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .radar-map-area { flex: 1; min-width: 0; }

  .filter-chips {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 4px;
  }
  .filter-chip {
    padding: 8px 16px;
    border-radius: 50px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid var(--border);
    background: var(--bg-card);
    color: var(--text-secondary);
    transition: all 0.25s ease;
    white-space: nowrap;
  }
  .filter-chip:hover { border-color: var(--primary); color: var(--text-primary); }
  .filter-chip.active {
    background: linear-gradient(135deg, var(--primary), var(--primary-light));
    color: #fff;
    border-color: var(--primary);
    box-shadow: 0 4px 16px rgba(22,163,74,0.35);
  }

  .donation-scroll {
    max-height: calc(100vh - 300px);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-right: 4px;
  }

  .donation-card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 18px;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }
  .donation-card:hover {
    background: var(--bg-card-hover);
    border-color: var(--primary-light);
    box-shadow: 0 0 20px rgba(34,197,94,0.15);
    transform: translateY(-2px);
  }
  .donation-card.selected {
    border-color: var(--primary);
    box-shadow: 0 0 24px rgba(34,197,94,0.3);
  }
  .donation-card.pulsing {
    animation: card-pulse 1.5s ease-in-out;
  }
  @keyframes card-pulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
    50% { box-shadow: 0 0 20px 4px rgba(34,197,94,0.4); }
  }

  .card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
  .card-donor { display: flex; align-items: center; gap: 8px; }
  .card-donor-name { font-weight: 700; font-size: 15px; color: var(--text-primary); }
  .card-meta { font-size: 13px; color: var(--text-muted); margin-bottom: 4px; }
  .card-expiry-text { font-size: 13px; color: var(--text-secondary); margin-bottom: 12px; }

  .card-actions { display: flex; gap: 8px; }
  .btn-match {
    flex: 1;
    background: linear-gradient(135deg, var(--primary), var(--primary-light));
    color: #fff;
    border: none;
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.25s ease;
  }
  .btn-match:hover { box-shadow: 0 4px 16px rgba(34,197,94,0.4); transform: translateY(-1px); }
  .btn-call {
    background: transparent;
    color: var(--text-secondary);
    border: 1px solid var(--border);
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    transition: all 0.25s ease;
  }
  .btn-call:hover { border-color: var(--primary); color: var(--primary-light); }

  .map-legend {
    display: flex;
    gap: 24px;
    justify-content: center;
    padding: 16px;
    margin-top: 12px;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 12px;
  }
  .legend-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-secondary); }
  .legend-dot { width: 12px; height: 12px; border-radius: 50%; }
  .legend-dot.critical { background: #ef4444; box-shadow: 0 0 8px rgba(239,68,68,0.5); }
  .legend-dot.expiring { background: #f97316; box-shadow: 0 0 8px rgba(249,115,22,0.5); }
  .legend-dot.fresh { background: #22c55e; box-shadow: 0 0 8px rgba(34,197,94,0.5); }

  .popup-content { min-width: 220px; }
  .popup-header { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
  .popup-donor { font-weight: 700; font-size: 15px; }
  .popup-meta { font-size: 13px; color: var(--text-muted); margin-bottom: 6px; }
  .popup-expiry { font-size: 13px; margin-bottom: 8px; }
  .popup-suggestion { font-size: 12px; color: var(--text-muted); font-style: italic; margin-bottom: 10px; line-height: 1.5; }
  .popup-contact { font-size: 13px; color: var(--text-secondary); margin-bottom: 10px; }
  .popup-match-link {
    display: inline-block;
    background: linear-gradient(135deg, var(--primary), var(--primary-light));
    color: #fff;
    padding: 6px 16px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    text-decoration: none;
  }

  .map-container-wrapper {
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid var(--border);
  }

  .pulse-marker { animation: marker-glow 1.5s ease-in-out infinite; }
  @keyframes marker-glow {
    0%, 100% { opacity: 0.8; }
    50% { opacity: 1; }
  }

  .no-results {
    text-align: center;
    padding: 40px 20px;
    color: var(--text-muted);
    font-size: 14px;
  }

  @media (max-width: 900px) {
    .radar-flex { flex-direction: column; }
    .radar-sidebar { width: 100% !important; order: 2; }
    .radar-map-area { order: 1; }
    .radar-map-area .leaflet-container { height: 300px !important; }
    .donation-scroll { max-height: 400px; }
    .map-legend { flex-wrap: wrap; gap: 12px; }
  }
`;

/* ------------------------------------------------------------------ */
/*  Helper: parse expiry hours from string                              */
/* ------------------------------------------------------------------ */

function parseExpiryHours(expiresIn) {
  const match = expiresIn.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

/* ------------------------------------------------------------------ */
/*  Helper: badge class by status                                      */
/* ------------------------------------------------------------------ */

function getBadgeClass(status) {
  switch (status) {
    case 'critical': return 'badge-critical';
    case 'expiring': return 'badge-expiring';
    case 'fresh': return 'badge-fresh';
    default: return 'badge-fresh';
  }
}

/* ------------------------------------------------------------------ */
/*  Helper: circle marker style by status                              */
/* ------------------------------------------------------------------ */

function getMarkerStyle(status) {
  switch (status) {
    case 'critical':
      return { radius: 12, fillColor: '#ef4444', fillOpacity: 0.8, color: '#ef4444', weight: 2 };
    case 'expiring':
      return { radius: 10, fillColor: '#f97316', fillOpacity: 0.8, color: '#f97316', weight: 2 };
    case 'fresh':
      return { radius: 10, fillColor: '#22c55e', fillOpacity: 0.8, color: '#22c55e', weight: 2 };
    default:
      return { radius: 10, fillColor: '#86efac', fillOpacity: 0.6, color: '#86efac', weight: 2 };
  }
}

/* ------------------------------------------------------------------ */
/*  Filter definitions                                                 */
/* ------------------------------------------------------------------ */

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'cooked', label: '🍛 Meals' },
  { key: 'raw', label: '🥦 Produce' },
  { key: 'bakery', label: '🍞 Bakery' },
  { key: 'packaged', label: '📦 Packaged' },
];

/* ------------------------------------------------------------------ */
/*  RecenterButton — uses useMap() hook                                 */
/* ------------------------------------------------------------------ */

function RecenterButton({ selectedDonation }) {
  const map = useMap();

  useEffect(() => {
    if (selectedDonation) {
      map.flyTo([selectedDonation.lat, selectedDonation.lng], 14, {
        duration: 1.2,
      });
    }
  }, [selectedDonation, map]);

  return null;
}

/* ------------------------------------------------------------------ */
/*  PopupContent — renders inside a Leaflet Popup                       */
/* ------------------------------------------------------------------ */

function PopupContent({ donation }) {
  const hours = parseExpiryHours(donation.expiresIn);

  return (
    <div className="popup-content">
      <div className="popup-header">
        <span style={{ fontSize: 28 }}>{donation.emoji}</span>
        <span className="popup-donor">{donation.donor}</span>
      </div>
      <div className="popup-meta">{donation.type} · {donation.quantity}</div>
      <div className="popup-expiry">
        <span className={getBadgeClass(donation.expiryStatus)}>
          ⏰ Expires in {hours}h
        </span>
      </div>
      <div className="popup-suggestion">{donation.aiSuggestion}</div>
      <div className="popup-contact">📞 {donation.contactPhone}</div>
      <button
        className="popup-match-link"
        onClick={() => {
          document.getElementById('match')?.scrollIntoView({ behavior: 'smooth' });
        }}
      >
        🤝 Match Me
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  DonationCard                                                       */
/* ------------------------------------------------------------------ */

function DonationCard({ donation, isSelected, isPulsing, onSelect, onFlyTo }) {
  const hours = parseExpiryHours(donation.expiresIn);

  const handleClick = () => {
    onSelect(donation);
    onFlyTo(donation);
  };

  const handleMatch = (e) => {
    e.stopPropagation();
    document.getElementById('match')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCall = (e) => {
    e.stopPropagation();
    window.location.href = `tel:${donation.contactPhone}`;
  };

  return (
    <motion.div
      className={`donation-card ${isSelected ? 'selected' : ''} ${isPulsing ? 'pulsing' : ''}`}
      onClick={handleClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      layout
    >
      <div className="card-top">
        <div className="card-donor">
          <span style={{ fontSize: 22 }}>{donation.emoji}</span>
          <span className="card-donor-name">{donation.donor}</span>
        </div>
        <span className={getBadgeClass(donation.expiryStatus)}>
          {donation.expiryStatus.toUpperCase()}
        </span>
      </div>

      <div className="card-meta">
        {donation.type} · {donation.quantity}
      </div>

      <div className="card-expiry-text">
        ⏰ {hours} hours left
      </div>

      <div className="card-actions">
        <button className="btn-match" onClick={handleMatch}>
          🤝 Match Me
        </button>
        <button className="btn-call" onClick={handleCall}>
          <Phone size={14} /> Call
        </button>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function LiveRadarMap() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [pulsingId, setPulsingId] = useState(null);

  /* Filter donations */
  const filteredDonations = activeFilter === 'all'
    ? mockDonations
    : mockDonations.filter((d) => d.category === activeFilter);

  /* Simulated pulse every 5 seconds */
  useEffect(() => {
    const interval = setInterval(() => {
      if (mockDonations.length === 0) return;
      const randomIndex = Math.floor(Math.random() * mockDonations.length);
      const randomId = mockDonations[randomIndex].id;
      setPulsingId(randomId);
      setTimeout(() => setPulsingId(null), 2000);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  /* Select and fly to donation */
  const handleSelectDonation = useCallback((donation) => {
    setSelectedDonation(donation);
  }, []);

  const handleFlyTo = useCallback((donation) => {
    setSelectedDonation(donation);
  }, []);

  return (
    <>
      <style>{scopedCSS}</style>

      <section id="radar" className="radar-section">
        <div className="radar-wrapper">
          {/* Header */}
          <h2 className="section-title">🗺️ Live Rescue Radar</h2>
          <p className="section-subtitle">Active Donations Near You</p>

          <div className="radar-flex">
            {/* Left Sidebar */}
            <div className="radar-sidebar">
              {/* Filter Chips */}
              <div className="filter-chips">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    className={`filter-chip ${activeFilter === f.key ? 'active' : ''}`}
                    onClick={() => setActiveFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Scrollable Donation List */}
              <div className="donation-scroll">
                <AnimatePresence mode="popLayout">
                  {filteredDonations.length > 0 ? (
                    filteredDonations.map((donation) => (
                      <DonationCard
                        key={donation.id}
                        donation={donation}
                        isSelected={selectedDonation?.id === donation.id}
                        isPulsing={pulsingId === donation.id}
                        onSelect={handleSelectDonation}
                        onFlyTo={handleFlyTo}
                      />
                    ))
                  ) : (
                    <motion.div
                      className="no-results"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Search size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
                      <div>No donations found in this category.</div>
                      <div style={{ fontSize: 12, marginTop: 4, opacity: 0.6 }}>
                        Try selecting a different filter.
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right: Map */}
            <div className="radar-map-area">
              <div className="map-container-wrapper">
                <MapContainer
                  center={[28.6139, 77.2090]}
                  zoom={12}
                  className="radar-map"
                  style={{ height: '550px', width: '100%', borderRadius: '16px' }}
                  zoomControl={true}
                  scrollWheelZoom={true}
                >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
                    subdomains="abcd"
                    maxZoom={19}
                  />

                  <RecenterButton selectedDonation={selectedDonation} />

                  {filteredDonations.map((donation) => {
                    const style = getMarkerStyle(donation.expiryStatus);
                    return (
                      <CircleMarker
                        key={donation.id}
                        center={[donation.lat, donation.lng]}
                        radius={style.radius}
                        fillColor={style.fillColor}
                        fillOpacity={style.fillOpacity}
                        color={style.color}
                        weight={style.weight}
                        className={pulsingId === donation.id ? 'pulse-marker' : ''}
                        eventHandlers={{
                          click: () => {
                            setSelectedDonation(donation);
                          },
                        }}
                      >
                        <Popup>
                          <PopupContent donation={donation} />
                        </Popup>
                      </CircleMarker>
                    );
                  })}
                </MapContainer>
              </div>

              {/* Legend Bar */}
              <div className="map-legend">
                <div className="legend-item">
                  <span className="legend-dot critical" />
                  <span>🔴 Critical (&lt;6h)</span>
                </div>
                <div className="legend-item">
                  <span className="legend-dot expiring" />
                  <span>🟠 Expiring (6-24h)</span>
                </div>
                <div className="legend-item">
                  <span className="legend-dot fresh" />
                  <span>🟢 Fresh (&gt;24h)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
