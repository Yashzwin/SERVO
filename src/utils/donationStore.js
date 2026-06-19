/**
 * SERVO Donation Store
 *
 * PRIMARY persistence: localStorage (survives refresh, never silently fails)
 * SECONDARY sync:      Firestore (fire-and-forget, for cross-device sharing)
 *
 * Public API:
 *   getDonations(opts?)              → Donation[]
 *   createDonation({...})            → Donation
 *   claimDonation(id, claimer)       → Donation | null
 *   claimDonationSelf(id, opts)      → Donation | null
 *   requestVolunteer(id, opts)       → Donation | null
 *   deliverDonation(id)              → Donation | null
 *   deleteDonation(id)               → void
 *   onDonationsChange(callback)      → unsubscribe function
 *   getUserStats()                   → { rescues, kg, posts }
 */

import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from './firebase';
import { getDeviceId } from './deviceId';
import { getPhone, getUserId } from './userProfile';
import { getUserData, setUserData, migrateLegacyData } from './storage';

// ── Migrate legacy flat keys into user-scoped keys (once) ──
try { migrateLegacyData(); } catch { /* ignore */ }

// ── localStorage helpers (user-scoped) ──
function _loadFromStorage() {
  return getUserData('donations', []);
}

function _saveToStorage(list) {
  setUserData('donations', list);
}

// ── Primary cache (loaded instantly from localStorage) ──
let _cachedDonations = _loadFromStorage();

// ── Stats cache (user-scoped) ──
let _statsCache = (() => {
  const saved = getUserData('stats', null);
  if (saved) return saved;
  return { rescues: 0, kg: 0, posts: 0 };
})();

// ── CustomEvent bridge ──
function emit(eventName) {
  window.dispatchEvent(new CustomEvent(eventName));
}

// ── Firestore sync (secondary — never blocks or clears localStorage) ──
try {
  const donationsRef = collection(db, 'donations');
  onSnapshot(
    query(donationsRef, orderBy('createdAt', 'desc')),
    (snapshot) => {
      const firestoreDonations = snapshot.docs.map((d) => ({
        ...d.data(),
        _docId: d.id,
      }));

      // Merge: keep localStorage-only donations (created before Firestore connected)
      // and replace/update any that Firestore knows about
      const firestoreIds = new Set(firestoreDonations.map((d) => d.id));
      const localStorageOnly = _cachedDonations.filter((d) => !firestoreIds.has(d.id));

      _cachedDonations = [...firestoreDonations, ...localStorageOnly];
      _saveToStorage(_cachedDonations);
      emit('servo-donations-change');
    },
    (error) => {
      console.warn('Firestore sync unavailable — using localStorage only.', error?.message);
      // IMPORTANT: do NOT clear _cachedDonations — localStorage data is still valid
    }
  );
} catch (e) {
  console.warn('Firestore init failed — using localStorage only.', e?.message);
}

// ── Stats sync ──
try {
  const statsDocRef = doc(db, 'stats', getDeviceId());
  onSnapshot(
    statsDocRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        _statsCache = {
          rescues: data.rescues ?? _statsCache.rescues,
          kg: data.kg ?? _statsCache.kg,
          posts: data.posts ?? _statsCache.posts,
        };
        setUserData('stats', _statsCache);
      }
      emit('servo-stats-change');
    },
    (error) => {
      console.warn('Stats sync unavailable:', error?.message);
    }
  );
} catch (e) {
  console.warn('Stats listener init failed:', e?.message);
}

// ── Public API ──

/**
 * Get all donations (instant — reads from in-memory cache backed by localStorage).
 */
export function getDonations(opts = {}) {
  const list = [..._cachedDonations];
  if (opts.onlyActive) return list.filter((d) => d.status === 'available');
  if (opts.onlyVolunteerRequests) return list.filter((d) => d.status === 'volunteer_requested');
  return list;
}

/**
 * Get donations created by the current user (matched by phone).
 */
export function getMyDonations() {
  const phone = getPhone();
  const deviceId = getDeviceId();
  // Also read the old random device ID from localStorage (before phone was set)
  const oldDeviceId = (() => {
    try { return localStorage.getItem('servo_device_id') || ''; } catch { return ''; }
  })();
  if (!phone && !deviceId && !oldDeviceId) return [];
  const cleanPhone = (phone || '').replace(/\D/g, '');
  return _cachedDonations.filter((d) => {
    // Match by donorPhone (most reliable)
    const dClean = (d.donorPhone || d.contactPhone || '').replace(/\D/g, '');
    if (cleanPhone && dClean && dClean === cleanPhone) return true;
    // Match by current deviceId
    if (deviceId && d.deviceId && d.deviceId === deviceId) return true;
    // Match by old random deviceId (donations made before phone was set)
    if (oldDeviceId && d.deviceId && d.deviceId === oldDeviceId) return true;
    return false;
  });
}

/**
 * Create a new donation. Persists to localStorage immediately, syncs to Firestore.
 */
export async function createDonation({
  foodType, category, portions, kg, description,
  location, contactName, contactPhone, urgency, shelfLife, co2Saved,
  lat, lng,
  donorLat, donorLng,
}) {
  const id = 'UD-' + Date.now().toString(36);
  const donation = {
    id,
    foodType: foodType || '',
    category: category || 'cooked',
    portions: portions || 0,
    kg: kg || 0,
    description: description || '',
    location: location || 'Your location',
    contactName: contactName || 'You',
    contactPhone: contactPhone || '',
    donorPhone: getPhone() || contactPhone || '',
    urgency: urgency || 'medium',
    shelfLife: shelfLife || 12,
    co2Saved: co2Saved || 0,
    status: 'available',
    claimedBy: null,
    claimedAt: null,
    deliveredAt: null,
    createdAt: Date.now(),
    deviceId: getDeviceId(),
    lat: lat || null,
    lng: lng || null,
    // ── Three-persona fields ──
    donorLat: donorLat || null,
    donorLng: donorLng || null,
    pickupType: null,
    recipientName: null,
    recipientLat: null,
    recipientLng: null,
    volunteerDeviceId: null,
    volunteerLat: null,
    volunteerLng: null,
    driveTimeMinutes: null,
  };

  // 1. Persist to localStorage instantly
  _cachedDonations = [donation, ..._cachedDonations];
  _saveToStorage(_cachedDonations);
  emit('servo-donations-change');

  // 2. Sync to Firestore (fire-and-forget — don't block on failure)
  // Fire-and-forget Firestore sync
  setDoc(doc(db, 'donations', id), donation).catch(() => {});

  return donation;
}

/**
 * Claim a donation. Returns updated donation or null.
 */
export async function claimDonation(donationId, claimer) {
  const donation = _cachedDonations.find((d) => d.id === donationId);
  if (!donation || donation.status !== 'available') return null;

  const updates = {
    status: 'claimed',
    claimedBy: claimer,
    claimedAt: Date.now(),
  };

  // Update localStorage immediately
  _cachedDonations = _cachedDonations.map((d) => d.id === donationId ? { ...d, ...updates } : d);
  _saveToStorage(_cachedDonations);
  emit('servo-donations-change');

  // Sync to Firestore (fire-and-forget)
  // Fire-and-forget Firestore sync
  updateDoc(doc(db, 'donations', donationId), updates).catch(() => {});

  return { ...donation, ...updates };
}

/**
 * Recipient claims for self-pickup.
 * Status: 'available' → 'claimed' (full) or stays 'available' (partial)
 */
export async function claimDonationSelf(donationId, { recipientName, recipientLat, recipientLng, recipientPhone, driveTimeMinutes, claimedPortions }) {
  const donation = _cachedDonations.find((d) => d.id === donationId);
  if (!donation || donation.status !== 'available') return null;

  const totalPortions = donation.portions || 1;
  const requested = Math.min(Math.max(parseInt(claimedPortions, 10) || totalPortions, 1), totalPortions);
  const isPartial = requested < totalPortions;

  const claimRecord = {
    recipientName: recipientName || 'Anonymous',
    claimedPortions: requested,
    claimedKg: isPartial ? Math.round((donation.kg || 0) * (requested / totalPortions) * 10) / 10 : donation.kg,
    pickupType: 'self',
    claimedAt: Date.now(),
    phone: recipientPhone || '',
  };

  if (isPartial) {
    // Partial claim — keep available, reduce portions
    const remainingPortions = totalPortions - requested;
    const remainingKg = Math.round((donation.kg || 0) * (remainingPortions / totalPortions) * 10) / 10;

    const updates = {
      portions: remainingPortions,
      kg: remainingKg,
      claimHistory: [...(donation.claimHistory || []), claimRecord],
    };

    _cachedDonations = _cachedDonations.map((d) => d.id === donationId ? { ...d, ...updates } : d);
    _saveToStorage(_cachedDonations);
    emit('servo-donations-change');

    // Fire-and-forget Firestore sync
    updateDoc(doc(db, 'donations', donationId), updates).catch(() => {});

    return { ...donation, ...updates };
  }

  // Full claim — mark as claimed
  const updates = {
    status: 'claimed',
    pickupType: 'self',
    recipientName: recipientName || null,
    recipientLat: recipientLat ?? null,
    recipientLng: recipientLng ?? null,
    claimedBy: { name: recipientName, role: 'recipient', phone: recipientPhone || '' },
    claimedAt: Date.now(),
    claimHistory: [...(donation.claimHistory || []), claimRecord],
    ...(driveTimeMinutes ? { driveTimeMinutes } : {}),
  };

  _cachedDonations = _cachedDonations.map((d) => d.id === donationId ? { ...d, ...updates } : d);
  _saveToStorage(_cachedDonations);
  emit('servo-donations-change');

  // Fire-and-forget Firestore sync
  updateDoc(doc(db, 'donations', donationId), updates).catch(() => {});

  return { ...donation, ...updates };
}

/**
 * Recipient requests a volunteer.
 * Status: 'available' → 'volunteer_requested'
 */
export async function requestVolunteer(donationId, { recipientName, recipientLat, recipientLng, recipientPhone, claimedPortions }) {
  const donation = _cachedDonations.find((d) => d.id === donationId);
  if (!donation || donation.status !== 'available') return null;

  const totalPortions = donation.portions || 1;
  const requested = Math.min(Math.max(parseInt(claimedPortions, 10) || totalPortions, 1), totalPortions);
  const isPartial = requested < totalPortions;

  const claimRecord = {
    recipientName: recipientName || 'Anonymous',
    claimedPortions: requested,
    claimedKg: isPartial ? Math.round((donation.kg || 0) * (requested / totalPortions) * 10) / 10 : donation.kg,
    pickupType: 'volunteer',
    claimedAt: Date.now(),
    phone: recipientPhone || '',
  };

  if (isPartial) {
    // Partial claim — keep available, reduce portions
    const remainingPortions = totalPortions - requested;
    const remainingKg = Math.round((donation.kg || 0) * (remainingPortions / totalPortions) * 10) / 10;

    const updates = {
      portions: remainingPortions,
      kg: remainingKg,
      claimHistory: [...(donation.claimHistory || []), claimRecord],
    };

    _cachedDonations = _cachedDonations.map((d) => d.id === donationId ? { ...d, ...updates } : d);
    _saveToStorage(_cachedDonations);
    emit('servo-donations-change');

    // Fire-and-forget Firestore sync
    updateDoc(doc(db, 'donations', donationId), updates).catch(() => {});

    return { ...donation, ...updates };
  }

  // Full claim — mark as volunteer_requested
  const updates = {
    status: 'volunteer_requested',
    pickupType: 'volunteer',
    recipientName: recipientName || null,
    recipientLat: recipientLat ?? null,
    recipientLng: recipientLng ?? null,
    claimedBy: { name: recipientName, role: 'recipient', phone: recipientPhone || '' },
    claimedAt: Date.now(),
    claimHistory: [...(donation.claimHistory || []), claimRecord],
  };

  _cachedDonations = _cachedDonations.map((d) => d.id === donationId ? { ...d, ...updates } : d);
  _saveToStorage(_cachedDonations);
  emit('servo-donations-change');

  // Fire-and-forget Firestore sync
  updateDoc(doc(db, 'donations', donationId), updates).catch(() => {});

  return { ...donation, ...updates };
}

/**
 * Volunteer accepts a pending request.
 * Status: 'volunteer_requested' → 'volunteer_accepted'
 */
export async function acceptVolunteerRequest(donationId, { volunteerName, volunteerLat, volunteerLng }) {
  const donation = _cachedDonations.find((d) => d.id === donationId);
  if (!donation || donation.status !== 'volunteer_requested') return null;

  const updates = {
    status: 'volunteer_accepted',
    volunteerDeviceId: getDeviceId(),
    volunteerLat: volunteerLat ?? null,
    volunteerLng: volunteerLng ?? null,
  };

  _cachedDonations = _cachedDonations.map((d) => d.id === donationId ? { ...d, ...updates } : d);
  _saveToStorage(_cachedDonations);
  emit('servo-donations-change');

  // Fire-and-forget Firestore sync
  updateDoc(doc(db, 'donations', donationId), updates).catch(() => {});

  return { ...donation, ...updates };
}

/**
 * Mark a donation as delivered. Also increments device stats.
 */
export async function deliverDonation(donationId) {
  const donation = _cachedDonations.find((d) => d.id === donationId);
  if (!donation || !['claimed', 'volunteer_accepted'].includes(donation.status)) return null;

  const updates = {
    status: 'delivered',
    deliveredAt: Date.now(),
  };

  _cachedDonations = _cachedDonations.map((d) => d.id === donationId ? { ...d, ...updates } : d);
  _saveToStorage(_cachedDonations);
  emit('servo-donations-change');

  // Fire-and-forget Firestore sync
  updateDoc(doc(db, 'donations', donationId), updates).then(() => _incrementStats(donation.kg || 5, 1)).catch(() => {});

  return { ...donation, ...updates };
}

/**
 * Delete a donation.
 */
export async function deleteDonation(donationId) {
  _cachedDonations = _cachedDonations.filter((d) => d.id !== donationId);
  _saveToStorage(_cachedDonations);
  emit('servo-donations-change');

  // Fire-and-forget Firestore sync
  deleteDoc(doc(db, 'donations', donationId)).catch(() => {});
}

/**
 * Subscribe to donation changes.
 * Immediately calls back with current data, then fires on every future update.
 */
export function onDonationsChange(callback) {
  // Deliver current data immediately
  callback(getDonations());

  // Listen for future updates
  const handler = () => callback(getDonations());
  window.addEventListener('servo-donations-change', handler);
  return () => window.removeEventListener('servo-donations-change', handler);
}

/**
 * Get this device's stats.
 */
export function getUserStats() {
  return { ..._statsCache };
}

// ── Internal helpers ──

function _incrementStats(kgAmount, rescueCount) {
  const statsDocRef = doc(db, 'stats', getDeviceId());
  _statsCache = {
    rescues: (_statsCache.rescues || 0) + rescueCount,
    kg: (_statsCache.kg || 0) + kgAmount,
    posts: _statsCache.posts || 0,
    lastUpdated: Date.now(),
  };
  setUserData('stats', _statsCache);

  // Fire-and-forget Firestore sync
  setDoc(statsDocRef, _statsCache, { merge: true }).catch(() => {});
}
