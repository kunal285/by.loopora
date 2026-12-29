"use client";

import { motion } from "motion/react";
import { ARTISAN_EASE, DURATION, VIEWPORT_CONFIG } from "@/lib/motion-config";

const VARIANT_MAP = {
  fadeUp: {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0 },
  },
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },
  slideLeft: {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0 },
  },
  slideRight: {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  },
  scaleSoft: {
    hidden: { opacity: 0, scale: 0.96 },
    visible: { opacity: 1, scale: 1 },
  },
};

export default function Reveal({
  children,
  variant = "fadeUp",
  delay = 0,
  duration = DURATION.base,
  immediate = false,
  className = "",
}) {
  const chosen = VARIANT_MAP[variant] || VARIANT_MAP.fadeUp;

  if (immediate) {
    return (
      <motion.div
        initial={chosen.hidden}
        animate={chosen.visible}
        transition={{ duration, delay, ease: ARTISAN_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={chosen.hidden}
      whileInView={chosen.visible}
      viewport={VIEWPORT_CONFIG}
      transition={{ duration, delay, ease: ARTISAN_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
