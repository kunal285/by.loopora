"use client";

import { motion } from "motion/react";
import {
  ARTISAN_EASE,
  DURATION,
  VIEWPORT_CONFIG,
  fadeUpVariants,
  staggerContainer,
} from "@/lib/motion-config";

export function StaggerGroup({
  children,
  stagger = 0.07,
  delayChildren = 0,
  immediate = false,
  className = "",
}) {
  // Cap stagger so large catalogs stay responsive
  const safeStagger = Math.min(stagger, 0.09);
  const variants = staggerContainer(safeStagger, delayChildren);

  if (immediate) {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_CONFIG}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  y = 16,
  duration = DURATION.base,
  className = "",
}) {
  return (
    <motion.div
      variants={fadeUpVariants(y, duration)}
      transition={{ duration, ease: ARTISAN_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
