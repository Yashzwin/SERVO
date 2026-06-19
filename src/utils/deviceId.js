/**
 * SERVO Device Identity
 * Uses phone-based ID when available, falls back to random device ID.
 */

import { getUserId } from './userProfile';

const DEVICE_ID_KEY = 'servo_device_id';

function generateRandomId() {
  const arr = new Uint8Array(8);
  crypto.getRandomValues(arr);
  return 'dev_' + Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function getDeviceId() {
  // Try phone-based ID first (stable across browsers)
  const userId = getUserId();
  if (userId) return userId;

  // Fall back to random device ID (before onboarding)
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = generateRandomId();
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return generateRandomId();
  }
}
