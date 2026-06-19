import { motion } from 'framer-motion';

export default function TextReveal({
  text,
  as: Tag = 'h2',
  className = '',
  delay = 0,
  style = {},
  once = true,
  amount = 0.3,
  stagger = 0.04,
  ...rest
}) {
  const words = text.split(' ');

  const MotionTag = motion[Tag] || motion.h2;

  return (
    <div style={{ overflow: 'hidden', perspective: 600, ...style }}>
      <MotionTag
        className={className}
        initial="hidden"
        whileInView="visible"
        viewport={{ once, amount }}
        variants={{
          visible: { transition: { staggerChildren: stagger } },
          hidden: {},
        }}
        {...rest}
      >
        {words.map((word, i) => (
          <motion.span
            key={i}
            variants={{
              hidden: { opacity: 0, y: 24, rotateX: -50 },
              visible: {
                opacity: 1,
                y: 0,
                rotateX: 0,
                transition: {
                  duration: 0.55,
                  ease: [0.25, 0.1, 0.25, 1],
                  delay: delay + i * stagger,
                },
              },
            }}
            style={{
              display: 'inline-block',
              marginRight: '0.3em',
              transformOrigin: 'bottom',
            }}
          >
            {word}
          </motion.span>
        ))}
      </MotionTag>
    </div>
  );
}
