const USER_PROFILE_KEY = 'servo_user_profile';
const WELCOME_KEY = 'servo_welcome_done';

export function getUserProfile() {
  try {
    const saved = localStorage.getItem(USER_PROFILE_KEY);
    if (saved) {
      const profile = JSON.parse(saved);
      if (!profile.center || !profile.zoom) {
        profile.center = profile.center || [profile.lat || 20, profile.lng || 0];
        profile.zoom = profile.zoom || 13;
      }
      if (profile.phone === undefined) profile.phone = '';
      if (profile.name === undefined) profile.name = '';
      if (profile.role === undefined) profile.role = '';
      return profile;
    }
  } catch (error) {
    // Ignore invalid JSON in localStorage
  }
  return null;
}

export function isWelcomeDone() {
  return localStorage.getItem(WELCOME_KEY) === 'true';
}

export function isProfileComplete() {
  const p = getUserProfile();
  return !!(p && p.phone && p.lat && p.lng);
}

export function saveUserProfile(profile) {
  localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
}

export function updateUserProfile(patch) {
  const existing = getUserProfile() || {};
  const updated = { ...existing, ...patch };
  localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updated));
  return updated;
}

/**
 * Check if coordinates are on land using OpenStreetMap Nominatim.
 * Returns { valid: true } or { valid: false, reason: string }.
 */
export async function validateLandLocation(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&zoom=14&format=json&addressdetails=1`,
      { headers: { 'User-Agent': 'SERVO-FoodRescue/1.0' } }
    );
    if (!res.ok) return { valid: true }; // API error — let it through
    const data = await res.json();
    const addr = data.address || {};
    const displayName = (data.display_name || '').toLowerCase();

    // ── Check 1: Nominatim osm_class/type directly identifies water features ──
    const osmType = (data.type || '').toLowerCase();
    const osmClass = (data.class || '').toLowerCase();
    const waterTypes = ['river', 'lake', 'reservoir', 'canal', 'pond', 'stream', 'lagoon', 'estuary', 'bay', 'ocean', 'sea', 'strait', 'fjord', 'wetland', 'reef', 'harbour', 'dock', 'basin', 'waterfall'];
    if (osmClass === 'waterway' || osmClass === 'water' || osmClass === 'dock' || osmClass === 'marina') {
      return { valid: false, reason: `That's a water body — please pick a spot on land.` };
    }
    if (waterTypes.includes(osmType)) {
      return { valid: false, reason: `That's a water body — please pick a spot on land.` };
    }

    // ── Check 2: Address object has water-specific fields Nominatim places on water ──
    const waterAddressKeys = ['river', 'canal', 'waterway', 'water', 'reservoir', 'lake', 'sea', 'ocean', 'harbour', 'dock'];
    for (const key of waterAddressKeys) {
      if (addr[key]) {
        return { valid: false, reason: `That's a water body — please pick a spot on land.` };
      }
    }

    // ── Check 3: Display name contains water body keywords ──
    const waterKeywords = [
      'river', 'lake', 'reservoir', 'canal', 'pond', 'stream', 'lagoon', 'estuary',
      'ocean', 'sea', 'gulf', 'bay', 'strait', 'channel', 'fjord', 'wetland',
      'reef', 'harbour', 'harbor', 'inlet', 'creek', 'brook', 'tributary',
      'atlantic', 'pacific', 'indian ocean', 'arctic', 'mediterranean',
      'waterfall', 'rapids', 'delta', 'marsh', 'swamp', 'bog', 'fen',
    ];
    // Split display name into words to avoid false positives like "Rivera St" or "Lakeisha"
    const nameTokens = displayName.replace(/[,\-\/()]/g, ' ').split(/\s+/);
    for (const token of nameTokens) {
      if (waterKeywords.includes(token)) {
        return { valid: false, reason: `That's a water body — please pick a spot on land.` };
      }
    }

    // Also check multi-word water phrases in display name
    const multiWordWater = ['river', 'lake', 'canal', 'bay of', 'gulf of', 'sea of', 'strait of', 'ocean'];
    for (const phrase of multiWordWater) {
      if (displayName.includes(phrase)) {
        return { valid: false, reason: `That's a water body — please pick a spot on land.` };
      }
    }

    // ── Check 4: If the resolved point has no meaningful land address at zoom 14, it's likely water ──
    // At zoom 14, Nominatim resolves to street level — if there's no road AND no building/house AND no place name, it's probably open water
    const hasLand = addr.road || addr.house_number || addr.building || addr.amenity ||
                    addr.shop || addr.office || addr.tourism || addr.leisure ||
                    addr.residential || addr.commercial || addr.industrial ||
                    addr.city || addr.town || addr.village || addr.hamlet ||
                    addr.suburb || addr.neighbourhood || addr.quarter ||
                    addr.county || addr.state_district;
    if (!hasLand) {
      return { valid: false, reason: `That location doesn't seem to be on land — please pick a spot near a street or building.` };
    }

    return { valid: true };
  } catch {
    // Network error — don't block the user
    return { valid: true };
  }
}

/**
 * Get the current user's phone number (digits only).
 */
export function getPhone() {
  const p = getUserProfile();
  return p?.phone || '';
}

/**
 * Deterministic user ID derived from phone number.
 * Same phone → same ID across browsers/devices.
 * Returns null if no phone set.
 */
export function getUserId() {
  const p = getUserProfile();
  if (!p?.phone) return null;
  const str = p.phone.replace(/\D/g, '');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return 'user_' + Math.abs(hash).toString(36);
}
