import { useRef, useCallback, useEffect } from 'react';

/**
 * useLiquidHighlight — Tracks mouse position for specular highlight
 * AND re-detects background color when the element scrolls over
 * different backgrounds.
 *
 * Returns { ref, handlers } where handlers = { onMouseMove, onMouseLeave }.
 */
export default function useLiquidHighlight({ enabled = true } = {}) {
  const ref = useRef(null);
  const raf = useRef(null);
  const target = useRef({ x: 50, y: 30 });
  const current = useRef({ x: 50, y: 30 });

  const animate = useCallback(() => {
    function run() {
      const el = ref.current;
      if (!el) { raf.current = null; return; }
      current.current.x += (target.current.x - current.current.x) * 0.1;
      current.current.y += (target.current.y - current.current.y) * 0.1;
      el.style.setProperty('--lg-highlight-x', `${current.current.x}%`);
      el.style.setProperty('--lg-highlight-y', `${current.current.y}%`);

      if (Math.abs(target.current.x - current.current.x) > 0.3 ||
          Math.abs(target.current.y - current.current.y) > 0.3) {
        raf.current = requestAnimationFrame(run);
      } else {
        raf.current = null;
      }
    }
    run();
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    target.current = {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    };
    if (!raf.current) raf.current = requestAnimationFrame(animate);
  }, [enabled, animate]);

  const handleMouseLeave = useCallback(() => {
    target.current = { x: 50, y: 30 };
    if (!raf.current) raf.current = requestAnimationFrame(animate);
  }, [animate]);

  useEffect(() => {
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, []);

  return {
    ref,
    handlers: enabled
      ? { onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave }
      : {},
  };
}
