import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Map, { Marker, Popup } from 'react-map-gl/maplibre';
import { Carrot, MapPin, Clock, Search, Phone, Hand, Navigation, Truck, Check, AlertTriangle } from 'lucide-react';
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
 gap: 12px;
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
 max-height: 80vh;
 min-height: 400px;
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
 .radar-sidebar { width: 100%; }
 .donation-scroll { max-height: 50vh; }
 }
`;

/* ------------------------------------------------------------------ */
/* Helpers */
/* ------------------------------------------------------------------ */

function parseExpiryHours(shelfLife) {
 if (typeof shelfLife === 'number') return shelfLife;
 if (typeof shelfLife === 'string') {
   const match = shelfLife.match(/(\d+)/);
   if (match) return parseInt(match[1], 10);
 }
 return 24;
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
  const [selected, setSelected] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [driveTime, setDriveTime] = useState('');
  const [claimedPortions, setClaimedPortions] = useState(donation?.portions || 10);
  const [timeWarning, setTimeWarning] = useState(null); // null | { driveMins, shelfHrs, phone }

  if (!open || !donation) return null;

  const shelfHours = parseExpiryHours(donation.shelfLife ?? donation.expiresIn);
  const driveMins = parseInt(driveTime) || 0;
  const driveHours = driveMins / 60;

  async function handleConfirm() {
    if (!selected || confirming) return;
    if (selected === 'self' && (!driveTime || driveMins < 1)) {
      toast.error('Please enter estimated drive time');
      return;
    }

    // Check drive time vs shelf life (with 30-min buffer for parking/walking)
    if (selected === 'self' && shelfHours > 0) {
      const remainingAfterDrive = shelfHours - driveHours;
      if (remainingAfterDrive <= 0) {
        // Drive time exceeds remaining shelf life
        setTimeWarning({
          driveMins,
          shelfHrs: shelfHours,
          phone: donation.contactPhone || null,
          donorName: donation.contactName || 'Food Donor',
        });
        return; // Show warning, don't claim yet
      }
    }

    setConfirming(true);
    await onChoose(selected, selected === 'self' ? driveMins : null, claimedPortions);
    setConfirming(false);
  }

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
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        style={{
          background: '#fff', borderRadius: 20, padding: 32,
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
            {/* Warning icon + heading */}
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

            {/* Suggestion card */}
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

              {/* Donor phone */}
              {timeWarning.phone && (
                <div style={{
                  marginTop: 12, paddingTop: 12,
                  borderTop: '1px solid #fed7aa',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <a
                    href={`tel:${timeWarning.phone}`}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '10px 18px', borderRadius: 10,
                      background: '#F97316', color: '#fff', textDecoration: 'none',
                      fontWeight: 700, fontSize: 14, flex: 1, justifyContent: 'center',
                    }}
                  >
                    <Phone size={16} /> Call {timeWarning.donorName}
                  </a>
                </div>
              )}
              {!timeWarning.phone && (
                <div style={{
                  marginTop: 12, paddingTop: 12,
                  borderTop: '1px solid #fed7aa',
                  fontSize: 12, color: '#94a3b8', textAlign: 'center',
                }}>
                  No phone number shared by the donor
                </div>
              )}
            </div>

            {/* Action button */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                onClick={() => setTimeWarning(null)}
                style={{
                  padding: '12px 40px', borderRadius: 10,
                  border: '1.5px solid #e2e8f0', background: '#fff',
                  color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer',
                }}
              >
                Go Back
              </button>
            </div>
          </motion.div>
        )}

        {/* ── Normal Claim Choice UI ── */}
        {!timeWarning && (
          <>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
              How will you pick up?
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 20 }}>
              {donation.foodType || donation.type} — {donation.quantity || `${donation.portions} portions`}
              {shelfHours > 0 && <span style={{ marginLeft: 6, color: shelfHours <= 6 ? '#ef4444' : shelfHours <= 24 ? '#ea580c' : '#16a34a', fontWeight: 600 }}>
                · Expires in {shelfHours}h
              </span>}
            </p>

            {/* Self pickup option */}
            <div
              onClick={() => setSelected('self')}
              style={{
                padding: 16, borderRadius: 12, border: `2px solid ${selected === 'self' ? '#F97316' : '#e2e8f0'}`,
                background: selected === 'self' ? '#fff7ed' : '#fff',
                cursor: 'pointer', marginBottom: 10, display: 'flex', gap: 12, alignItems: 'center',
                transition: 'all 0.2s',
              }}
            >
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: selected === 'self' ? 'rgba(249,115,22,0.15)' : '#f1f5f9',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Carrot size={20} color={selected === 'self' ? '#F97316' : '#94a3b8'} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>Self Pickup</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Drive to the donor location</div>
              </div>
            </div>

            {/* Volunteer option */}
            <div
              onClick={() => setSelected('volunteer')}
              style={{
                padding: 16, borderRadius: 12, border: `2px solid ${selected === 'volunteer' ? '#3b82f6' : '#e2e8f0'}`,
                background: selected === 'volunteer' ? '#eff6ff' : '#fff',
                cursor: 'pointer', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'center',
                transition: 'all 0.2s',
              }}
            >
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: selected === 'volunteer' ? 'rgba(59,130,246,0.15)' : '#f1f5f9',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Truck size={20} color={selected === 'volunteer' ? '#3b82f6' : '#94a3b8'} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>Request Volunteer</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Someone else picks up and delivers</div>
              </div>
            </div>

            {/* Portions needed */}
            {selected && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 6 }}>
                  How many people do you need food for?
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    onClick={() => setClaimedPortions(Math.max(1, claimedPortions - 1))}
                    style={{
                      width: 36, height: 36, borderRadius: 10, border: '1.5px solid #e2e8f0',
                      background: '#fff', fontSize: 18, fontWeight: 600, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#64748b', flexShrink: 0,
                    }}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={donation.portions || 100}
                    value={claimedPortions}
                    onChange={(e) => {
                      const v = parseInt(e.target.value) || 1;
                      setClaimedPortions(Math.max(1, Math.min(v, donation.portions || 100)));
                    }}
                    style={{
                      width: 70, padding: '10px 14px', borderRadius: 10,
                      border: '1.5px solid #e2e8f0', fontSize: 16, fontWeight: 700,
                      outline: 'none', textAlign: 'center', boxSizing: 'border-box',
                      fontFamily: 'var(--font-display)',
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#F97316'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                  <button
                    onClick={() => setClaimedPortions(Math.min(donation.portions || 100, claimedPortions + 1))}
                    style={{
                      width: 36, height: 36, borderRadius: 10, border: '1.5px solid #e2e8f0',
                      background: '#fff', fontSize: 18, fontWeight: 600, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#64748b', flexShrink: 0,
                    }}
                  >
                    +
                  </button>
                  <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>
                    of {donation.portions} available
                  </span>
                </div>
                {claimedPortions < (donation.portions || 0) && (
                  <div style={{
                    marginTop: 8, padding: '8px 12px', borderRadius: 8,
                    background: 'rgba(34,197,94,0.08)', border: '1px solid #bbf7d0',
                    fontSize: 12, fontWeight: 600, color: '#15803d',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    <Check size={13} />
                    {donation.portions - claimedPortions} portions will stay available for others
                  </div>
                )}
              </div>
            )}

            {/* Drive time for self pickup */}
            {selected === 'self' && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 6 }}>
                  Estimated drive time (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  value={driveTime}
                  onChange={(e) => setDriveTime(e.target.value)}
                  placeholder="e.g. 15"
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 10,
                    border: '1.5px solid #e2e8f0', fontSize: 14,
                    outline: 'none', boxSizing: 'border-box',
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#F97316'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
                {/* Live time indicator */}
                {driveMins > 0 && shelfHours > 0 && (
                  <div style={{
                    marginTop: 8, padding: '8px 12px', borderRadius: 8,
                    background: driveHours >= shelfHours ? 'rgba(239,68,68,0.08)' : driveHours >= shelfHours * 0.7 ? 'rgba(234,179,8,0.08)' : 'rgba(34,197,94,0.08)',
                    border: `1px solid ${driveHours >= shelfHours ? '#fecaca' : driveHours >= shelfHours * 0.7 ? '#fef3c7' : '#bbf7d0'}`,
                    fontSize: 12, fontWeight: 600,
                    color: driveHours >= shelfHours ? '#dc2626' : driveHours >= shelfHours * 0.7 ? '#b45309' : '#15803d',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    {driveHours >= shelfHours ? <AlertTriangle size={13} /> : <Clock size={13} />}
                    {driveHours >= shelfHours
                      ? `Food may expire before you arrive (${shelfHours}h left, ${driveMins}m drive)`
                      : driveHours >= shelfHours * 0.7
                        ? `Tight — only ${Math.round((shelfHours - driveHours) * 60)}min buffer after arrival`
                        : `You'll have ~${Math.round((shelfHours - driveHours) * 60)}min after arrival`
                    }
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={onClose}
                style={{
                  flex: 1, padding: '12px 16px', borderRadius: 10,
                  border: '1.5px solid #e2e8f0', background: '#fff',
                  color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={!selected || confirming}
                style={{
                  flex: 1, padding: '12px 16px', borderRadius: 10,
                  border: 'none',
                  background: selected ? (selected === 'self' ? '#F97316' : '#3b82f6') : '#e2e8f0',
                  color: selected ? '#fff' : '#94a3b8',
                  fontWeight: 600, fontSize: 14, cursor: selected ? 'pointer' : 'not-allowed',
                }}
              >
                {confirming ? 'Processing...' : 'Confirm'}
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

function PopupContent({ donation, onClaim }) {
 const hours = parseExpiryHours(donation.shelfLife ?? donation.expiresIn);
 const isUserDonation = isOwnDonation(donation);
 const isClaimed = donation.status === 'claimed';
 const isVolReq = donation.status === 'volunteer_requested';
 const isVolAcc = donation.status === 'volunteer_accepted';
 const isDelivered = donation.status === 'delivered';
 const isBusy = isClaimed || isVolReq || isVolAcc || isDelivered;

 return (
 <div className="popup-content">
 <div className="popup-header">
 <span className="popup-donor">{donation.donor || donation.foodType || 'Food Donation'}</span>
 {isUserDonation && <span style={{ fontSize: 10, background: '#fff7ed', color: '#ea580c', border: '1px solid #fed7aa', borderRadius: 12, padding: '2px 8px', fontWeight: 600 }}>Yours</span>}
 </div>
 <div className="popup-meta">{donation.type || donation.foodType} &middot; {donation.quantity || `${donation.portions} portions`}</div>
 <div className="popup-expiry">
 <span className={getBadgeClass(donation.expiryStatus || (hours <= 6 ? 'critical' : hours <= 24 ? 'expiring' : 'fresh'))}>
 {isDelivered ? 'Delivered' : isBusy ? 'Claimed' : `Expires in ${hours}h`}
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
 {isVolReq ? ' Waiting for volunteer' : isVolAcc ? ' Volunteer assigned' : `Claimed by ${donation.claimedBy?.name || 'someone'}`}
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
 const hours = parseExpiryHours(donation.shelfLife ?? donation.expiresIn);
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
   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
     <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
       <span className={getBadgeClass(donation.expiryStatus || (hours <= 6 ? 'critical' : hours <= 24 ? 'expiring' : 'fresh'))}>
         {isDelivered ? 'Delivered' : isBusy ? 'Claimed' : `${hours}h left`}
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

 // Filter: first by proximity (large radius so all are included when no profile),
 // then by category. The old code passed activeFilter as radiusKm which caused
 // a NaN comparison that hid ALL donations.
 const nearbyDonations = filterByProximity(donations, profile?.lat, profile?.lng, 50);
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
       toast.success('Volunteer request sent!');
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
