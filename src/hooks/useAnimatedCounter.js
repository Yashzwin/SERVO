import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom hook that animates a number from 0 to `value` when the element
 * scrolls into view (via IntersectionObserver).
 *
 * @param {number}   value      – target number to animate to
 * @param {number}   duration   – animation duration in ms (default 2000)
 * @param {number}   decimals   – decimal places to preserve (auto-detected if omitted)
 * @returns {{ count: number, ref: React.RefObject }}
 */
export default function useAnimatedCounter(value, duration = 2000, decimals) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const hasAnimated = useRef(false);
  const rafId = useRef(null);

  // Auto-detect decimal places from the target value
  const decimalPlaces =
    decimals ??
    (Number.isFinite(value) && !Number.isInteger(value)
      ? (String(value).split('.')[1] || '').length
      : 0);

  const animate = useCallback(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;

    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic for a satisfying deceleration
      const eased = 1 - Math.pow(1 - progress, 3);

      const current = eased * value;

      setCount(
        decimalPlaces > 0
          ? parseFloat(current.toFixed(decimalPlaces))
          : Math.round(current)
      );

      if (progress < 1) {
        rafId.current = requestAnimationFrame(step);
      } else {
        // Ensure we land exactly on the target
        setCount(
          decimalPlaces > 0
            ? parseFloat(value.toFixed(decimalPlaces))
            : Math.round(value)
        );
      }
    };

    rafId.current = requestAnimationFrame(step);
  }, [value, duration, decimalPlaces]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate();
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [animate]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  return { count, ref };
}
