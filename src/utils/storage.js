/**
 * SERVO User-Scoped Storage
 *
 * All localStorage is namespaced by user ID (phone-based hash).
 * Same phone = same data across sessions.
 * Different phone = completely isolated data.
 * Logout = data stays on disk (survives logout), loaded when same phone logs in again.
 */

import { getUserId } from './userProfile';

/**
 * Get a localStorage key scoped to the current user.
 * Returns null if no user is logged in.
 */
export function getUserKey(key) {
  const userId = getUserId();
  if (!userId) return null;
  return `servo_${key}_${userId}`;
}

/**
 * Get data from user-scoped localStorage.
 * Falls back to default value if not logged in or no data.
 */
export function getUserData(key, defaultValue = null) {
  const storageKey = getUserKey(key);
  if (!storageKey) return defaultValue;
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

/**
 * Save data to user-scoped localStorage.
 */
export function setUserData(key, value) {
  const storageKey = getUserKey(key);
  if (!storageKey) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(value));
  } catch (e) {
    console.error('localStorage write failed:', e);
  }
}

/**
 * Remove a user-scoped localStorage key.
 */
export function removeUserData(key) {
  const storageKey = getUserKey(key);
  if (!storageKey) return;
  localStorage.removeItem(storageKey);
}

/**
 * Clear ALL data for the current user.
 * Call on logout to wipe user-specific keys.
 */
export function clearAllUserData() {
  const userId = getUserId();
  if (!userId) return;

  const keys = [
    'donations', 'stats', 'community_posts',
    'scanner_state', 'active_pickup', 'active_delivery',
    'device_id',
  ];

  keys.forEach((key) => {
    localStorage.removeItem(`servo_${key}_${userId}`);
  });

  // Also clean up legacy flat keys if they belong to this user
  try {
    const legacyKeys = [
      'servo_donations', 'servo_stats', 'servo_community_posts',
      'servo_scanner_state', 'servo_active_pickup', 'servo_active_delivery',
    ];
    legacyKeys.forEach((k) => localStorage.removeItem(k));
  } catch { /* ignore */ }
}

/**
 * Migrate legacy flat localStorage data into user-scoped keys.
 * Called once on first login after upgrade.
 */
export function migrateLegacyData() {
  const userId = getUserId();
  if (!userId) return;

  const legacyMap = {
    servo_donations: 'donations',
    servo_stats: 'stats',
    servo_community_posts: 'community_posts',
    servo_scanner_state: 'scanner_state',
    servo_active_pickup: 'active_pickup',
    servo_active_delivery: 'active_delivery',
  };

  Object.entries(legacyMap).forEach(([legacyKey, scopedKey]) => {
    try {
      const raw = localStorage.getItem(legacyKey);
      if (!raw) return;
      const scopedFullKey = `servo_${scopedKey}_${userId}`;
      // Only migrate if scoped key doesn't already exist (don't overwrite)
      if (!localStorage.getItem(scopedFullKey)) {
        localStorage.setItem(scopedFullKey, raw);
      }
      // Remove legacy key
      localStorage.removeItem(legacyKey);
    } catch { /* ignore */ }
  });
}
