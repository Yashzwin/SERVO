import { useRef, useEffect, useState } from 'react';

/**
 * GradientBorderCard — Animated spinning conic-gradient border wrapper.
 * Uses CSS @property for GPU-accelerated rotation with JS fallback.
 */
export default function GradientBorderCard({
  children,
  borderWidth = 2,
  className = '',
  style = {},
  borderRadius = 16,
  active = true,
  ...rest
}) {
  const wrapperRef = useRef(null);
  const angleRef = useRef(0);
  const rafId = useRef(null);
  const [hasProperty] = useState(() => {
    try {
      return !!(typeof window !== 'undefined' && window.CSS && window.CSS.registerProperty);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || hasProperty) return; // CSS handles it or motion reduced

    // JS fallback: animate conic-gradient angle
    function animate() {
      if (document.visibilityState === 'hidden') {
        rafId.current = null;
        return;
      }
      angleRef.current = (angleRef.current + 0.3) % 360;
      if (wrapperRef.current) {
        wrapperRef.current.style.background = `conic-gradient(
          from ${angleRef.current}deg,
          #F97316, #FB923C, #f59e0b, #FB923C, #F97316
        )`;
      }
      rafId.current = requestAnimationFrame(animate);
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && !rafId.current) {
        rafId.current = requestAnimationFrame(animate);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    rafId.current = requestAnimationFrame(animate);
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [hasProperty]);

  if (!active) {
    return (
      <div className={className} style={style} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <>
      <style>{`
        @property --border-angle {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes rotate-gradient {
          to { --border-angle: 360deg; }
        }
        @media (prefers-reduced-motion: reduce) {
          .gradient-border-spin { animation: none !important; }
        }
      `}</style>
      <div
        ref={wrapperRef}
        className={`gradient-border-spin ${className}`}
        style={{
          padding: borderWidth,
          borderRadius: borderRadius,
          background: hasProperty
            ? undefined // CSS animation handles it
            : 'conic-gradient(from 0deg, #F97316, #FB923C, #f59e0b, #FB923C, #F97316)',
          ...(hasProperty && {
            background: 'conic-gradient(from var(--border-angle), #F97316, #FB923C, #f59e0b, #FB923C, #F97316)',
            animation: 'rotate-gradient 3s linear infinite',
          }),
          ...style,
        }}
        {...rest}
      >
        <div style={{
          background: '#ffffff',
          borderRadius: Math.max(borderRadius - borderWidth, 0),
          overflow: 'hidden',
          height: '100%',
        }}>
          {children}
        </div>
      </div>
    </>
  );
}
