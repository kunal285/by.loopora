"use client";

import { motion } from "motion/react";
import { ARTISAN_EASE } from "@/lib/motion-config";

export default function Template({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: ARTISAN_EASE }}
    >
      {children}
    </motion.div>
  );
}
