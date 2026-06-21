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
import { getPhone, getUserProfile } from './userProfile';
import { getUserData, setUserData, migrateLegacyData } from './storage';

// ── Migrate legacy flat keys into user-scoped keys (once) ──
try { migrateLegacyData(); } catch { /* ignore */ }

// ── Donations are SHARED data — use a global key, not user-scoped ──
const DONATIONS_GLOBAL_KEY = 'servo_donations_global';

function _loadFromStorage() {
  try {
    const raw = localStorage.getItem(DONATIONS_GLOBAL_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }

  // Migration: pull donations from any existing user-scoped keys
  try {
    const allKeys = Object.keys(localStorage);
    const donationKeys = allKeys.filter(k => k.startsWith('servo_donations_') && !k.includes('_global'));
    let merged = [];
    for (const dk of donationKeys) {
      try {
        const data = JSON.parse(localStorage.getItem(dk));
        if (Array.isArray(data)) merged = merged.concat(data);
      } catch { /* ignore */ }
    }
    if (merged.length > 0) {
      localStorage.setItem(DONATIONS_GLOBAL_KEY, JSON.stringify(merged));
      return merged;
    }
  } catch { /* ignore */ }

  return [];
}

function _saveToStorage(list) {
  try {
    localStorage.setItem(DONATIONS_GLOBAL_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('localStorage write failed:', e);
  }
}

// ── Primary cache (loaded instantly from localStorage) ──
let _cachedDonations = _loadFromStorage();

// ── Mock image cache key (defined here so _seedMockDonations can use it) ──
const MOCK_IMAGE_KEY = 'servo_mock_ai_images_v2';

// ── Seed realistic mock donations on first visit (or location change) ──
function _seedMockDonations() {
  const now = Date.now();

  // Place mock donations near the user (or NYC if no location)
  const profile = getUserProfile();
  const baseLat = profile?.lat || 40.7128;
  const baseLng = profile?.lng || -74.006;
  const city = profile?.city || 'Your Area';

  // Check if we already seeded at a similar location (within ~0.01° ≈ 1km)
  const seedData = getUserData('mocks_seed_info_v8', null);
  const alreadySeeded = getUserData('mocks_seeded_v8', false);
  if (alreadySeeded && seedData) {
    const distLat = Math.abs(seedData.lat - baseLat);
    const distLng = Math.abs(seedData.lng - baseLng);
    // Location hasn't moved significantly — skip re-seed
    if (distLat < 0.01 && distLng < 0.01) return;
    // Location moved — remove old mocks and re-seed below
    _cachedDonations = _cachedDonations.filter((d) => !d.id.startsWith('MOCK-'));
  }

  // Spread donations 0.5–4km around user
  function offset(base, range) {
    return Math.round((base + (Math.random() - 0.5) * range) * 10000) / 10000;
  }

  // Load cached AI images so mocks get them immediately on re-seed
  const cachedImages = getUserData(MOCK_IMAGE_KEY, null) || {};

  // Stable food images — specific Unsplash photo IDs that never change
  const foodImages = {
    'MOCK-001': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop',
    'MOCK-002': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop',
    'MOCK-003': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop',
    'MOCK-004': 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop',
    'MOCK-005': 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400&h=300&fit=crop',
    'MOCK-006': 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&h=300&fit=crop',
  };

  const mocks = [
    {
      id: 'MOCK-001',
      foodType: 'Chicken Pasta Bake',
      category: 'cooked',
      portions: 25,
      kg: 12,
      description: '25 portions of chicken pasta bake, just prepared. Includes cheese topping, garlic bread on the side.',
      location: `Italian Kitchen, ${city}`,
      contactName: 'Marco',
      contactPhone: '(555) 234-5678',
      donorPhone: '(555) 234-5678',
      urgency: 'high',
      shelfLife: 6,
      co2Saved: 18,
      status: 'available',
      claimedBy: null, claimedAt: null, deliveredAt: null,
      createdAt: now - (1 * 60 * 60 * 1000),
      deviceId: 'seed-001',
      lat: offset(baseLat, 0.02), lng: offset(baseLng, 0.03),
      donorLat: offset(baseLat, 0.02), donorLng: offset(baseLng, 0.03),
      imageUrl: cachedImages['MOCK-001'] || foodImages['MOCK-001'],
      pickupType: null, recipientName: null,
      recipientLat: null, recipientLng: null, volunteerDeviceId: null,
      volunteerLat: null, volunteerLng: null, driveTimeMinutes: null,
      volunteerName: null, volunteerPhone: null,
    },
    {
      id: 'MOCK-002',
      foodType: 'Fresh Vegetable Salad Bowls',
      category: 'raw',
      portions: 15,
      kg: 8,
      description: '15 mixed salad bowls with organic greens, cherry tomatoes, cucumber, and vinaigrette dressing.',
      location: `GreenLeaf Cafe, ${city}`,
      contactName: 'Sarah',
      contactPhone: '(555) 876-5432',
      donorPhone: '(555) 876-5432',
      urgency: 'critical',
      shelfLife: 3,
      co2Saved: 6,
      status: 'available',
      claimedBy: null, claimedAt: null, deliveredAt: null,
      createdAt: now - (30 * 60 * 1000),
      deviceId: 'seed-002',
      lat: offset(baseLat, 0.015), lng: offset(baseLng, 0.02),
      donorLat: offset(baseLat, 0.015), donorLng: offset(baseLng, 0.02),
      imageUrl: cachedImages['MOCK-002'] || foodImages['MOCK-002'],
      pickupType: null, recipientName: null,
      recipientLat: null, recipientLng: null, volunteerDeviceId: null,
      volunteerLat: null, volunteerLng: null, driveTimeMinutes: null,
      volunteerName: null, volunteerPhone: null,
    },
    {
      id: 'MOCK-003',
      foodType: 'Artisan Bread Assortment',
      category: 'bakery',
      portions: 40,
      kg: 20,
      description: '40 bread rolls, 12 baguettes, and 8 sourdough loaves from this morning. Perfectly fresh.',
      location: `Sunrise Bakery, ${city}`,
      contactName: 'David',
      contactPhone: '(555) 111-2233',
      donorPhone: '(555) 111-2233',
      urgency: 'medium',
      shelfLife: 24,
      co2Saved: 14,
      status: 'available',
      claimedBy: null, claimedAt: null, deliveredAt: null,
      createdAt: now - (2 * 60 * 60 * 1000),
      deviceId: 'seed-003',
      lat: offset(baseLat, 0.03), lng: offset(baseLng, 0.04),
      donorLat: offset(baseLat, 0.03), donorLng: offset(baseLng, 0.04),
      imageUrl: cachedImages['MOCK-003'] || foodImages['MOCK-003'],
      pickupType: null, recipientName: null,
      recipientLat: null, recipientLng: null, volunteerDeviceId: null,
      volunteerLat: null, volunteerLng: null, driveTimeMinutes: null,
      volunteerName: null, volunteerPhone: null,
    },
    {
      id: 'MOCK-004',
      foodType: 'Packaged Canned Goods',
      category: 'packaged',
      portions: 50,
      kg: 30,
      description: '50 canned goods: beans, corn, tuna, tomatoes, and soups. All unopened and within date.',
      location: `Harvest Market, ${city}`,
      contactName: 'Patricia',
      contactPhone: '(555) 444-7890',
      donorPhone: '(555) 444-7890',
      urgency: 'low',
      shelfLife: 72,
      co2Saved: 22,
      status: 'available',
      claimedBy: null, claimedAt: null, deliveredAt: null,
      createdAt: now - (4 * 60 * 60 * 1000),
      deviceId: 'seed-004',
      lat: offset(baseLat, 0.04), lng: offset(baseLng, 0.05),
      donorLat: offset(baseLat, 0.04), donorLng: offset(baseLng, 0.05),
      imageUrl: cachedImages['MOCK-004'] || foodImages['MOCK-004'],
      pickupType: null, recipientName: null,
      recipientLat: null, recipientLng: null, volunteerDeviceId: null,
      volunteerLat: null, volunteerLng: null, driveTimeMinutes: null,
      volunteerName: null, volunteerPhone: null,
    },
    {
      id: 'MOCK-005',
      foodType: 'Beef Lasagna Trays',
      category: 'cooked',
      portions: 20,
      kg: 15,
      description: '20 large trays of homemade beef lasagna. Made with premium ground beef, ricotta, and marinara. Still warm.',
      location: `Nonna's Kitchen, ${city}`,
      contactName: 'Rosa',
      contactPhone: '(555) 555-0012',
      donorPhone: '(555) 555-0012',
      urgency: 'high',
      shelfLife: 5,
      co2Saved: 20,
      status: 'volunteer_requested',
      claimedBy: null, claimedAt: null, deliveredAt: null,
      createdAt: now - (20 * 60 * 1000),
      deviceId: 'seed-005',
      lat: offset(baseLat, 0.01), lng: offset(baseLng, 0.015),
      donorLat: offset(baseLat, 0.01), donorLng: offset(baseLng, 0.015),
      imageUrl: cachedImages['MOCK-005'] || foodImages['MOCK-005'],
      pickupType: 'volunteer', recipientName: null,
      recipientLat: null, recipientLng: null, volunteerDeviceId: null,
      volunteerLat: null, volunteerLng: null, driveTimeMinutes: null,
      volunteerName: null, volunteerPhone: null,
    },
    {
      id: 'MOCK-006',
      foodType: 'Fruit Platters',
      category: 'raw',
      portions: 10,
      kg: 12,
      description: '10 large fruit platters with strawberries, grapes, melon, and pineapple. Prepared for a corporate event that was cancelled.',
      location: `Grand Hotel, ${city}`,
      contactName: 'James',
      contactPhone: '(555) 333-8888',
      donorPhone: '(555) 333-8888',
      urgency: 'high',
      shelfLife: 4,
      co2Saved: 10,
      status: 'available',
      claimedBy: null, claimedAt: null, deliveredAt: null,
      createdAt: now - (10 * 60 * 1000),
      deviceId: 'seed-006',
      lat: offset(baseLat, 0.02), lng: offset(baseLng, 0.025),
      donorLat: offset(baseLat, 0.02), donorLng: offset(baseLng, 0.025),
      imageUrl: cachedImages['MOCK-006'] || foodImages['MOCK-006'],
      pickupType: null, recipientName: null,
      recipientLat: null, recipientLng: null, volunteerDeviceId: null,
      volunteerLat: null, volunteerLng: null, driveTimeMinutes: null,
      volunteerName: null, volunteerPhone: null,
    },
  ];

  _cachedDonations = [...mocks, ..._cachedDonations];
  _saveToStorage(_cachedDonations);
  setUserData('mocks_seeded_v8', true);
  setUserData('mocks_seed_info_v8', { lat: baseLat, lng: baseLng, city });
  emit('servo-donations-change');

  // Sync to Firestore (fire-and-forget)
  mocks.forEach((d) => {
    setDoc(doc(db, 'donations', d.id), d).catch(() => {});
  });
}
_seedMockDonations();

// ── Background AI image generation for mock donations (runs once, cached forever) ──
async function _generateMockImages() {
  const cached = getUserData(MOCK_IMAGE_KEY, null);
  if (cached && Object.keys(cached).length >= 6) return;

  const foods = [
    { id: 'MOCK-001', prompt: 'chicken pasta bake in white baking dish, golden melted cheese, parsley garnish' },
    { id: 'MOCK-002', prompt: 'fresh vegetable salad bowls, mixed greens, cherry tomatoes, cucumber' },
    { id: 'MOCK-003', prompt: 'artisan bread assortment, sourdough loaves, baguettes, dinner rolls on wooden board' },
    { id: 'MOCK-004', prompt: 'assorted canned goods, beans, corn, tuna, tomatoes on grocery shelf' },
    { id: 'MOCK-005', prompt: 'beef lasagna in catering tray, layers of pasta, melted cheese, marinara sauce' },
    { id: 'MOCK-006', prompt: 'colorful fruit platters, strawberries, grapes, melon, pineapple on white trays' },
  ];

  const images = { ...(cached || {}) };

  for (const food of foods) {
    if (images[food.id]) continue;
    try {
      // Generating mock image via /api/image-gen
      const res = await fetch('/api/image-gen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: food.prompt }),
      });

      if (!res.ok) {
        console.warn(`[SERVO] Image gen failed for ${food.id}: HTTP ${res.status}`);
        continue;
      }

      const data = await res.json();
      if (data.imageUrl) {
        images[food.id] = data.imageUrl;
      }
    } catch (err) {
      console.warn(`[SERVO] Image gen error for ${food.id}:`, err.message);
    }
    // Small delay between requests
    await new Promise((r) => setTimeout(r, 1000));
  }

  if (Object.keys(images).length > 0) {
    setUserData(MOCK_IMAGE_KEY, images);
    // Patch live donations with the generated images
    let changed = false;
    _cachedDonations = _cachedDonations.map((d) => {
      if (d.id.startsWith('MOCK-') && images[d.id] && d.imageUrl !== images[d.id]) {
        changed = true;
        return { ...d, imageUrl: images[d.id] };
      }
      return d;
    });
    if (changed) {
      _saveToStorage(_cachedDonations);
      emit('servo-donations-change');
      // Sync updated images to Firestore (fire-and-forget)
      _cachedDonations.filter((d) => d.id.startsWith('MOCK-')).forEach((d) => {
        setDoc(doc(db, 'donations', d.id), { imageUrl: d.imageUrl }, { merge: true }).catch(() => {});
      });
    }
  }
}
_generateMockImages();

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
  imageUrl,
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
    imageUrl: imageUrl || null,
    pickupType: null,
    recipientName: null,
    recipientLat: null,
    recipientLng: null,
    volunteerDeviceId: null,
    volunteerLat: null,
    volunteerLng: null,
    driveTimeMinutes: null,
    volunteerName: null,
    volunteerPhone: null,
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
export async function acceptVolunteerRequest(donationId, { volunteerName, volunteerPhone, volunteerLat, volunteerLng }) {
  const donation = _cachedDonations.find((d) => d.id === donationId);
  if (!donation || donation.status !== 'volunteer_requested') return null;

  const updates = {
    status: 'volunteer_accepted',
    volunteerDeviceId: getDeviceId(),
    volunteerLat: volunteerLat ?? null,
    volunteerLng: volunteerLng ?? null,
    volunteerName: volunteerName || null,
    volunteerPhone: volunteerPhone || null,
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
