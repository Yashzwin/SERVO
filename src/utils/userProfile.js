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
