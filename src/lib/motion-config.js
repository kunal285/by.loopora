export const ARTISAN_EASE = [0.22, 1, 0.36, 1];

export const SOFT_SPRING = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.9,
};

export const TAP_SCALE = 0.97;

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.1,
};

export const DURATION = {
  fast: 0.25,
  base: 0.5,
  slow: 0.75,
  hero: 0.85,
};

export function fadeUpVariants(y = 18, duration = DURATION.base) {
  return {
    hidden: { opacity: 0, y },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration, ease: ARTISAN_EASE },
    },
  };
}

export function staggerContainer(stagger = 0.07, delayChildren = 0) {
  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren,
      },
    },
  };
}

export const drawerRightVariants = {
  hidden: { x: "100%" },
  visible: {
    x: 0,
    transition: SOFT_SPRING,
  },
  exit: {
    x: "100%",
    transition: { duration: DURATION.fast, ease: ARTISAN_EASE },
  },
};

export const backdropVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.fast, ease: ARTISAN_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: DURATION.fast, ease: ARTISAN_EASE },
  },
};

export const modalVariants = {
  hidden: { opacity: 0, scale: 0.97, y: 8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SOFT_SPRING,
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 8,
    transition: { duration: DURATION.fast, ease: ARTISAN_EASE },
  },
};
