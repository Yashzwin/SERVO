import { useRef, useEffect } from 'react';
import { setBurstFn } from '../hooks/useParticleBurst';

const PARTICLE_COUNT = 25;
const GRAVITY = 0.15;
const FRICTION = 0.98;
const LIFETIME = 1000;

/**
 * ParticleBurst — Fixed canvas overlay that spawns particle explosions.
 * Registers itself globally so any component can call useParticleBurst().burst(x, y).
 */
export default function ParticleBurst() {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const rafId = useRef(null);

  useEffect(() => {
    const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || isTouchDevice) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const now = performance.now();

      particles.current = particles.current.filter((p) => {
        const age = now - p.born;
        if (age > p.life) return false;

        p.vy += GRAVITY;
        p.vx *= FRICTION;
        p.vy *= FRICTION;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        const alpha = 1 - (age / p.life);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = `hsl(${p.hue}, 90%, 55%)`;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        return true;
      });

      if (particles.current.length > 0) {
        rafId.current = requestAnimationFrame(loop);
      } else {
        rafId.current = null;
      }
    }

    // Register burst function globally
    setBurstFn((x, y) => {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const angle = (Math.PI * 2 * i) / PARTICLE_COUNT + (Math.random() - 0.5) * 0.5;
        const velocity = 2 + Math.random() * 6;
        particles.current.push({
          x, y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity - 3,
          radius: 2 + Math.random() * 3,
          life: LIFETIME,
          born: performance.now(),
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.2,
          hue: 25 + Math.random() * 25,
        });
      }
      if (!rafId.current) {
        rafId.current = requestAnimationFrame(loop);
      }
    });

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId.current) cancelAnimationFrame(rafId.current);
      setBurstFn(null);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 5000,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    />
  );
}
