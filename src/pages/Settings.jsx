import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, MapPin, Save, LogOut, CheckCircle, Phone, User, Utensils, Heart, Truck } from 'lucide-react';
import Map, { Marker } from 'react-map-gl/maplibre';
import toast from 'react-hot-toast';
import { clearAllUserData } from '../utils/storage';
import { validateLandLocation } from '../utils/userProfile';

const USER_PROFILE_KEY = 'servo_user_profile';

const COUNTRIES = [
  { name: 'United States', code: 'US' },
  { name: 'United Kingdom', code: 'GB' },
  { name: 'India', code: 'IN' },
  { name: 'Nigeria', code: 'NG' },
  { name: 'Brazil', code: 'BR' },
  { name: 'Japan', code: 'JP' },
  { name: 'Australia', code: 'AU' },
  { name: 'Germany', code: 'DE' },
  { name: 'Kenya', code: 'KE' },
  { name: 'UAE', code: 'AE' },
  { name: 'Canada', code: 'CA' },
  { name: 'France', code: 'FR' },
  { name: 'South Africa', code: 'ZA' },
];

function detectCountryFromCoords(lat, lng) {
  const boxes = [
    { code: 'IN', minLat: 6, maxLat: 37, minLng: 68, maxLng: 98 },
    { code: 'US', minLat: 24, maxLat: 50, minLng: -125, maxLng: -66 },
    { code: 'GB', minLat: 49, maxLat: 61, minLng: -11, maxLng: 2 },
    { code: 'NG', minLat: 4, maxLat: 14, minLng: 3, maxLng: 15 },
    { code: 'BR', minLat: -34, maxLat: 5, minLng: -74, maxLng: -35 },
    { code: 'JP', minLat: 24, maxLat: 46, minLng: 122, maxLng: 154 },
    { code: 'AU', minLat: -44, maxLat: -10, minLng: 113, maxLng: 154 },
    { code: 'DE', minLat: 47, maxLat: 55, minLng: 6, maxLng: 15 },
    { code: 'KE', minLat: -5, maxLat: 5, minLng: 34, maxLng: 42 },
    { code: 'AE', minLat: 22, maxLat: 26, minLng: 51, maxLng: 56 },
    { code: 'CA', minLat: 42, maxLat: 83, minLng: -141, maxLng: -52 },
    { code: 'FR', minLat: 42, maxLat: 51, minLng: -5, maxLng: 10 },
    { code: 'ZA', minLat: -35, maxLat: -22, minLng: 16, maxLng: 33 },
  ];
  for (const b of boxes) {
    if (lat >= b.minLat && lat <= b.maxLat && lng >= b.minLng && lng <= b.maxLng) return b.code;
  }
  return 'XX';
}

function getFlag(code) {
  if (!code || code === 'XX') return '\u{1F30D}';
  const flags = {
    US: '\u{1F1FA}\u{1F1F8}', GB: '\u{1F1EC}\u{1F1E7}', IN: '\u{1F1EE}\u{1F1F3}', NG: '\u{1F1F3}\u{1F1EC}', BR: '\u{1F1E7}\u{1F1F7}',
    JP: '\u{1F1EF}\u{1F1F5}', AU: '\u{1F1E6}\u{1F1FA}', DE: '\u{1F1E9}\u{1F1EA}', KE: '\u{1F1F0}\u{1F1EA}', AE: '\u{1F1E6}\u{1F1EA}',
    CA: '\u{1F1E8}\u{1F1E6}', FR: '\u{1F1EB}\u{1F1F7}', ZA: '\u{1F1FF}\u{1F1E6}',
  };
  return flags[code] || '\u{1F30D}';
}

function maskPhone(phone) {
  if (!phone) return '';
  const clean = phone.replace(/\s/g, '');
  if (clean.length <= 4) return clean;
  // Keep first 3 and last 3, mask the middle
  return clean.slice(0, 3) + '*'.repeat(Math.max(0, clean.length - 6)) + clean.slice(-3);
}

export default function Settings() {
  const navigate = useNavigate();
  const mapRef = useRef(null);

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_PROFILE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  const [pinPosition, setPinPosition] = useState(() => {
    if (profile?.lat && profile?.lng) return [profile.lat, profile.lng];
    return null;
  });
  const [detectedCountry, setDetectedCountry] = useState(() => {
    if (profile?.countryCode) {
      const c = COUNTRIES.find(c => c.code === profile.countryCode);
      return { code: profile.countryCode, name: c?.name || profile.country || 'Unknown' };
    }
    return null;
  });
  const [saved, setSaved] = useState(false);
  const [editName, setEditName] = useState(() => profile?.name || '');
  const [editPhone, setEditPhone] = useState(() => profile?.phone || '');
  const [locationError, setLocationError] = useState('');

  const handleMapLoad = useCallback((e) => {
    mapRef.current = e.target;
  }, []);

  const handleMapClick = useCallback(async (e) => {
    const { lngLat } = e;
    setLocationError('');
    setPinPosition([lngLat.lat, lngLat.lng]);
    const countryCode = detectCountryFromCoords(lngLat.lat, lngLat.lng);
    const country = COUNTRIES.find((c) => c.code === countryCode);
    setDetectedCountry({
      code: countryCode,
      name: country?.name || 'Your Location',
    });

    const result = await validateLandLocation(lngLat.lat, lngLat.lng);
    if (!result.valid) {
      setLocationError(result.reason);
      setPinPosition(null);
    }
  }, []);

  useEffect(() => {
    if (mapRef.current && pinPosition) {
      mapRef.current.flyTo({ center: [pinPosition[1], pinPosition[0]], zoom: 13 });
    }
  }, [pinPosition]);

  function handleSave() {
    if (!pinPosition || !detectedCountry || locationError) return;
    const newProfile = {
      ...(profile || {}),
      name: editName.trim() || profile?.name || '',
      phone: editPhone.trim() || profile?.phone || '',
      lat: pinPosition[0],
      lng: pinPosition[1],
      country: detectedCountry.name,
      countryCode: detectedCountry.code,
      center: pinPosition,
      zoom: 13,
    };
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(newProfile));
    setProfile(newProfile);
    setSaved(true);
    toast.success('Settings saved!');
    setTimeout(() => setSaved(false), 2000);
  }

  function handleLogout() {
    clearAllUserData();
    localStorage.removeItem('servo_welcome_done');
    localStorage.removeItem(USER_PROFILE_KEY);
    toast.success('Logged out. Redirecting to onboarding...');
    navigate('/');
    window.scrollTo(0, 0);
  }

  const mapCenter = pinPosition || [20, 0];
  const mapZoom = pinPosition ? 13 : 2;

  return (
    <div style={{ minHeight: '100vh', paddingTop: 100, paddingBottom: 80 }}>
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '0 24px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: 8,
            fontFamily: 'var(--font-display)',
          }}>
            Settings
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: 40, fontFamily: 'var(--font-display)' }}>
            Update your location by dropping a new pin on the map.
          </p>
        </motion.div>

        {/* Current Profile */}
        {profile && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 16,
              padding: 24,
              marginBottom: 32,
            }}
          >
            {/* Name — editable */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <User size={20} color="#fff" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500, fontFamily: 'var(--font-display)', display: 'block', marginBottom: 4 }}>
                  Display Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Your name"
                  style={{
                    width: '100%', padding: '8px 12px', borderRadius: 8,
                    border: '1.5px solid #e2e8f0', fontSize: '1rem', fontWeight: 600,
                    color: '#0f172a', outline: 'none', boxSizing: 'border-box',
                    fontFamily: 'var(--font-display)', background: '#fff',
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#F97316'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>
            </div>

            {/* Role */}
            {profile.role && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {profile.role === 'donor' && <Utensils size={20} color="#fff" />}
                  {profile.role === 'recipient' && <Heart size={20} color="#fff" />}
                  {profile.role === 'volunteer' && <Truck size={20} color="#fff" />}
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500, fontFamily: 'var(--font-display)' }}>
                    Role
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a', fontFamily: 'var(--font-display)', textTransform: 'capitalize' }}>
                    {profile.role}
                  </div>
                </div>
              </div>
            )}

            {/* Phone — editable */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Phone size={20} color="#fff" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500, fontFamily: 'var(--font-display)', display: 'block', marginBottom: 4 }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="Your phone number"
                  style={{
                    width: '100%', padding: '8px 12px', borderRadius: 8,
                    border: '1.5px solid #e2e8f0', fontSize: '1rem', fontWeight: 600,
                    color: '#0f172a', outline: 'none', boxSizing: 'border-box',
                    fontFamily: 'var(--font-display)', background: '#fff',
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#F97316'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>
            </div>

            {/* Location */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Globe size={20} color="#fff" />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500, fontFamily: 'var(--font-display)' }}>
                  Current Location
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a', fontFamily: 'var(--font-display)' }}>
                  {profile.country} — {profile.lat?.toFixed(4)}, {profile.lng?.toFixed(4)}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ marginBottom: 24 }}
        >
          <label style={{
            display: 'block', fontSize: '0.85rem', fontWeight: 600,
            color: 'var(--text-body)', marginBottom: 8, fontFamily: 'var(--font-display)',
          }}>
            Tap the map to change your location
          </label>
          <div style={{
            height: 350,
            borderRadius: 16,
            overflow: 'hidden',
            border: '1px solid var(--border)',
          }}>
            <Map
              initialViewState={{
                longitude: mapCenter[1],
                latitude: mapCenter[0],
                zoom: mapZoom,
              }}
              minZoom={2}
              mapStyle="https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
              projection="globe"
              style={{ height: '100%', width: '100%' }}
              onClick={handleMapClick}
              onLoad={handleMapLoad}
            >
              {pinPosition && (
                <Marker longitude={pinPosition[1]} latitude={pinPosition[0]} anchor="bottom">
                  <div style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50% 50% 50% 0',
                    background: '#F97316',
                    transform: 'rotate(-45deg)',
                    border: '3px solid #fff',
                    boxShadow: '0 2px 8px rgba(249,115,22,0.4)',
                  }}>
                    <div style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#fff',
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                    }} />
                  </div>
                </Marker>
              )}
            </Map>
          </div>

          {/* Location Error */}
          {locationError && (
            <div style={{
              marginTop: 12,
              padding: '10px 16px',
              background: '#fef2f2',
              borderRadius: 10,
              border: '1px solid #fecaca',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span style={{ fontSize: '0.85rem', color: '#dc2626', fontWeight: 600 }}>
                ⚠️ {locationError}
              </span>
            </div>
          )}

          {/* Detected Location */}
          {pinPosition && detectedCountry && (
            <div style={{
              marginTop: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 16px',
              background: 'var(--bg-subtle)',
              borderRadius: 10,
              border: '1px solid var(--border)',
            }}>
              <MapPin size={16} color="#F97316" />
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                {getFlag(detectedCountry.code)} {detectedCountry.name} — {pinPosition[0].toFixed(4)}, {pinPosition[1].toFixed(4)}
              </span>
            </div>
          )}
        </motion.div>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}
        >
          <button
            onClick={handleSave}
            disabled={!pinPosition}
            style={{
              padding: '14px 28px', fontSize: '0.95rem', fontWeight: 600,
              borderRadius: 12, border: 'none', cursor: pinPosition ? 'pointer' : 'not-allowed',
              background: saved ? '#22c55e' : 'linear-gradient(135deg, #F97316, #EA580C)',
              color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 8,
              fontFamily: 'var(--font-display)',
              opacity: pinPosition ? 1 : 0.5,
              transition: 'all 0.3s',
            }}
          >
            {saved ? <><CheckCircle size={16} /> Saved</> : <><Save size={16} /> Save Changes</>}
          </button>

          <button
            onClick={handleLogout}
            style={{
              padding: '14px 28px', fontSize: '0.95rem', fontWeight: 600,
              borderRadius: 12, border: '1.5px solid #e2e8f0', cursor: 'pointer',
              background: 'var(--bg-card)', color: 'var(--text-secondary)',
              display: 'inline-flex', alignItems: 'center', gap: 8,
              fontFamily: 'var(--font-display)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => { e.target.style.borderColor = '#f87171'; e.target.style.color = '#ef4444'; }}
            onMouseLeave={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.color = '#64748b'; }}
          >
            <LogOut size={16} /> Logout
          </button>
        </motion.div>

        {/* Info Box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={{
            marginTop: 40, padding: 20, borderRadius: 12,
            background: 'rgba(249,115,22,0.04)', border: '1px solid rgba(249,115,22,0.12)',
          }}
        >
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, fontFamily: 'var(--font-display)', margin: 0 }}>
            📍 Tap the map to drop a pin at your exact location. This determines which donations appear on your map and helps us match you with nearby rescues.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
