"use client";

import { motion } from "motion/react";
import { ARTISAN_EASE, DURATION, VIEWPORT_CONFIG } from "@/lib/motion-config";

export default function StitchLine({
  className = "",
  strokeColor = "currentColor",
  dashed = false,
}) {
  return (
    <svg
      viewBox="0 0 240 8"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`h-2 w-full overflow-visible ${className}`}
    >
      <motion.path
        d="M 2 4 Q 60 1 120 4 T 238 4"
        stroke={strokeColor}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeDasharray={dashed ? "4 5" : undefined}
        initial={{ pathLength: 0, opacity: 0.4 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={VIEWPORT_CONFIG}
        transition={{ duration: DURATION.slow, ease: ARTISAN_EASE }}
      />
    </svg>
  );
}
