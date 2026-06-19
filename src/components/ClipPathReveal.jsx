import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

/**
 * ClipPathReveal — Text wipes in from left to right via clip-path animation.
 */
export default function ClipPathReveal({
  text,
  as: Tag = 'h2',
  className = '',
  style = {},
  duration = 0.8,
  delay = 0,
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <div style={{ overflow: 'hidden', ...style }} ref={ref}>
      <motion.div
        initial={{ clipPath: 'inset(0 100% 0 0)' }}
        animate={inView ? { clipPath: 'inset(0 0% 0 0)' } : {}}
        transition={{ duration, delay, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <Tag className={className} style={{ margin: 0 }}>
          {text}
        </Tag>
      </motion.div>
    </div>
  );
}
