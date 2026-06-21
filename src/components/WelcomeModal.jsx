import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Check, Phone, User, ArrowRight, ArrowLeft } from 'lucide-react';
import Map, { Marker } from 'react-map-gl/maplibre';
import liquidMotion from '../utils/liquidMotion';
import { validateLandLocation } from '../utils/userProfile';

const WELCOME_KEY = 'servo_welcome_done';
const USER_PROFILE_KEY = 'servo_user_profile';

const COUNTRIES = [
  { name: 'United States', code: 'US', center: [39.8, -98.5], zoom: 4 },
  { name: 'United Kingdom', code: 'GB', center: [54.0, -2.0], zoom: 6 },
  { name: 'India', code: 'IN', center: [22.5, 78.9], zoom: 5 },
  { name: 'Nigeria', code: 'NG', center: [9.1, 7.5], zoom: 6 },
  { name: 'Brazil', code: 'BR', center: [-14.2, -51.9], zoom: 4 },
  { name: 'Japan', code: 'JP', center: [36.2, 138.3], zoom: 5 },
  { name: 'Australia', code: 'AU', center: [-25.3, 133.8], zoom: 4 },
  { name: 'Germany', code: 'DE', center: [51.2, 10.5], zoom: 6 },
  { name: 'Kenya', code: 'KE', center: [0.02, 37.9], zoom: 6 },
  { name: 'UAE', code: 'AE', center: [23.4, 53.8], zoom: 7 },
  { name: 'Canada', code: 'CA', center: [56.1, -106.3], zoom: 4 },
  { name: 'France', code: 'FR', center: [46.2, 2.2], zoom: 6 },
  { name: 'South Africa', code: 'ZA', center: [-30.6, 22.9], zoom: 5 },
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
  if (!code || code === 'XX') return '🌍';
  const flags = {
    US: '🇺🇸', GB: '🇬🇧', IN: '🇮🇳', NG: '🇳🇬', BR: '🇧🇷',
    JP: '🇯🇵', AU: '🇦🇺', DE: '🇩🇪', KE: '🇰🇪', AE: '🇦🇪',
    CA: '🇨🇦', FR: '🇫🇷', ZA: '🇿🇦',
  };
  return flags[code] || '🌍';
}

function validatePhone(phone) {
  const trimmed = phone.trim();
  if (!trimmed) return 'Phone number is required';
  if (trimmed.length < 8) return 'Phone number must be at least 8 digits';
  if (!/^[+\d\s\-()]+$/.test(trimmed)) return 'Invalid phone number format';
  return '';
}

function StepIndicator({ currentStep, totalSteps }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
      {Array.from({ length: totalSteps }, (_, i) => (
        <div key={i} style={{
          width: currentStep === i + 1 ? 32 : 8,
          height: 8,
          borderRadius: 4,
          background: currentStep === i + 1 ? 'var(--primary)' : 'var(--border)',
          transition: 'all 0.3s ease',
        }} />
      ))}
    </div>
  );
}

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
  }),
};

export default function WelcomeModal({ open, onComplete, pendingRoute }) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(0);
  const [pinPosition, setPinPosition] = useState(null);
  const [detectedCountry, setDetectedCountry] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [name, setName] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [locationError, setLocationError] = useState('');

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setStep(1);
      setDirection(0);
      setPinPosition(null);
      setDetectedCountry(null);
      setPhoneNumber('');
      setPhoneError('');
      setName('');
      setConfirming(false);
      setLocationError('');
    }
  }, [open]);

  const canProceed = (() => {
    switch (step) {
      case 1: return pinPosition !== null && !locationError;
      case 2: {
        const err = validatePhone(phoneNumber);
        return !err && phoneNumber.trim().length > 0;
      }
      case 3: return true; // name is optional
      default: return false;
    }
  })();

  const handleMapClick = useCallback(async (e) => {
    const { lngLat } = e;
    setLocationError('');
    setPinPosition([lngLat.lat, lngLat.lng]);
    const countryCode = detectCountryFromCoords(lngLat.lat, lngLat.lng);
    const country = COUNTRIES.find((c) => c.code === countryCode);
    setDetectedCountry({
      code: countryCode,
      name: country?.name || 'Your Location',
      flag: getFlag(countryCode),
    });

    // Validate land location in background
    const result = await validateLandLocation(lngLat.lat, lngLat.lng);
    if (!result.valid) {
      setLocationError(result.reason);
      setPinPosition(null);
    }
  }, []);

  const handleNext = useCallback(() => {
    if (step === 2) {
      const err = validatePhone(phoneNumber);
      if (err) { setPhoneError(err); return; }
    }
    if (step < 3) {
      setDirection(1);
      setStep(step + 1);
    }
  }, [step, phoneNumber]);

  const handleBack = useCallback(() => {
    if (step > 1) {
      setDirection(-1);
      setStep(step - 1);
    }
  }, [step]);

  const handleComplete = useCallback(() => {
    if (!pinPosition || !detectedCountry) return;
    const err = validatePhone(phoneNumber);
    if (err) { setPhoneError(err); return; }
    setConfirming(true);

    const profile = {
      lat: pinPosition[0],
      lng: pinPosition[1],
      country: detectedCountry.name,
      countryCode: detectedCountry.code,
      center: pinPosition,
      zoom: 13,
      phone: phoneNumber.trim(),
      name: name.trim(),
    };

    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
    localStorage.setItem(WELCOME_KEY, 'true');
    onComplete?.(profile, pendingRoute);
  }, [pinPosition, detectedCountry, phoneNumber, name, onComplete, pendingRoute]);

  if (!open) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-main)',
            padding: 12,
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={liquidMotion.modal}
            style={{
              background: 'var(--bg-card)',
              borderRadius: 24,
              width: '100%',
              maxWidth: 520,
              height: '90vh',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-lg)',
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-display)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Step Indicator */}
            <div style={{ padding: '20px 24px 0', flexShrink: 0 }}>
              <StepIndicator currentStep={step} totalSteps={3} />
            </div>

            {/* Step Content */}
            <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', position: 'relative' }}>
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  style={{ height: '100%', overflow: 'auto', padding: '0 24px' }}
                >
                  {/* ── Step 1: Location ── */}
                  {step === 1 && (
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', paddingTop: 16 }}>
                      <div style={{ marginBottom: 12, textAlign: 'center' }}>
                        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 4px' }}>
                          {pinPosition ? 'Location Set!' : 'Drop a Pin on Your Location'}
                        </h2>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                          {pinPosition
                            ? `Detected ${detectedCountry?.name}. Tap Next to continue.`
                            : 'Tap anywhere on the map to mark your spot.'}
                        </p>
                        {locationError && (
                          <p style={{ fontSize: '0.8rem', color: '#ef4444', margin: '6px 0 0', fontWeight: 600 }}>
                            ⚠️ {locationError}
                          </p>
                        )}
                      </div>

                      <div style={{ flex: 1, minHeight: 0, borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', position: 'relative' }}>
                        <Map
                          initialViewState={{ longitude: 0, latitude: 20, zoom: 2 }}
                          minZoom={2}
                          mapStyle="https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
                          projection="globe"
                          style={{ height: '100%', width: '100%' }}
                          onClick={handleMapClick}
                        >
                          {pinPosition && (
                            <Marker longitude={pinPosition[1]} latitude={pinPosition[0]} anchor="bottom">
                              <div style={{
                                width: 24, height: 24, borderRadius: '50% 50% 50% 0',
                                background: 'var(--primary)', transform: 'rotate(-45deg)',
                                border: '3px solid var(--bg-card)', boxShadow: '0 2px 8px rgba(249,115,22,0.4)',
                              }}>
                                <div style={{
                                  width: 8, height: 8, borderRadius: '50%', background: 'var(--bg-card)',
                                  position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                                }} />
                              </div>
                            </Marker>
                          )}
                        </Map>

                        <AnimatePresence>
                          {pinPosition && detectedCountry && (
                            <motion.div
                              initial={{ opacity: 0, y: 10, scale: 0.9 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 10, scale: 0.9 }}
                              style={{
                                position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)',
                                background: 'var(--bg-card)', borderRadius: 10, padding: '8px 16px',
                                boxShadow: 'var(--shadow-md)', display: 'flex', alignItems: 'center', gap: 6,
                                fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', border: '1px solid var(--border)',
                                whiteSpace: 'nowrap', zIndex: 10,
                              }}
                            >
                              <span>{detectedCountry.flag}</span>
                              <span>{detectedCountry.name}</span>
                              <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                                ({pinPosition[0].toFixed(2)}, {pinPosition[1].toFixed(2)})
                              </span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  )}

                  {/* ── Step 2: Phone ── */}
                  {step === 2 && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 40 }}>
                      <div style={{
                        width: 56, height: 56, borderRadius: 14,
                        background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 6px 18px rgba(249,115,22,0.25)', marginBottom: 20,
                      }}>
                        <Phone size={28} color="#fff" />
                      </div>
                      <h2 style={{
                        fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)',
                        margin: '0 0 6px', textAlign: 'center',
                      }}>
                        Your Phone Number
                      </h2>
                      <p style={{
                        fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center',
                        margin: '0 0 24px', lineHeight: 1.5,
                      }}>
                        So we can reach you about donations.
                      </p>

                      <div style={{ width: '100%', maxWidth: 340 }}>
                        <input
                          type="tel"
                          placeholder="+1 234 567 8901"
                          value={phoneNumber}
                          onChange={(e) => { setPhoneNumber(e.target.value); if (phoneError) setPhoneError(''); }}
                          onKeyDown={(e) => { if (e.key === 'Enter' && canProceed) handleNext(); }}
                          style={{
                            width: '100%', padding: '14px 16px', borderRadius: 12,
                            border: phoneError ? '1.5px solid var(--danger)' : '1.5px solid var(--border)',
                            fontSize: '1rem', outline: 'none', background: 'var(--bg-subtle)',
                            color: 'var(--text-primary)', boxSizing: 'border-box', textAlign: 'center',
                          }}
                        />
                        {phoneError && (
                          <p style={{ fontSize: 12, color: 'var(--danger)', margin: '6px 0 0', textAlign: 'center' }}>
                            {phoneError}
                          </p>
                        )}
                      </div>

                      <p style={{
                        fontSize: 12, color: 'var(--text-muted)', margin: '14px 0 0', textAlign: 'center',
                      }}>
                        You can change this anytime in Settings
                      </p>
                    </div>
                  )}

                  {/* ── Step 3: Name (optional) ── */}
                  {step === 3 && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 40 }}>
                      <div style={{
                        width: 56, height: 56, borderRadius: 14,
                        background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 6px 18px rgba(59,130,246,0.25)', marginBottom: 20,
                      }}>
                        <User size={28} color="#fff" />
                      </div>
                      <h2 style={{
                        fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)',
                        margin: '0 0 6px', textAlign: 'center',
                      }}>
                        What should we call you?
                      </h2>
                      <p style={{
                        fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center',
                        margin: '0 0 24px', lineHeight: 1.5,
                      }}>
                        This is optional — you can always skip.
                      </p>

                      <div style={{ width: '100%', maxWidth: 340 }}>
                        <input
                          type="text"
                          placeholder="Your display name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') handleComplete(); }}
                          style={{
                            width: '100%', padding: '14px 16px', borderRadius: 12,
                            border: '1.5px solid var(--border)',
                            fontSize: '1rem', outline: 'none', background: 'var(--bg-subtle)',
                            color: 'var(--text-primary)', boxSizing: 'border-box', textAlign: 'center',
                          }}
                        />
                      </div>

                      <p style={{
                        fontSize: 12, color: 'var(--text-muted)', margin: '14px 0 0', textAlign: 'center',
                      }}>
                        You can set this later in Settings
                      </p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation Footer */}
            <div style={{
              padding: '16px 24px 20px', flexShrink: 0,
              display: 'flex', gap: 12, alignItems: 'center',
            }}>
              {step > 1 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleBack}
                  style={{
                    padding: '12px 18px', borderRadius: 12, border: '1.5px solid var(--border)',
                    background: 'var(--bg-card)', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  <ArrowLeft size={16} /> Back
                </motion.button>
              )}

              <div style={{ flex: 1 }} />

              {step < 3 ? (
                <motion.button
                  whileHover={canProceed ? { scale: 1.02 } : {}}
                  whileTap={canProceed ? { scale: 0.97 } : {}}
                  onClick={handleNext}
                  disabled={!canProceed}
                  style={{
                    padding: '12px 24px', borderRadius: 12, border: 'none',
                    background: canProceed ? 'linear-gradient(135deg, var(--primary), var(--primary-dark))' : 'var(--border)',
                    color: canProceed ? '#fff' : 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600,
                    cursor: canProceed ? 'pointer' : 'not-allowed',
                    display: 'flex', alignItems: 'center', gap: 6,
                    fontFamily: 'var(--font-display)',
                    boxShadow: canProceed ? '0 4px 14px rgba(249,115,22,0.3)' : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  Next <ArrowRight size={16} />
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleComplete}
                  disabled={confirming}
                  style={{
                    padding: '12px 24px', borderRadius: 12, border: 'none',
                    background: 'linear-gradient(135deg, var(--success), #16a34a)',
                    color: '#fff', fontSize: '0.9rem', fontWeight: 600,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                    fontFamily: 'var(--font-display)',
                    boxShadow: '0 4px 14px rgba(34,197,94,0.3)',
                  }}
                >
                  {confirming ? 'Saving...' : <><Check size={16} /> Get Started</>}
                </motion.button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
