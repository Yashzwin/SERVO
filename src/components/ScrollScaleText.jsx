import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

/**
 * ScrollScaleText — Subtly scales text as it enters/exits the viewport.
 * Creates a "breathing" effect tied to scroll position.
 */
export default function ScrollScaleText({
  children,
  as: Tag = 'div',
  minScale = 1.0,
  maxScale = 1.05,
  className = '',
  style = {},
}) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  // Scale peaks when element is centered (scrollYProgress ~ 0.5)
  const scale = useTransform(
    scrollYProgress,
    [0, 0.3, 0.5, 0.7, 1],
    prefersReduced ? [1, 1, 1, 1, 1] : [minScale, maxScale, maxScale, maxScale, minScale]
  );

  const opacity = useTransform(
    scrollYProgress,
    [0, 0.15, 0.5, 0.85, 1],
    [0.7, 1, 1, 1, 0.7]
  );

  // Build the motion component dynamically
  const MotionTag = motion[Tag] || motion.div;

  return (
    <MotionTag
      ref={ref}
      className={className}
      style={{
        scale,
        opacity,
        transformOrigin: 'center',
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
    </MotionTag>
  );
}
