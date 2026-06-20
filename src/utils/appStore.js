/**
 * SERVO Stats Store (Firestore + localStorage hybrid)
 * Local-first: stats are saved to localStorage immediately,
 * then synced to Firestore for cross-device.
 *
 * Public API:
 *   getStats()                    → { rescues, kg, posts }
 *   addRescue(kg)                 → updated stats
 *   addPost(kg)                   → updated stats
 *   onStatsChange(callback)       → unsubscribe function
 */

import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import { getDeviceId } from './deviceId';

const STATS_KEY = 'servo_user_stats';
const DEFAULT_STATS = { rescues: 45, kg: 680, posts: 3 };

function loadLocal() {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        rescues: parsed.rescues ?? DEFAULT_STATS.rescues,
        kg: parsed.kg ?? DEFAULT_STATS.kg,
        posts: parsed.posts ?? DEFAULT_STATS.posts,
      };
    }
  } catch {}
  return null;
}

function saveLocal(stats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {}
}

let _stats = loadLocal() || { ...DEFAULT_STATS };
let statsDocRef = null;

function emit(eventName) {
  window.dispatchEvent(new CustomEvent(eventName));
}

// ── Subscribe to this device's stats document ──
try {
  statsDocRef = doc(db, 'stats', getDeviceId());

  onSnapshot(
    statsDocRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        const firestoreStats = {
          rescues: data.rescues ?? DEFAULT_STATS.rescues,
          kg: data.kg ?? DEFAULT_STATS.kg,
          posts: data.posts ?? DEFAULT_STATS.posts,
        };
        // Use Firestore data if it's newer/higher (merge: take the max of each)
        _stats = {
          rescues: Math.max(_stats.rescues, firestoreStats.rescues),
          kg: Math.max(_stats.kg, firestoreStats.kg),
          posts: Math.max(_stats.posts, firestoreStats.posts),
        };
      } else {
        // First visit — seed Firestore with local or defaults
        setDoc(statsDocRef, { ..._stats, lastUpdated: Date.now() }, { merge: true }).catch(() => {});
      }
      saveLocal(_stats);
      emit('servo-stats-change');
    },
    (error) => {
      console.warn('Stats snapshot error:', error?.message);
    }
  );
} catch (e) {
  console.warn('Stats listener init failed:', e?.message);
}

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
  _stats = newStats;
  saveLocal(newStats);
  emit('servo-stats-change');
  if (statsDocRef) {
    await setDoc(statsDocRef, newStats, { merge: true }).catch(() => {});
  }
  return newStats;
}

export async function addPost(kg) {
  const newStats = {
    rescues: (_stats.rescues || 0) + 1,
    kg: (_stats.kg || 0) + (kg || Math.floor(5 + Math.random() * 15)),
    posts: (_stats.posts || 0) + 1,
    lastUpdated: Date.now(),
  };
  _stats = newStats;
  saveLocal(newStats);
  emit('servo-stats-change');
  if (statsDocRef) {
    await setDoc(statsDocRef, newStats, { merge: true }).catch(() => {});
  }
  return newStats;
}

export function onStatsChange(callback) {
  const handler = (e) => callback(e.detail || getStats());
  window.addEventListener('servo-stats-change', handler);
  return () => window.removeEventListener('servo-stats-change', handler);
}
