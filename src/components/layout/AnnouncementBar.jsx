"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";

export default function AnnouncementBar({ text, enabled }) {
  const [dismissed, setDismissed] = useState(false);

  return (
    <AnimatePresence initial={false}>
      {enabled && text && !dismissed && (
        <motion.div
          key="announcement-bar"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
          className="relative bg-espresso px-10 py-2 text-center text-[12px] tracking-[0.04em] text-cream"
        >
          <p className="mx-auto max-w-6xl truncate">{text}</p>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream cursor-pointer"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
