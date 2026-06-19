import { useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import useLiquidHighlight from '../hooks/useLiquidHighlight';
import { findAncestorBackground, getBrightness, lerpColor } from '../utils/bgDetect';

/**
 * GlassCard — True liquid glass card.
 * Detects background color behind it, smoothly morphs its tint to match.
 * Tracks mouse for specular highlight.
 *
 * Props:
 *   children, variant ('light'|'dark'), highlight (bool), className,
 *   style, hoverable (bool), animated (bool)
 *   + any Framer Motion props
 */
export default function GlassCard({
  children,
  variant = 'light',
  highlight = true,
  className = '',
  style = {},
  hoverable = true,
  animated = false,
  ...rest
}) {
  const innerRef = useRef(null);
  const targetColor = useRef({ r: 255, g: 255, b: 255 });
  const currentColor = useRef({ r: 255, g: 255, b: 255 });
  const raf = useRef(null);

  const { ref: highlightRef, handlers } = useLiquidHighlight({ enabled: highlight });

  const setRef = useCallback((node) => {
    innerRef.current = node;
    highlightRef.current = node;
  }, [highlightRef]);

  const applyTint = useCallback(() => {
    function run() {
      const el = innerRef.current;
      if (!el) { raf.current = null; return; }

      const t = targetColor.current;
      const c = currentColor.current;

      const next = lerpColor(c, t, 0.1);
      c.r = next.r;
      c.g = next.g;
      c.b = next.b;

      const brightness = getBrightness(c);
      const tintOpacity = brightness > 180 ? 0.08 : brightness > 100 ? 0.12 : 0.18;
      const borderOpacity = brightness > 180 ? 0.2 : 0.35;

      el.style.setProperty('--lg-tint-r', c.r);
      el.style.setProperty('--lg-tint-g', c.g);
      el.style.setProperty('--lg-tint-b', c.b);
      el.style.setProperty('--lg-tint-a', tintOpacity);
      el.style.setProperty('--lg-border-a', borderOpacity);

      const dist = Math.abs(t.r - c.r) + Math.abs(t.g - c.g) + Math.abs(t.b - c.b);
      if (dist > 1) {
        raf.current = requestAnimationFrame(run);
      } else {
        raf.current = null;
      }
    }
    run();
  }, []);

  const detect = useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    targetColor.current = findAncestorBackground(el);
    if (!raf.current) raf.current = requestAnimationFrame(applyTint);
  }, [applyTint]);

  useEffect(() => {
    detect();

    let scrollTimeout;
    function onScroll() {
      if (scrollTimeout) return;
      scrollTimeout = setTimeout(() => { detect(); scrollTimeout = null; }, 80);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', detect);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', detect);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [detect]);

  const classes = [
    'liquid-glass',
    variant === 'dark' ? 'liquid-glass--on-dark' : '',
    hoverable ? 'liquid-glass--hoverable' : '',
    animated ? 'liquid-glass--animated' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <motion.div
      ref={setRef}
      className={classes}
      style={{ borderRadius: 16, ...style }}
      {...handlers}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
