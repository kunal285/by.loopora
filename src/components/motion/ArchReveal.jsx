"use client";

import { motion } from "motion/react";
import { ARTISAN_EASE, DURATION, VIEWPORT_CONFIG } from "@/lib/motion-config";

export default function ArchReveal({
  children,
  delay = 0.1,
  immediate = true,
  className = "",
}) {
  const outerInitial = {
    opacity: 0,
    clipPath: "inset(8% 0% 0% 0% round 9999px 9999px 1rem 1rem)",
  };
  const outerTarget = {
    opacity: 1,
    clipPath: "inset(0% 0% 0% 0% round 9999px 9999px 1rem 1rem)",
  };

  if (immediate) {
    return (
      <motion.div
        initial={outerInitial}
        animate={outerTarget}
        transition={{ duration: DURATION.hero, delay, ease: ARTISAN_EASE }}
        className={className}
      >
        <motion.div
          initial={{ scale: 1.07 }}
          animate={{ scale: 1 }}
          transition={{ duration: DURATION.hero, delay, ease: ARTISAN_EASE }}
          className="h-full w-full"
        >
          {children}
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={outerInitial}
      whileInView={outerTarget}
      viewport={VIEWPORT_CONFIG}
      transition={{ duration: DURATION.slow, delay, ease: ARTISAN_EASE }}
      className={className}
    >
      <motion.div
        initial={{ scale: 1.07 }}
        whileInView={{ scale: 1 }}
        viewport={VIEWPORT_CONFIG}
        transition={{ duration: DURATION.slow, delay, ease: ARTISAN_EASE }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
