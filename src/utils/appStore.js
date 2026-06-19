/**
 * SERVO Stats Store (Firestore-backed)
 * Per-device stats in Firestore, real-time sync.
 *
 * Public API — same as localStorage version:
 *   getStats()                    → { rescues, kg, posts }
 *   addRescue(kg)                 → updated stats
 *   addPost()                     → updated stats
 *   onStatsChange(callback)       → unsubscribe function
 */

import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import { getDeviceId } from './deviceId';

const DEFAULT_STATS = { rescues: 45, kg: 680, posts: 3 };
let _stats = { ...DEFAULT_STATS };

function emit(eventName) {
  window.dispatchEvent(new CustomEvent(eventName));
}

// ── Subscribe to this device's stats document ──
const statsDocRef = doc(db, 'stats', getDeviceId());

onSnapshot(
  statsDocRef,
  (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data();
      _stats = {
        rescues: data.rescues ?? DEFAULT_STATS.rescues,
        kg: data.kg ?? DEFAULT_STATS.kg,
        posts: data.posts ?? DEFAULT_STATS.posts,
      };
    } else {
      // First visit — seed default stats
      setDoc(statsDocRef, { ...DEFAULT_STATS, lastUpdated: Date.now() }, { merge: true }).catch(() => {});
      _stats = { ...DEFAULT_STATS };
    }
    emit('servo-stats-change');
  },
  (error) => {
    console.error('Stats snapshot error:', error);
    _stats = { ...DEFAULT_STATS };
  }
);

// ── Public API ──

export function getStats() {
  return { ..._stats };
}

export async function addRescue(kg) {
  const newStats = {
    rescues: (_stats.rescues || 0) + 1,
    kg: (_stats.kg || 0) + (kg || 5),
    posts: _stats.posts || 0,
    lastUpdated: Date.now(),
  };
  await setDoc(statsDocRef, newStats, { merge: true });
  return newStats;
}

export async function addPost() {
  const newStats = {
    rescues: (_stats.rescues || 0) + 1,
    kg: (_stats.kg || 0) + Math.floor(5 + Math.random() * 15),
    posts: (_stats.posts || 0) + 1,
    lastUpdated: Date.now(),
  };
  await setDoc(statsDocRef, newStats, { merge: true });
  return newStats;
}

export function onStatsChange(callback) {
  const handler = (e) => callback(e.detail || getStats());
  window.addEventListener('servo-stats-change', handler);
  return () => window.removeEventListener('servo-stats-change', handler);
}
