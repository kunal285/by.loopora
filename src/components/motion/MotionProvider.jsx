"use client";

import { MotionConfig } from "motion/react";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";

export default function MotionProvider({ children }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: DURATION.base, ease: ARTISAN_EASE }}
    >
      {children}
    </MotionConfig>
  );
}
