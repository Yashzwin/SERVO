import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Map, { Marker, Popup } from 'react-map-gl/maplibre';
import { Carrot, MapPin, Clock, Search, Phone, Hand, Navigation, Truck, Check, AlertTriangle, Utensils, ChevronRight } from 'lucide-react';
import { claimDonationSelf, requestVolunteer, onDonationsChange, getMyDonations } from '../utils/donationStore';
import { filterByProximity } from '../utils/geo';
import { getDeviceId } from '../utils/deviceId';
import { getUserProfile, getPhone } from '../utils/userProfile';
import { setUserData } from '../utils/storage';
import NameModal from './NameModal';

import toast from 'react-hot-toast';

/* Read fresh phone from localStorage every time (never stale) */
function getMyPhone() {
  try { return (getPhone() || '').replace(/\D/g, ''); } catch { return ''; }
}

function isOwnDonation(d) {
  const clean = getMyPhone();
  if (!clean) return false;
  const dClean = (d.donorPhone || d.contactPhone || '').replace(/\D/g, '');
  return dClean && dClean === clean;
}

/* ------------------------------------------------------------------ */
/* Scoped CSS */
/* ------------------------------------------------------------------ */

const scopedCSS = `
 /* ── Map Page: Light Professional Theme ── */
 .radar-section { padding: 80px 0 60px; background: #f8f9fa; min-height: 100vh; }
 .radar-wrapper { max-width: 1400px; margin: 0 auto; padding: 0 20px; }

 .radar-map .maplibregl-popup-content-wrapper {
 background: #ffffff !important;
 color: #1e293b !important;
 border: none !important;
 border-radius: 16px !important;
 box-shadow: 0 8px 32px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06) !important;
 padding: 0 !important;
 overflow: hidden !important;
 }
 .radar-map .maplibregl-popup-tip {
 background: #ffffff !important;
 border: none !important;
 box-shadow: 2px 2px 6px rgba(0,0,0,0.06) !important;
 }
 .radar-map .maplibregl-popup-close-button {
 background: rgba(0,0,0,0.04) !important;
 color: #94a3b8 !important;
 width: 28px !important;
 height: 28px !important;
 border-radius: 50% !important;
 display: flex !important;
 align-items: center !important;
 justify-content: center !important;
 top: 8px !important;
 right: 8px !important;
 font-size: 18px !important;
 line-height: 1 !important;
 transition: all 0.2s !important;
 }
 .radar-map .maplibregl-popup-close-button:hover {
 background: rgba(239,68,68,0.1) !important;
 color: #ef4444 !important;
 }
 .radar-map .maplibregl-popup-content {
 padding: 0 !important;
 max-height: none !important;
 overflow: visible !important;
 }
 .radar-map .maplibregl-popup-content-wrapper {
 max-height: none !important;
 overflow: visible !important;
 }

 .radar-flex { display: flex; gap: 20px; align-items: flex-start; }
 .radar-sidebar {
 width: 380px;
 flex-shrink: 0;
 display: flex;
 flex-direction: column;
 gap: 0;
 height: 700px;
 }
 .radar-map-area { flex: 1; min-width: 0; }

 .filter-chips {
 display: flex;
 gap: 6px;
 flex-wrap: wrap;
 margin-bottom: 8px;
 }
 .filter-chip {
 padding: 6px 14px;
 border-radius: 20px;
 border: 1.5px solid #e2e8f0;
 background: #fff;
 color: #64748b;
 font-size: 13px;
 font-weight: 600;
 cursor: pointer;
 transition: all 0.2s;
 font-family: var(--font-display);
 }
 .filter-chip:hover { border-color: #F97316; color: #F97316; }
 .filter-chip.active {
 background: #F97316;
 color: #fff;
 border-color: #F97316;
 }

 .donation-scroll {
 display: flex;
 flex-direction: column;
 gap: 8px;
 flex: 1;
 min-height: 0;
 overflow-y: auto;
 padding-right: 4px;
 }
 .donation-scroll::-webkit-scrollbar { width: 4px; }
 .donation-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }

 .donation-card {
 padding: 14px 16px;
 border-radius: 12px;
 border: 1.5px solid #e2e8f0;
 background: #fff;
 cursor: pointer;
 transition: all 0.2s;
 font-family: var(--font-display);
 }
 .donation-card:hover { border-color: #F97316; box-shadow: 0 4px 12px rgba(249,115,22,0.1); }
 .donation-card.selected { border-color: #F97316; background: #fff7ed; }

 .popup-content { padding: 20px; min-width: 220px; max-width: 300px; border-radius: 16px; }
 .popup-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
 .popup-donor { font-weight: 700; font-size: 15px; color: #0f172a; font-family: var(--font-display); }
 .popup-meta { font-size: 12px; color: #64748b; margin-bottom: 8px; font-family: var(--font-display); }
 .popup-expiry { margin-bottom: 8px; }
 .popup-contact { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #64748b; margin-top: 6px; font-family: var(--font-display); }
 .popup-suggestion { font-size: 11px; color: #94a3b8; margin-top: 8px; font-style: italic; font-family: var(--font-display); }

 .badge-critical { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 600; }
 .badge-expiring { background: #fff7ed; color: #ea580c; border: 1px solid #fed7aa; padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 600; }
 .badge-fresh { background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 600; }

 .map-container-wrapper {
 border-radius: 16px;
 overflow: hidden;
 border: 1px solid #e2e8f0;
 }

 .map-legend {
 display: flex;
 gap: 16px;
 justify-content: center;
 padding: 12px;
 margin-top: 8px;
 }
 .legend-item {
 display: flex;
 align-items: center;
 gap: 6px;
 font-size: 12px;
 color: #64748b;
 font-family: var(--font-display);
 }
 .legend-dot {
 width: 10px;
 height: 10px;
 border-radius: 50%;
 }
 .legend-dot.critical { background: #ef4444; }
 .legend-dot.expiring { background: #f97316; }
 .legend-dot.fresh { background: #22c55e; }

 .no-results {
 text-align: center;
 padding: 40px 20px;
 color: #94a3b8;
 font-family: var(--font-display);
 }

 @media (max-width: 768px) {
 .radar-flex { flex-direction: column; }
 .radar-sidebar { width: 100%; height: auto; }
 .donation-scroll { height: auto; max-height: 50vh; }
 }
`;

/* ------------------------------------------------------------------ */
/* Helpers */
/* ------------------------------------------------------------------ */

function getFoodEmoji(category, foodType) {
  const type = (foodType || '').toLowerCase();
  const cat = (category || '').toLowerCase();
  if (type.includes('biryani') || type.includes('rice') || type.includes('pasta') || type.includes('noodle')) return '🍜';
  if (type.includes('salad') || type.includes('vegetable')) return '🥗';
  if (type.includes('bread') || type.includes('bakery') || type.includes('roll') || type.includes('baguette')) return '🍞';
  if (type.includes('fruit') || type.includes('berry') || type.includes('melon')) return '🍎';
  if (type.includes('cake') || type.includes('dessert') || type.includes('pastry') || type.includes('samosa')) return '🍰';
  if (type.includes('milk') || type.includes('cheese') || type.includes('yogurt') || cat === 'dairy') return '🧀';
  if (type.includes('chicken') || type.includes('beef') || type.includes('meat') || type.includes('lasagna') || type.includes('tikka') || type.includes('butter chicken')) return '🍗';
  if (type.includes('pizza')) return '🍕';
  if (type.includes('burger')) return '🍔';
  if (type.includes('egg') || type.includes('omelette')) return '🍳';
  if (type.includes('soup')) return '🥣';
  if (type.includes('juice') || type.includes('drink')) return '🧃';
  if (type.includes('canned') || type.includes('packaged') || cat === 'packaged') return '🥫';
  if (type.includes('fish') || type.includes('seafood')) return '🐟';
  if (type.includes('corn')) return '🌽';
  return '🍽️';
}

function getFoodBgColor(category) {
  const cat = (category || '').toLowerCase();
  switch (cat) {
    case 'cooked': return 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)';
    case 'raw': return 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)';
    case 'bakery': return 'linear-gradient(135deg, #fef9c3 0%, #fef08a 100%)';
    case 'packaged': return 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)';
    case 'dairy': return 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)';
    default: return 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)';
  }
}

function parseExpiryHours(shelfLife) {
 if (typeof shelfLife === 'number') return shelfLife;
 if (typeof shelfLife === 'string') {
   const match = shelfLife.match(/(\d+)/);
   if (match) return parseInt(match[1], 10);
 }
 return 24;
}

// Calculate REMAINING hours (shelfLife - elapsed since createdAt)
function getRemainingHours(donation) {
  const total = parseExpiryHours(donation.shelfLife ?? donation.expiresIn);
  const created = donation.createdAt || Date.now();
  const elapsed = (Date.now() - created) / (1000 * 60 * 60); // hours
  return Math.max(0, total - elapsed);
}

// Format remaining time nicely
function formatRemaining(remainingHours) {
  if (remainingHours <= 0) return 'Expired';
  if (remainingHours < 1) return `${Math.round(remainingHours * 60)}min`;
  if (remainingHours < 24) return `${Math.round(remainingHours * 10) / 10}h`;
  const days = Math.floor(remainingHours / 24);
  const hrs = Math.round(remainingHours % 24);
  return `${days}d ${hrs}h`;
}

function getMarkerStyle(expiryStatus) {
 switch (expiryStatus) {
   case 'critical': return { radius: 12, fillColor: '#ef4444', fillOpacity: 0.9, color: '#dc2626', weight: 2 };
   case 'expiring': return { radius: 10, fillColor: '#f97316', fillOpacity: 0.85, color: '#ea580c', weight: 2 };
   default: return { radius: 8, fillColor: '#22c55e', fillOpacity: 0.8, color: '#16a34a', weight: 2 };
 }
}

function getBadgeClass(status) {
 switch (status) {
   case 'critical': return 'badge-critical';
   case 'expiring': return 'badge-expiring';
   default: return 'badge-fresh';
 }
}

const FILTERS = [
 { key: 'all', label: 'All' },
 { key: 'cooked', label: 'Meals' },
 { key: 'raw', label: 'Produce' },
 { key: 'bakery', label: 'Bakery' },
 { key: 'packaged', label: 'Packaged' },
];

/* ------------------------------------------------------------------ */
/* ClaimChoiceModal — Self-pickup vs Volunteer */
/* ------------------------------------------------------------------ */

function ClaimChoiceModal({ open, donation, onChoose, onClose }) {
  const [step, setStep] = useState(1); // 1=choose type, 2=portions, 3=drive time (self only), 4=review
  const [selected, setSelected] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [driveTime, setDriveTime] = useState('');
  const [claimedPortions, setClaimedPortions] = useState(donation?.portions || 10);
  const [timeWarning, setTimeWarning] = useState(null);

  // Reset state when a new donation is claimed
  const prevDonationId = useRef(null);
  useEffect(() => {
    if (donation?.id && donation.id !== prevDonationId.current) {
      prevDonationId.current = donation.id;
      setStep(1);
      setSelected(null);
      setConfirming(false);
      setDriveTime('');
      setClaimedPortions(donation.portions || 10);
      setTimeWarning(null);
    }
  }, [donation?.id, donation?.portions]);

  if (!open || !donation) return null;

  const shelfHours = parseExpiryHours(donation.shelfLife ?? donation.expiresIn);
  const driveMins = parseInt(driveTime) || 0;
  const driveHours = driveMins / 60;

  function handleChooseType(type) {
    setSelected(type);
    setStep(2); // → portions
  }

  function handlePortionsConfirm() {
    if (selected === 'self') {
      setStep(3); // → drive time
    } else {
      setStep(4); // → review (no drive time for volunteer)
    }
  }

  async function handleFinalConfirm() {
    if (selected === 'self' && (!driveTime || driveMins < 1)) {
      toast.error('Please enter estimated drive time');
      return;
    }

    // Check drive time vs shelf life
    if (selected === 'self' && shelfHours > 0) {
      const remainingAfterDrive = shelfHours - driveHours;
      if (remainingAfterDrive <= 0) {
        setTimeWarning({
          driveMins,
          shelfHrs: shelfHours,
          phone: donation.contactPhone || null,
          donorName: donation.contactName || 'Food Donor',
        });
        return;
      }
    }

    setConfirming(true);
    await onChoose(selected, selected === 'self' ? driveMins : null, claimedPortions);
    setConfirming(false);
  }

  const stepIndicator = (
    <div style={{ display: 'flex', gap: 6, marginBottom: 20, justifyContent: 'center' }}>
      {[1, 2, selected === 'self' ? 3 : null, 4].filter(Boolean).map((s) => (
        <div key={s} style={{
          width: step === s ? 24 : 8, height: 8, borderRadius: 4,
          background: step >= s ? '#F97316' : '#e2e8f0',
          transition: 'all 0.3s ease',
        }} />
      ))}
    </div>
  );

  const foodInfo = (
    <div style={{
      padding: '12px 16px', borderRadius: 12, marginBottom: 20,
      background: '#f8fafc', border: '1px solid #f1f5f9',
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        background: 'linear-gradient(135deg, #F97316, #EA580C)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Utensils size={18} color="#fff" />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {donation.foodType || donation.type}
        </div>
        <div style={{ fontSize: 12, color: '#64748b' }}>
          {donation.portions} portions available
          {shelfHours > 0 && <span style={{ marginLeft: 4, color: shelfHours <= 6 ? '#ef4444' : shelfHours <= 24 ? '#ea580c' : '#16a34a', fontWeight: 600 }}>
            · {shelfHours <= 6 ? '⚠️' : '🕐'} {shelfHours}h left
          </span>}
        </div>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9998,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
        padding: 16,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        key={step + (selected || '')}
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        style={{
          background: '#fff', borderRadius: 20, padding: 28,
          maxWidth: 420, width: '100%',
          boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
          fontFamily: 'var(--font-display)',
        }}
      >
        {/* ── Time Warning Card ── */}
        {timeWarning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{
                width: 56, height: 56, borderRadius: 14,
                background: 'rgba(239,68,68,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 12px',
              }}>
                <AlertTriangle size={28} color="#ef4444" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                Too late to reach in time
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 }}>
                This food expires in <strong style={{ color: '#ef4444' }}>{timeWarning.shelfHrs}h</strong> but
                your drive is <strong style={{ color: '#ef4444' }}>{timeWarning.driveMins} min</strong>.
                {' '}It may spoil before you arrive.
              </p>
            </div>
            <div style={{
              background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 12,
              padding: 16, marginBottom: 16,
            }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#ea580c', marginBottom: 8 }}>
                What you can do:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: '#334155' }}>
                  <Navigation size={14} color="#F97316" style={{ marginTop: 2, flexShrink: 0 }} />
                  <span><strong>Reach faster</strong> — see if you can cut down travel time</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: '#334155' }}>
                  <Phone size={14} color="#F97316" style={{ marginTop: 2, flexShrink: 0 }} />
                  <span><strong>Contact {timeWarning.donorName}</strong> — ask if they can hold it longer</span>
                </div>
              </div>
              {timeWarning.phone && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #fed7aa' }}>
                  <a href={`tel:${timeWarning.phone}`} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '10px 18px', borderRadius: 10,
                    background: '#F97316', color: '#fff', textDecoration: 'none',
                    fontWeight: 700, fontSize: 14,
                  }}>
                    <Phone size={16} /> Call {timeWarning.donorName}
                  </a>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button onClick={() => setTimeWarning(null)} style={{
                padding: '12px 40px', borderRadius: 10,
                border: '1.5px solid #e2e8f0', background: '#fff',
                color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer',
              }}>Go Back</button>
            </div>
          </motion.div>
        )}

        {/* ── Step 1: Choose pickup type ── */}
        {!timeWarning && step === 1 && (
          <>
            {stepIndicator}
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: 4, textAlign: 'center' }}>
              How will you pick up?
            </h3>
            {foodInfo}

            {/* Self pickup */}
            <div
              onClick={() => handleChooseType('self')}
              style={{
                padding: 16, borderRadius: 12, border: '2px solid #e2e8f0',
                background: '#fff', cursor: 'pointer', marginBottom: 10,
                display: 'flex', gap: 12, alignItems: 'center',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#F97316'; e.currentTarget.style.background = '#fff7ed'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#fff'; }}
            >
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Carrot size={20} color="#F97316" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>Self Pickup</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Drive to the donor location</div>
              </div>
              <ChevronRight size={18} color="#94a3b8" style={{ marginLeft: 'auto' }} />
            </div>

            {/* Volunteer */}
            <div
              onClick={() => handleChooseType('volunteer')}
              style={{
                padding: 16, borderRadius: 12, border: '2px solid #e2e8f0',
                background: '#fff', cursor: 'pointer', marginBottom: 16,
                display: 'flex', gap: 12, alignItems: 'center',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.background = '#eff6ff'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#fff'; }}
            >
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Truck size={20} color="#3b82f6" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>Request Volunteer</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Someone else picks up and delivers</div>
              </div>
              <ChevronRight size={18} color="#94a3b8" style={{ marginLeft: 'auto' }} />
            </div>

            <button onClick={onClose} style={{
              width: '100%', padding: '12px 16px', borderRadius: 10,
              border: '1.5px solid #e2e8f0', background: '#fff',
              color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer',
            }}>Cancel</button>
          </>
        )}

        {/* ── Step 2: How many portions? ── */}
        {!timeWarning && step === 2 && (
          <>
            {stepIndicator}
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: 4, textAlign: 'center' }}>
              How much do you need?
            </h3>
            {foodInfo}

            <div style={{
              textAlign: 'center', padding: '20px 0',
            }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 12 }}>
                Number of portions for your group
              </label>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                <button
                  onClick={() => setClaimedPortions(Math.max(1, claimedPortions - 1))}
                  style={{
                    width: 44, height: 44, borderRadius: 12, border: '1.5px solid #e2e8f0',
                    background: '#fff', fontSize: 22, fontWeight: 600, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#64748b', transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#F97316'; e.currentTarget.style.color = '#F97316'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#64748b'; }}
                >
                  −
                </button>
                <div style={{ minWidth: 80, textAlign: 'center' }}>
                  <div style={{ fontSize: 48, fontWeight: 800, color: '#0f172a', fontFamily: 'var(--font-display)', lineHeight: 1 }}>
                    {claimedPortions}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                    of {donation.portions} available
                  </div>
                </div>
                <button
                  onClick={() => setClaimedPortions(Math.min(donation.portions || 100, claimedPortions + 1))}
                  style={{
                    width: 44, height: 44, borderRadius: 12, border: '1.5px solid #e2e8f0',
                    background: '#fff', fontSize: 22, fontWeight: 600, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#64748b', transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#F97316'; e.currentTarget.style.color = '#F97316'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#64748b'; }}
                >
                  +
                </button>
              </div>
              {claimedPortions < (donation.portions || 0) && (
                <div style={{
                  marginTop: 16, padding: '8px 14px', borderRadius: 10,
                  background: 'rgba(34,197,94,0.08)', border: '1px solid #bbf7d0',
                  fontSize: 13, fontWeight: 600, color: '#15803d',
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                }}>
                  <Check size={14} />
                  {donation.portions - claimedPortions} portions stay available for others
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button onClick={() => setStep(1)} style={{
                flex: 1, padding: '12px 16px', borderRadius: 10,
                border: '1.5px solid #e2e8f0', background: '#fff',
                color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer',
              }}>Back</button>
              <button onClick={handlePortionsConfirm} style={{
                flex: 1, padding: '12px 16px', borderRadius: 10, border: 'none',
                background: '#F97316', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer',
              }}>Next</button>
            </div>
          </>
        )}

        {/* ── Step 3: Drive time (self pickup only) ── */}
        {!timeWarning && step === 3 && (
          <>
            {stepIndicator}
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: 4, textAlign: 'center' }}>
              How long to drive there?
            </h3>
            {foodInfo}

            <div style={{ padding: '16px 0' }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 10, textAlign: 'center' }}>
                Estimated drive time in minutes
              </label>
              <input
                type="number"
                min="1"
                value={driveTime}
                onChange={(e) => setDriveTime(e.target.value)}
                placeholder="e.g. 15"
                autoFocus
                style={{
                  width: '100%', padding: '14px 18px', borderRadius: 12,
                  border: '2px solid #e2e8f0', fontSize: 20, fontWeight: 700,
                  outline: 'none', boxSizing: 'border-box',
                  fontFamily: 'var(--font-display)', textAlign: 'center',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => e.target.style.borderColor = '#F97316'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
              {driveMins > 0 && shelfHours > 0 && (
                <div style={{
                  marginTop: 12, padding: '10px 14px', borderRadius: 10,
                  background: driveHours >= shelfHours ? 'rgba(239,68,68,0.08)' : driveHours >= shelfHours * 0.7 ? 'rgba(234,179,8,0.08)' : 'rgba(34,197,94,0.08)',
                  border: `1px solid ${driveHours >= shelfHours ? '#fecaca' : driveHours >= shelfHours * 0.7 ? '#fef3c7' : '#bbf7d0'}`,
                  fontSize: 13, fontWeight: 600,
                  color: driveHours >= shelfHours ? '#dc2626' : driveHours >= shelfHours * 0.7 ? '#b45309' : '#15803d',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  {driveHours >= shelfHours ? <AlertTriangle size={15} /> : <Clock size={15} />}
                  {driveHours >= shelfHours
                    ? `Food may expire before you arrive (${shelfHours}h left, ${driveMins}m drive)`
                    : driveHours >= shelfHours * 0.7
                      ? `Tight — only ${Math.round((shelfHours - driveHours) * 60)}min buffer after arrival`
                      : `You'll have ~${Math.round((shelfHours - driveHours) * 60)}min after arrival`
                  }
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setStep(2)} style={{
                flex: 1, padding: '12px 16px', borderRadius: 10,
                border: '1.5px solid #e2e8f0', background: '#fff',
                color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer',
              }}>Back</button>
              <button
                onClick={() => setStep(4)}
                disabled={!driveTime || driveMins < 1}
                style={{
                  flex: 1, padding: '12px 16px', borderRadius: 10, border: 'none',
                  background: driveTime && driveMins >= 1 ? '#F97316' : '#e2e8f0',
                  color: driveTime && driveMins >= 1 ? '#fff' : '#94a3b8',
                  fontWeight: 700, fontSize: 14, cursor: driveTime && driveMins >= 1 ? 'pointer' : 'not-allowed',
                }}
              >Review</button>
            </div>
          </>
        )}

        {/* ── Step 4: Review & Confirm ── */}
        {!timeWarning && step === 4 && (
          <>
            {stepIndicator}
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: 16, textAlign: 'center' }}>
              Confirm your claim
            </h3>

            <div style={{
              padding: 16, borderRadius: 14, marginBottom: 20,
              background: selected === 'self' ? '#fff7ed' : '#eff6ff',
              border: `1.5px solid ${selected === 'self' ? '#fed7aa' : '#bfdbfe'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: selected === 'self' ? 'rgba(249,115,22,0.15)' : 'rgba(59,130,246,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {selected === 'self' ? <Carrot size={18} color="#F97316" /> : <Truck size={18} color="#3b82f6" />}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>
                    {selected === 'self' ? 'Self Pickup' : 'Volunteer Delivery'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Food</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{donation.foodType || donation.type}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Portions</span>
                  <span style={{ fontWeight: 700, color: '#F97316' }}>{claimedPortions}</span>
                </div>
                {selected === 'self' && driveMins > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Drive time</span>
                    <span style={{ fontWeight: 600, color: '#0f172a' }}>{driveMins} min</span>
                  </div>
                )}
                {shelfHours > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Expires in</span>
                    <span style={{ fontWeight: 600, color: shelfHours <= 6 ? '#ef4444' : shelfHours <= 24 ? '#ea580c' : '#16a34a' }}>{shelfHours}h</span>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setStep(selected === 'self' ? 3 : 2)} style={{
                flex: 1, padding: '12px 16px', borderRadius: 10,
                border: '1.5px solid #e2e8f0', background: '#fff',
                color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer',
              }}>Back</button>
              <button
                onClick={handleFinalConfirm}
                disabled={confirming}
                style={{
                  flex: 1.5, padding: '12px 16px', borderRadius: 10, border: 'none',
                  background: confirming ? '#94a3b8' : selected === 'self' ? 'linear-gradient(135deg, #F97316, #EA580C)' : 'linear-gradient(135deg, #3b82f6, #2563eb)',
                  color: '#fff', fontWeight: 700, fontSize: 14, cursor: confirming ? 'wait' : 'pointer',
                  boxShadow: `0 4px 16px ${selected === 'self' ? 'rgba(249,115,22,0.3)' : 'rgba(59,130,246,0.3)'}`,
                }}
              >
                {confirming ? 'Processing...' : selected === 'self' ? '🚗 Confirm Pickup' : '🤝 Confirm Request'}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* PopupContent — renders inside a MapLibre Popup */
/* ------------------------------------------------------------------ */

function PopupContent({ donation, onClaim, remainingHours }) {
 const hours = remainingHours ?? getRemainingHours(donation);
 const isUserDonation = isOwnDonation(donation);
 const isClaimed = donation.status === 'claimed';
 const isVolReq = donation.status === 'volunteer_requested';
 const isVolAcc = donation.status === 'volunteer_accepted';
 const isDelivered = donation.status === 'delivered';
 const isBusy = isClaimed || isVolReq || isVolAcc || isDelivered;

 return (
 <div className="popup-content">
 <div style={{ width: 'calc(100% + 32px)', marginLeft: -16, marginTop: -16, height: 140, overflow: 'hidden', borderRadius: '12px 12px 0 0', marginBottom: 12, background: getFoodBgColor(donation.category), position: 'relative' }}>
   {donation.imageUrl && (
     <img src={donation.imageUrl} alt={donation.foodType}
       style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 1 }}
       onError={(e) => { e.target.style.display = 'none'; }} />
   )}
   <div style={{
     position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
     display: 'flex', alignItems: 'center', justifyContent: 'center',
     fontSize: '3.5rem', zIndex: 0,
   }}>
     {getFoodEmoji(donation.category, donation.foodType)}
   </div>
 </div>
 <div className="popup-header">
 <span className="popup-donor">{donation.donor || donation.foodType || 'Food Donation'}</span>
 {isUserDonation && <span style={{ fontSize: 10, background: '#fff7ed', color: '#ea580c', border: '1px solid #fed7aa', borderRadius: 12, padding: '2px 8px', fontWeight: 600 }}>Yours</span>}
 </div>
 <div className="popup-meta">{donation.type || donation.foodType} &middot; {donation.quantity || `${donation.portions} portions`}</div>
 <div className="popup-expiry">
 <span className={getBadgeClass(donation.expiryStatus || (hours <= 6 ? 'critical' : hours <= 24 ? 'expiring' : 'fresh'))}>
 {isDelivered ? 'Delivered' : isBusy ? 'Claimed' : `Expires in ${formatRemaining(hours)}`}
 </span>
 </div>
 {/* Clickable phone */}
 {donation.contactPhone && (
 <div className="popup-contact">
 <Phone size={13} />
 <a href={`tel:${donation.contactPhone}`} style={{ color: '#F97316', textDecoration: 'none', fontWeight: 600 }}>
 {donation.contactPhone}
 </a>
 </div>
 )}
 {donation.location && (
 <div className="popup-contact">
 <MapPin size={13} /> {donation.location}
 </div>
 )}
 {/* Claim button — NOT shown for own donations */}
 {!isBusy && !isUserDonation && (
 <button
 style={{
 display: 'block', width: '100%', boxSizing: 'border-box',
 background: 'linear-gradient(135deg, #F97316, #EA580C)', color: '#fff', padding: '10px 16px',
 borderRadius: 12, fontSize: 13, fontWeight: 600, cursor: 'pointer',
 border: 'none', marginTop: 10, textAlign: 'center',
 boxShadow: '0 4px 12px rgba(249,115,22,0.25)',
 transition: 'all 0.2s',
 fontFamily: 'var(--font-display)',
 }}
 onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(249,115,22,0.35)'; }}
 onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(249,115,22,0.25)'; }}
 onClick={(e) => { e.stopPropagation(); e.preventDefault(); onClaim(donation); }}
 >
 Claim This Donation
 </button>
 )}
 {isUserDonation && !isBusy && (
 <div style={{ padding: '8px 12px', background: 'rgba(249,115,22,0.08)', borderRadius: 8, fontSize: 12, color: '#EA580C', fontWeight: 600, marginTop: 10, textAlign: 'center' }}>
 This is your donation
 </div>
 )}
 {isBusy && !isDelivered && (
 <div style={{ padding: '6px 12px', background: 'rgba(249,115,22,0.08)', borderRadius: 8, fontSize: 12, color: '#EA580C', fontWeight: 600, marginTop: 4 }}>
 {isVolReq ? ' Waiting for volunteer' : isVolAcc ? ` ${donation.volunteerName || 'Volunteer'} is delivering` : `Claimed by ${donation.claimedBy?.name || 'someone'}`}
 </div>
 )}
 {isVolAcc && donation.volunteerPhone && (
 <div style={{ fontSize: 12, marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
   <Phone size={11} style={{ color: '#3b82f6' }} />
   <a href={`tel:${donation.volunteerPhone}`} style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>
     {donation.volunteerPhone}
   </a>
 </div>
 )}
 {isDelivered && (
 <div style={{ padding: '6px 12px', background: 'rgba(34,197,94,0.08)', borderRadius: 8, fontSize: 12, color: '#16a34a', fontWeight: 600, marginTop: 4 }}>
 Delivered
 </div>
 )}
 {donation.aiSuggestion && (
 <div className="popup-suggestion">{donation.aiSuggestion}</div>
 )}
 </div>
 );
}

/* ------------------------------------------------------------------ */
/* DonationCard */
/* ------------------------------------------------------------------ */

function DonationCard({ donation, isSelected, onSelect, onFlyTo, onClaim }) {
 const hours = getRemainingHours(donation);
 const isUserDonation = isOwnDonation(donation);
 const isClaimed = donation.status === 'claimed';
 const isVolunteerReq = donation.status === 'volunteer_requested';
 const isVolunteerAcc = donation.status === 'volunteer_accepted';
 const isDelivered = donation.status === 'delivered';
 const isBusy = isClaimed || isVolunteerReq || isVolunteerAcc || isDelivered;

 return (
 <motion.div
   layout
   initial={{ opacity: 0, y: 10 }}
   animate={{ opacity: 1, y: 0 }}
   exit={{ opacity: 0, y: -10 }}
   className={`donation-card ${isSelected ? 'selected' : ''}`}
   onClick={() => onSelect(donation)}
 >
   <div style={{ width: '100%', height: 80, borderRadius: 8, overflow: 'hidden', marginBottom: 8, background: getFoodBgColor(donation.category), position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
     {donation.imageUrl ? (
       <img src={donation.imageUrl} alt={donation.foodType}
         style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 1 }}
         onError={(e) => { e.target.style.display = 'none'; }} />
     ) : null}
     <div style={{
       position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
       display: 'flex', alignItems: 'center', justifyContent: 'center',
       fontSize: '2rem', zIndex: 0,
     }}>
       {getFoodEmoji(donation.category, donation.foodType)}
     </div>
   </div>
   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
     <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
       <span className={getBadgeClass(donation.expiryStatus || (hours <= 6 ? 'critical' : hours <= 24 ? 'expiring' : 'fresh'))}>
         {isDelivered ? 'Delivered' : isBusy ? 'Claimed' : `${formatRemaining(hours)} left`}
       </span>
       {isUserDonation && <span style={{ fontSize: 10, background: '#fff7ed', color: '#ea580c', border: '1px solid #fed7aa', borderRadius: 12, padding: '2px 6px', fontWeight: 600 }}>Yours</span>}
     </div>
   </div>
   <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', marginBottom: 4 }}>
     {donation.donor || donation.foodType || 'Food Donation'}
   </div>
   <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
     {donation.type || donation.foodType} &middot; {donation.quantity || `${donation.portions} portions`}
   </div>
   {donation.location && (
     <div style={{ fontSize: 11, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
       <MapPin size={11} /> {donation.location}
     </div>
   )}
   <div style={{ display: 'flex', gap: 6 }}>
     <button
       onClick={(e) => { e.stopPropagation(); onFlyTo(donation); }}
       style={{
         padding: '5px 10px', borderRadius: 8, border: '1px solid #e2e8f0',
         background: '#fff', color: '#64748b', fontSize: 11, fontWeight: 600,
         cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
       }}
     >
       <MapPin size={11} /> View
     </button>
     {!isBusy && !isUserDonation && (
       <button
         onClick={(e) => { e.stopPropagation(); onClaim(donation); }}
         style={{
           padding: '5px 10px', borderRadius: 8, border: 'none',
           background: '#F97316', color: '#fff', fontSize: 11, fontWeight: 600,
           cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
         }}
       >
         <Hand size={11} /> Claim
       </button>
     )}
   </div>
 </motion.div>
 );
}

/* ------------------------------------------------------------------ */
/* Main Component */
/* ------------------------------------------------------------------ */

export default function LiveRadarMap() {
 const navigate = useNavigate();

 // Inject scoped CSS
 useEffect(() => {
   const style = document.createElement('style');
   style.textContent = scopedCSS;
   document.head.appendChild(style);
   return () => document.head.removeChild(style);
 }, []);

 const [donations, setDonations] = useState([]);
 const [activeFilter, setActiveFilter] = useState('all');
 const [selectedDonation, setSelectedDonation] = useState(null);
 const [, setTick] = useState(0); // force re-render for live countdowns

 // Claim flow state
 const [claimPhase, setClaimPhase] = useState(null); // null | 'name' | 'choice' | 'route'
 const [pendingClaim, setPendingClaim] = useState(null);
 const [claimName, setClaimName] = useState('');

 const profile = getUserProfile();
 const mapCenter = profile?.center || [20, 0];
 const mapZoom = profile?.zoom || 2;

 // Listen to donations — onDonationsChange now immediately delivers cached data
 useEffect(() => {
   const unsub = onDonationsChange((list) => {
     setDonations(list || []);
   });
   return unsub;
 }, []);

 // Live countdown timer — ticks every 60s to update expiry badges
 useEffect(() => {
   const interval = setInterval(() => setTick(t => t + 1), 60000);
   return () => clearInterval(interval);
 }, []);

 // Track donation status changes for toasts (volunteer accepted, delivered)
 const prevDonationsRef = useRef(donations);
 useEffect(() => {
   if (!profile?.name) { prevDonationsRef.current = donations; return; }
   const prev = prevDonationsRef.current;
   for (const curr of donations) {
     const p = prev.find(d => d.id === curr.id);
     if (!p) continue;
     // volunteer_requested → volunteer_accepted (for current user's claim)
     if (p.status === 'volunteer_requested' && curr.status === 'volunteer_accepted'
         && curr.claimedBy?.name === profile.name && curr.volunteerName) {
       toast.success(`Order accepted! ${curr.volunteerName} is on the way. 🎉`, { duration: 6000, icon: null });
     }
     // any → delivered (for current user's claim)
     if (p.status !== 'delivered' && curr.status === 'delivered'
         && curr.claimedBy?.name === profile.name) {
       toast.success('Your order has been delivered! 🎉', { duration: 5000 });
     }
   }
   prevDonationsRef.current = donations;
 }, [donations, profile?.name]);

 // Filter: first by proximity (large radius so all are included when no profile),
 // then by category. The old code passed activeFilter as radiusKm which caused
 // a NaN comparison that hid ALL donations.
 const nearbyDonations = filterByProximity(donations, profile?.lat, profile?.lng, 50, 'donorLat', 'donorLng', getMyPhone());
 const filteredDonations = nearbyDonations
   .filter((d) => d.status === 'available')
   .filter((d) => activeFilter === 'all' || d.category === activeFilter);

 // Handlers
 function handleSelectDonation(donation) {
   setSelectedDonation(donation);
 }

 function handleFlyTo(donation) {
   setSelectedDonation(donation);
 }

 async function handleClaim(donation) {
   // Prevent self-claiming
   if (isOwnDonation(donation)) {
     toast.error("You can't claim your own donation.");
     return;
   }
   // Auto-use profile name — skip NameModal if name is available
   const p = getUserProfile();
   if (p?.name) {
     setPendingClaim(donation);
     setClaimName(p.name);
     setClaimPhase('choice');
     return;
   }
   // Start claim flow
   setPendingClaim(donation);
   setClaimPhase('name');
 }

 async function handleClaimNameSubmit(name) {
   setClaimName(name);
   setClaimPhase('choice');
 }

 function resetClaimFlow() {
   setClaimPhase(null);
   setPendingClaim(null);
   setClaimName('');
 }

 async function handlePickupChoice(choice, driveMinutes, claimedPortions) {
   if (!pendingClaim || !claimName) return;

   try {
     if (choice === 'self') {
       await claimDonationSelf(pendingClaim.id, {
         recipientName: claimName,
         recipientPhone: getPhone() || '',
         claimedPortions: claimedPortions || pendingClaim.portions,
       });
       // Save to localStorage and navigate to active pickup page
       const pickupData = {
         id: pendingClaim.id,
         foodType: pendingClaim.foodType,
         portions: pendingClaim.portions,
         contactName: pendingClaim.contactName,
         contactPhone: pendingClaim.contactPhone,
         location: pendingClaim.location,
         donorLat: pendingClaim.donorLat ?? pendingClaim.lat,
         donorLng: pendingClaim.donorLng ?? pendingClaim.lng,
         driveTimeMinutes: driveMinutes || null,
       };
       setUserData('active_pickup', pickupData);
       setUserData('active_tab', { label: 'Active Pickup', path: '/active-pickup' });
       window.dispatchEvent(new Event('servo-tab-change'));
       resetClaimFlow();
       navigate('/active-pickup');
     } else {
       await requestVolunteer(pendingClaim.id, {
         recipientName: claimName,
         recipientPhone: getPhone() || '',
         claimedPortions: claimedPortions || pendingClaim.portions,
         recipientLat: profile?.lat,
         recipientLng: profile?.lng,
       });
       toast.success('Order claimed! Waiting for a volunteer...', { duration: 5000 });
       resetClaimFlow();
     }
   } catch (err) {
     console.error('Claim error:', err);
     toast.error('Failed to claim donation. Try again.');
     resetClaimFlow();
   }
 }

 return (
 <section className="radar-section">
 <div className="radar-wrapper">
   <div style={{ textAlign: 'center', marginBottom: 32 }}>
     <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: '#0f172a', marginBottom: 8, fontFamily: 'var(--font-display)' }}>
       <span style={{ color: '#F97316' }}>Live</span> Donation Radar
     </h2>
     <p style={{ fontSize: '0.95rem', color: '#64748b', fontFamily: 'var(--font-display)' }}>
       {filteredDonations.length} donation{filteredDonations.length !== 1 ? 's' : ''} available near you
     </p>
   </div>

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
       onSelect={handleSelectDonation}
       onFlyTo={handleFlyTo}
       onClaim={handleClaim}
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
   <Map
     initialViewState={{
       longitude: mapCenter[1],
       latitude: mapCenter[0],
       zoom: mapZoom,
     }}
     minZoom={2}
     mapStyle="https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
     projection="globe"
     className="radar-map"
     style={{ height: '700px', width: '100%', borderRadius: '16px' }}
   >
     {filteredDonations.map((donation) => {
       const style = getMarkerStyle(donation.expiryStatus);
       const dlat = donation.donorLat ?? donation.lat;
       const dlng = donation.donorLng ?? donation.lng;
       if (!dlat || !dlng) return null;
       return (
         <Marker
           key={donation.id}
           longitude={dlng}
           latitude={dlat}
           anchor="center"
           onClick={(e) => {
             e.originalEvent.stopPropagation();
             setSelectedDonation(donation);
           }}
         >
           <div style={{
             width: style.radius * 2,
             height: style.radius * 2,
             borderRadius: '50%',
             background: style.fillColor,
             opacity: style.fillOpacity,
             border: `${style.weight}px solid ${style.color}`,
             cursor: 'pointer',
             boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
           }} />
         </Marker>
       );
     })}

     {selectedDonation && (
       <Popup
         longitude={selectedDonation.donorLng ?? selectedDonation.lng}
         latitude={selectedDonation.donorLat ?? selectedDonation.lat}
         anchor="bottom"
         offset={20}
         closeButton={true}
         onClose={() => setSelectedDonation(null)}
       >
         <PopupContent donation={selectedDonation} onClaim={handleClaim} />
       </Popup>
     )}
   </Map>
   </div>

   {/* Legend Bar */}
   <div className="map-legend">
   <div className="legend-item">
     <span className="legend-dot critical" />
     <span>Critical (&le;6h)</span>
   </div>
   <div className="legend-item">
     <span className="legend-dot expiring" />
     <span>Expiring (6-24h)</span>
   </div>
   <div className="legend-item">
     <span className="legend-dot fresh" />
     <span>Fresh (&gt;24h)</span>
   </div>
   </div>
   </div>
   </div>
 </div>

 {/* ── Multi-phase claim modals ── */}

 {/* Phase 1: Name entry */}
 <NameModal
   open={claimPhase === 'name'}
   onSubmit={handleClaimNameSubmit}
   onClose={resetClaimFlow}
   title="Enter your name to claim"
   placeholder="Your name"
 />

 {/* Phase 2: Self-pickup vs Volunteer choice */}
 <ClaimChoiceModal
   key={pendingClaim?.id}
   open={claimPhase === 'choice'}
   donation={pendingClaim}
   onChoose={handlePickupChoice}
   onClose={resetClaimFlow}
 />

 </section>
 );
}
