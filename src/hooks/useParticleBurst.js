/**
 * useParticleBurst — Global singleton for triggering particle explosions.
 * ParticleBurst component sets the burst function, consumers call it.
 */

let burstFn = null;

export function setBurstFn(fn) {
  burstFn = fn;
}

export default function useParticleBurst() {
  return {
    burst(x, y) {
      burstFn?.(x, y);
    },
  };
}
