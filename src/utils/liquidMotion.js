/**
 * liquidMotion — Spring presets for liquid glass UI feel.
 * iOS 26-inspired: elastic, bouncy, satisfying interactions.
 * Use with Framer Motion: transition={liquidMotion.squash}
 */

const liquidMotion = {
  /** Buttons: stretchy press-and-release (iOS feel) */
  button: {
    type: 'spring',
    stiffness: 300,
    damping: 15,
    mass: 0.6,
  },

  /** Cards: gentle stretch on hover */
  card: {
    type: 'spring',
    stiffness: 180,
    damping: 18,
    mass: 0.8,
  },

  /** Modals: overshooty entrance (iOS sheet) */
  modal: {
    type: 'spring',
    stiffness: 220,
    damping: 18,
    mass: 0.8,
  },

  /** Sheets / bottom panels: bouncy settle */
  sheet: {
    type: 'spring',
    stiffness: 150,
    damping: 12,
    mass: 1,
  },

  /** Nav items: subtle wobble */
  nav: {
    type: 'spring',
    stiffness: 280,
    damping: 20,
    mass: 0.6,
  },

  /** Page transitions: iPhone-style slide + settle */
  pageSlide: {
    type: 'spring',
    stiffness: 200,
    damping: 25,
    mass: 0.9,
  },

  /** Stagger delay between children */
  stagger: 0.05,

  /** Hover: stretchy scale-up with slight overshoot */
  hoverSquash: {
    scale: 1.03,
    transition: { type: 'spring', stiffness: 400, damping: 12 },
  },

  /** Tap: compress with border-radius stretch (elastic) */
  tapSquash: {
    scale: 0.95,
    scaleX: 1.04,
    transition: { type: 'spring', stiffness: 500, damping: 15 },
  },

  /** Elastic drag: rubber-band feel */
  elastic: {
    type: 'spring',
    stiffness: 100,
    damping: 8,
    mass: 1,
  },

  /** Quick snap: for tab switches */
  snap: {
    type: 'spring',
    stiffness: 400,
    damping: 25,
    mass: 0.5,
  },
};

export default liquidMotion;
