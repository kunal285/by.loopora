"use client";

import { AnimatePresence, motion } from "motion/react";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";

export default function AnimatedNumber({ value, formatted, className = "" }) {
  const display = formatted !== undefined ? formatted : String(value);

  return (
    <span className={`inline-flex overflow-hidden tabular-nums ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={display}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
          className="inline-block tabular-nums"
        >
          {display}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
