import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Phone, MapPin, Clock, Leaf, Truck, Loader2, AlertTriangle, Navigation, Bot, Target, Lightbulb, Utensils, Carrot, Sparkles } from 'lucide-react';
import { findBestMatches } from '../utils/aiEngine';
import mockRecipients from '../data/mockRecipients';
import TextReveal from './TextReveal';
import { getUserProfile } from '../utils/userProfile';
import liquidMotion from '../utils/liquidMotion';

/* City name → approximate coordinates lookup */
const CITY_COORDS = {
 // India
 'delhi': [28.6139, 77.2090], 'new delhi': [28.6139, 77.2090], 'old delhi': [28.6280, 77.2195],
 'mumbai': [19.0760, 72.8777], 'bangalore': [12.9716, 77.5946], 'bengaluru': [12.9716, 77.5946],
 'chennai': [13.0827, 80.2707], 'kolkata': [22.5726, 88.3639], 'hyderabad': [17.3850, 78.4867],
 'pune': [18.5204, 73.8567],
 // UK
 'london': [51.5074, -0.1278], 'manchester': [53.4808, -2.2426], 'birmingham': [52.4862, -1.8904],
 'leeds': [53.8008, -1.5491], 'glasgow': [55.8642, -4.2518],
 // Nigeria
 'lagos': [6.5244, 3.3792], 'abuja': [9.0579, 7.4951],
 // Brazil
 'sao paulo': [-23.5505, -46.6333], 'rio de janeiro': [-22.9068, -43.1729], 'brasilia': [-15.7975, -47.8919],
 // Japan
 'tokyo': [35.6762, 139.6503], 'osaka': [34.6937, 135.5023], 'kyoto': [35.0116, 135.7681],
 // Australia
 'sydney': [-33.8688, 151.2093], 'melbourne': [-37.8136, 144.9631], 'brisbane': [-27.4698, 153.0251],
 // Germany
 'berlin': [52.52, 13.405], 'munich': [48.1351, 11.582], 'hamburg': [53.5511, 9.9937],
 // Kenya
 'nairobi': [-1.2921, 36.8219], 'mombasa': [-4.0435, 39.6682],
 // UAE
 'dubai': [25.2048, 55.2708], 'abu dhabi': [24.4539, 54.3773], 'sharjah': [25.3463, 55.4209],
 // Canada
 'toronto': [43.6532, -79.3832], 'vancouver': [49.2827, -123.1207], 'montreal': [45.5017, -73.5673],
 // France
 'paris': [48.8566, 2.3522], 'lyon': [45.764, 4.8357], 'marseille': [43.2965, 5.3698],
 // South Africa
 'cape town': [-33.9249, 18.4241], 'johannesburg': [-26.2041, 28.0473], 'durban': [-29.8587, 31.0218],
 // USA
 'new york': [40.7128, -74.006], 'los angeles': [34.0522, -118.2437], 'chicago': [41.8781, -87.6298],
 'houston': [29.7604, -95.3698], 'austin': [30.2672, -97.7431], 'seattle': [47.6062, -122.3321],
 'san francisco': [37.7749, -122.4194], 'boston': [42.3601, -71.0589], 'miami': [25.7617, -80.1918],
 'denver': [39.7392, -104.9903],
};

function resolveCoordinates(locationStr) {
 if (!locationStr) return null;
 const input = locationStr.trim().toLowerCase().replace(/[,\s]+/g, ' ');
 // Direct city match
 if (CITY_COORDS[input]) return CITY_COORDS[input];
 // Try partial match (e.g. "new delhi, india" → "new delhi")
 for (const [key, coords] of Object.entries(CITY_COORDS)) {
 if (input.includes(key)) return coords;
 }
 // Try numeric lat,lng format
 const parts = locationStr.split(',');
 if (parts.length === 2) {
 const lat = parseFloat(parts[0].trim());
 const lng = parseFloat(parts[1].trim());
 if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
 }
 return null;
}

/* ------------------------------------------------------------------ */
/* Scoped CSS */
/* ------------------------------------------------------------------ */

const scopedCSS = `
 .matcher-section {
 padding: 100px 0;
 background: #ffffff;
 font-family: var(--font-display);
 }
 .matcher-wrapper { max-width: 1200px; margin: 0 auto; padding: 0 20px; }

 .matcher-flex { display: flex; gap: 24px; align-items: flex-start; }
 .matcher-form-col { flex: 1; max-width: 480px; }
 .matcher-results-col { flex: 1; min-width: 0; }

 .matcher-card {
 background: #ffffff;
 border: 1px solid #e2e8f0;
 border-radius: 16px;
 padding: 28px;
 box-shadow: 0 4px 20px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.04);
 }
 .matcher-card h3 {
 font-size: 20px;
 font-weight: 700;
 color: var(--text-primary);
 margin-bottom: 24px;
 display: flex;
 align-items: center;
 gap: 10px;
 font-family: var(--font-display);
 }

 .form-group { margin-bottom: 20px; }
 .form-label {
 display: block;
 font-size: 14px;
 font-weight: 600;
 color: var(--text-body);
 margin-bottom: 8px;
 font-family: var(--font-display);
 }
 .form-select {
 width: 100%;
 background: #ffffff;
 color: var(--text-primary);
 border: 1px solid #e2e8f0;
 border-radius: 12px;
 padding: 12px 16px;
 font-size: 15px;
 font-family: var(--font-display);
 appearance: none;
 cursor: pointer;
 outline: none;
 transition: border-color 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
 }
 .form-select:focus {
 border-color: #F97316;
 box-shadow: 0 0 0 3px rgba(249,115,22,0.1);
 }
 .form-select option {
 font-family: var(--font-display);
 }

 .form-input {
 width: 100%;
 background: #ffffff;
 color: var(--text-primary);
 border: 1px solid #e2e8f0;
 border-radius: 12px;
 padding: 12px 16px;
 font-size: 15px;
 font-family: var(--font-display);
 outline: none;
 transition: border-color 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
 }
 .form-input:focus {
 border-color: #F97316;
 box-shadow: 0 0 0 3px rgba(249,115,22,0.1);
 }
 .form-input::placeholder { color: #94a3b8; }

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
 background: #e2e8f0;
 border-radius: 3px;
 outline: none;
 }
 .range-input::-webkit-slider-thumb {
 -webkit-appearance: none;
 width: 20px;
 height: 20px;
 border-radius: 50%;
 background: #F97316;
 cursor: pointer;
 border: 2px solid #ffffff;
 box-shadow: 0 0 8px rgba(249,115,22,0.4);
 }
 .range-input::-moz-range-thumb {
 width: 20px;
 height: 20px;
 border-radius: 50%;
 background: #F97316;
 cursor: pointer;
 border: 2px solid #ffffff;
 }
 .range-value {
 min-width: 50px;
 text-align: center;
 font-size: 16px;
 font-weight: 700;
 padding: 4px 10px;
 border-radius: 8px;
 background: rgba(249,115,22,0.06);
 color: var(--text-primary);
 font-family: var(--font-display);
 }

 .checkbox-group { display: flex; flex-wrap: wrap; gap: 10px; }
 .checkbox-item {
 display: flex;
 align-items: center;
 gap: 8px;
 padding: 8px 14px;
 border-radius: 10px;
 border: 1px solid #e2e8f0;
 background: #ffffff;
 cursor: pointer;
 transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
 font-size: 13px;
 font-weight: 600;
 color: var(--text-body);
 user-select: none;
 font-family: var(--font-display);
 }
 .checkbox-item:hover { border-color: #F97316; }
 .checkbox-item.checked {
 background: rgba(249,115,22,0.1);
 border-color: #F97316;
 color: #EA580C;
 }
 .checkbox-item input { display: none; }

 .find-btn {
 width: 100%;
 background: #F97316;
 color: #fff;
 border: none;
 padding: 16px 32px;
 border-radius: 12px;
 font-size: 17px;
 font-weight: 700;
 font-family: var(--font-display);
 cursor: pointer;
 transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
 display: flex;
 align-items: center;
 justify-content: center;
 gap: 10px;
 margin-top: 8px;
 }
 .find-btn:hover {
 background: #EA580C;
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
 color: #94a3b8;
 }
 .results-placeholder-icon { font-size: 48px; margin-bottom: 16px; }

 .match-card {
 background: #ffffff;
 border: 1px solid #e2e8f0;
 border-radius: 16px;
 padding: 24px;
 margin-bottom: 16px;
 box-shadow: 0 4px 20px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.04);
 }

 .match-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; flex-wrap: wrap; gap: 10px; }
 .match-name { font-size: 18px; font-weight: 700; color: var(--text-primary); font-family: var(--font-display); }
 .match-type-badge {
 padding: 4px 12px;
 border-radius: 20px;
 font-size: 12px;
 font-weight: 600;
 background: rgba(249,115,22,0.1);
 color: #EA580C;
 border: 1px solid rgba(249,115,22,0.3);
 font-family: var(--font-display);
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
 .score-number { font-size: 26px; font-weight: 800; line-height: 1; font-family: var(--font-display); }
 .score-label { font-size: 11px; color: #94a3b8; margin-top: 2px; }
 .score-text { text-align: center; font-size: 13px; color: #94a3b8; margin-bottom: 12px; font-family: var(--font-display); }

 .match-reason {
 font-size: 14px;
 color: var(--text-body);
 line-height: 1.6;
 margin-bottom: 12px;
 font-family: var(--font-display);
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
 color: #94a3b8;
 font-family: var(--font-display);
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
 font-family: var(--font-display);
 animation: urgent-pulse 1.5s ease-in-out infinite;
 }
 @keyframes urgent-pulse {
 0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0); }
 50% { box-shadow: 0 0 16px 2px rgba(239,68,68,0.25); }
 }

 .match-advice {
 display: flex;
 align-items: flex-start;
 gap: 6px;
 font-size: 13px;
 color: #94a3b8;
 font-style: italic;
 margin-bottom: 14px;
 line-height: 1.5;
 font-family: var(--font-display);
 }

 .match-actions { display: flex; gap: 10px; flex-wrap: wrap; }
 .match-btn-contact {
 background: linear-gradient(135deg, #F97316, #FB923C);
 color: #fff;
 border: none;
 padding: 10px 20px;
 border-radius: 12px;
 font-size: 13px;
 font-weight: 600;
 font-family: var(--font-display);
 cursor: pointer;
 transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
 display: flex;
 align-items: center;
 gap: 6px;
 }
 .match-btn-contact:hover { box-shadow: 0 6px 20px rgba(249,115,22,0.4); transform: translateY(-1px); }
 .match-btn-directions {
 background: transparent;
 color: var(--text-body);
 border: 1px solid #e2e8f0;
 padding: 10px 20px;
 border-radius: 12px;
 font-size: 13px;
 font-weight: 600;
 font-family: var(--font-display);
 cursor: pointer;
 display: flex;
 align-items: center;
 gap: 6px;
 transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
 text-decoration: none;
 }
 .match-btn-directions:hover { border-color: #F97316; color: #EA580C; }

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
 background: #F97316;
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
/* Food type options */
/* ------------------------------------------------------------------ */

const FOOD_TYPES = [
 { value: 'cooked', label: 'Cooked Meals', category: 'cooked' },
 { value: 'raw', label: 'Fresh Produce', category: 'raw' },
 { value: 'bakery', label: 'Bakery', category: 'bakery' },
 { value: 'packaged', label: 'Packaged', category: 'packaged' },
 { value: 'dairy', label: 'Dairy', category: 'dairy' },
];

const SPECIAL_REQUIREMENTS = [
 { key: 'vegetarian', label: 'Vegetarian', Icon: Leaf },
 { key: 'halal', label: 'Halal', Icon: Utensils },
 { key: 'nuts', label: 'Contains Nuts', Icon: Carrot },
 { key: 'refrigeration', label: 'Needs Refrigeration', Icon: AlertTriangle },
];

/* ------------------------------------------------------------------ */
/* Score color */
/* ------------------------------------------------------------------ */

function getScoreColor(score) {
 if (score >= 90) return '#F97316';
 if (score >= 70) return '#eab308';
 return '#EF4444';
}

/* ------------------------------------------------------------------ */
/* Tilt Card — 3D hover effect */
/* ------------------------------------------------------------------ */

function TiltCard({ children, className, ariaLabel }) {
 const ref = useRef(null);
 const [tiltStyle, setTiltStyle] = useState({});

 const onMouseMove = (e) => {
 const el = ref.current;
 if (!el) return;
 const rect = el.getBoundingClientRect();
 const x = e.clientX - rect.left;
 const y = e.clientY - rect.top;
 const centerX = rect.width / 2;
 const centerY = rect.height / 2;
 const rotateX = ((y - centerY) / centerY) * -5;
 const rotateY = ((x - centerX) / centerX) * 5;
 setTiltStyle({
 transform: `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`,
 boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
 });
 };

 const onMouseLeave = () => {
 setTiltStyle({
 transform: 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)',
 boxShadow: '',
 });
 };

 const onKeyDown = (e) => {
 if (e.key === 'Escape') {
 setTiltStyle({
 transform: 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)',
 boxShadow: '',
 });
 e.currentTarget.blur();
 } else if (e.key === 'Enter' || e.key === ' ') {
 e.preventDefault();
 setTiltStyle({
 transform: 'perspective(800px) rotateX(-3deg) rotateY(0deg) translateY(-3px)',
 boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
 });
 }
 };

 const onFocus = () => {
 setTiltStyle({
 transform: 'perspective(800px) rotateX(-3deg) rotateY(0deg) translateY(-3px)',
 boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
 });
 };

 const onBlur = () => {
 setTiltStyle({
 transform: 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)',
 boxShadow: '',
 });
 };

 return (
 <div
 ref={ref}
 className={className}
 tabIndex={0}
 role="article"
 aria-label={ariaLabel || 'Match result card'}
 style={{ transition: 'transform 0.3s ease, box-shadow 0.3s ease', outline: 'none', ...tiltStyle }}
 onMouseMove={onMouseMove}
 onMouseLeave={onMouseLeave}
 onKeyDown={onKeyDown}
 onFocus={onFocus}
 onBlur={onBlur}
 >
 {children}
 </div>
 );
}

/* ------------------------------------------------------------------ */
/* Main Component */
/* ------------------------------------------------------------------ */

export default function SmartMatcher() {
 const [foodType, setFoodType] = useState('cooked');
 const [quantity, setQuantity] = useState(10);
 const [location, setLocation] = useState(() => {
 const profile = getUserProfile();
 return profile?.city || '';
 });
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

 const coords = resolveCoordinates(location) || [28.6139 + (Math.random() - 0.5) * 0.1, 77.2090 + (Math.random() - 0.5) * 0.1];
 const donation = {
 id: 'D-FORM',
 donor: 'You',
 type: FOOD_TYPES.find((f) => f.value === foodType)?.label || 'Cooked Meals',
 category: FOOD_TYPES.find((f) => f.value === foodType)?.category || 'cooked',
 quantity: `${quantity} portions`,
 kg: quantity * 0.4,
 expiresIn: `${expiryHours}hrs`,
 expiryStatus: expiryHours < 6 ? 'critical' : expiryHours < 24 ? 'expiring' : 'fresh',
 lat: coords[0],
 lng: coords[1],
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

 <section id="match" className="matcher-section liquid-glass liquid-glass--animated">
 <div className="matcher-wrapper">
 {/* Header */}
 <TextReveal text="Smart Rescue Matcher" as="h2" className="section-title" stagger={0.04} delay={0.1} />
 <p className="section-subtitle">AI Finds the Perfect Match in Seconds</p>

 <div className="matcher-flex">
 {/* Left Column — Form */}
 <div className="matcher-form-col">
 <motion.div
 className="matcher-card"
 initial={{ opacity: 0, y: 30 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ type: 'spring', stiffness: 100, damping: 15 }}
 >
 <h3><Target size={20} /> Your Donation Details</h3>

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
 <div style={{ display: 'flex', gap: 8 }}>
 <input
 type="text"
 className="form-input"
 placeholder="e.g. New York, NY"
 value={location}
 onChange={(e) => setLocation(e.target.value)}
 style={{ flex: 1 }}
 />
 <motion.button
 type="button"
 onClick={() => {
 if (!navigator.geolocation) return;
 navigator.geolocation.getCurrentPosition(
 (pos) => {
 setLocation(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
 },
 () => {},
 { enableHighAccuracy: false, timeout: 8000 }
 );
 }}
 whileHover={{ scale: 1.05 }}
 whileTap={{ scale: 0.95 }}
 transition={liquidMotion.button}
 style={{
 padding: '10px 14px',
 borderRadius: 10,
 border: '1px solid #e2e8f0',
 background: '#fff',
 color: '#F97316',
 fontSize: 13,
 fontWeight: 600,
 cursor: 'pointer',
 display: 'flex',
 alignItems: 'center',
 gap: 4,
 whiteSpace: 'nowrap',
 fontFamily: 'var(--font-display)',
 }}
 >
 
 </motion.button>
 </div>
 </div>

 {/* Expiry Hours */}
 <div className="form-group">
 <label className="form-label">
 Hours Until Expiry: <span style={{ color: expiryColor, fontWeight: 700, fontFamily: 'var(--font-display)' }}>{expiryHours}h</span>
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
 <req.Icon size={14} />
 {req.label}
 </div>
 ))}
 </div>
 </div>

 {/* Find Button */}
 <motion.button
 className="find-btn"
 onClick={handleSubmit}
 disabled={loading || !location.trim()}
 whileHover={{ scale: 1.04 }}
 whileTap={{ scale: 0.96 }}
 transition={liquidMotion.button}
 >
 {loading ? (
 <>
 <Loader2 size={20} className="spinner" />
 AI is matching...
 </>
 ) : (
 <>
 <Search size={20} />
 Find Best Match
 </>
 )}
 </motion.button>
 </motion.div>
 </div>

 {/* Right Column — Results */}
 <div className="matcher-results-col">
 <AnimatePresence mode="wait">
 {loading && (
 <motion.div
 key="loading"
 className="matcher-card"
 initial={{ opacity: 0, scale: 0.95 }}
 animate={{ opacity: 1, scale: 1 }}
 exit={{ opacity: 0, scale: 0.95 }}
 transition={{ type: 'spring', stiffness: 120, damping: 15 }}
 >
 <div className="loading-overlay">
 <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'center' }}>
 <Bot size={48} />
 </div>
 <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, fontFamily: 'var(--font-display)' }}>
 AI is finding the best matches...
 </div>
 <div style={{ fontSize: 14, color: '#94a3b8', marginBottom: 16, fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: 6 }}>
 Analyzing distance, capacity, and dietary compatibility
 </div>
 <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center', marginBottom: 12 }}>
   <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
   <span style={{ fontSize: 12, color: '#94a3b8', fontFamily: 'var(--font-display)' }}>Powered by Gemini AI</span>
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
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 exit={{ opacity: 0, y: -20 }}
 transition={{ type: 'spring', stiffness: 100, damping: 14 }}
 >
 <div className="results-placeholder">
 <div className="results-placeholder-icon">
 <Target size={48} />
 </div>
 <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, fontFamily: 'var(--font-display)' }}>
 Fill the form and click <span style={{ color: '#F97316' }}>Find Best Match</span> to see AI-powered results
 </div>
 <div style={{ fontSize: 13, lineHeight: 1.6, fontFamily: 'var(--font-display)' }}>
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
 transition={{ type: 'spring', stiffness: 80, damping: 14 }}
 >
 {/* No matches near you */}
 {results.matches.length === 0 && (
 <motion.div
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 style={{
 textAlign: 'center',
 padding: '40px 24px',
 background: '#ffffff',
 border: '1px solid #e2e8f0',
 borderRadius: 16,
 boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
 }}
 >
 <div style={{ fontSize: 48, marginBottom: 12 }}></div>
 <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: '0 0 8px', fontFamily: 'var(--font-display)' }}>
 No recipients found nearby
 </h3>
 <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, margin: 0, fontFamily: 'var(--font-display)' }}>
 There are no food banks or shelters within 50 km of your location
 ({location || 'your city'}). Try expanding the search area or contact
 local food banks directly.
 </p>
 </motion.div>
 )}

 {/* Match Cards */}
 {results.matches.map((match, index) => {
 const scoreColor = getScoreColor(match.matchScore);
 const recipient = mockRecipients.find((r) => r.id === match.recipientId);
 const dist = match.distanceKm;
 const travelTime = dist < 1 ? 5 : Math.round(dist * 3 + 10);

 return (
 <motion.div
 key={match.recipientId}
 initial={{ opacity: 0, y: 30 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ type: 'spring', stiffness: 90, damping: 13, delay: index * 0.15 }}
 whileHover={{ y: -4 }}
 whileTap={{ scale: 0.98 }}
 >
 <TiltCard className="match-card" ariaLabel={`Match: ${match.recipientName}, score ${match.matchScore} percent`}>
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
 {dist < 1 ? '<1' : dist} km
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
 URGENT — High Priority Recipient
 </div>
 )}

 {/* Advice */}
 <div className="match-advice">
 <Lightbulb size={14} style={{ flexShrink: 0, marginTop: 2 }} />
 {match.transportSuggestion}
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
 Contact Now
 </button>
 <a
 className="match-btn-directions"
 href={`https://www.google.com/maps/dir/?api=1&destination=${recipient?.lat || 40.7128},${recipient?.lng || -74.006}`}
 target="_blank"
 rel="noopener noreferrer"
 >
 <Navigation size={14} />
 Get Directions
 </a>
 </div>
 </TiltCard>
 </motion.div>
 );
 })}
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
