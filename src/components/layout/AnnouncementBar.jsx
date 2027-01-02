"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import InfiniteMarquee from "@/components/motion/InfiniteMarquee";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";
import { formatPrice } from "@/lib/utils";

export default function AnnouncementBar({
  text,
  enabled,
  freeShippingThreshold,
  currencySymbol = "₹",
}) {
  const [dismissed, setDismissed] = useState(false);

  const threshold = Number(freeShippingThreshold);
  const tickerItems = [
    text || "Hand-crocheted forever blooms • Custom bouquets & colors open",
    threshold > 0
      ? `Complimentary Shipping Above ${formatPrice(threshold, currencySymbol)}`
      : null,
    "Instant Razorpay Checkout (UPI · Cards)",
    "Direct WhatsApp Studio Orders",
  ].filter(Boolean);

  return (
    <AnimatePresence initial={false}>
      {enabled && text && !dismissed && (
        <motion.div
          key="announcement-bar"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
          className="relative bg-espresso py-2 pr-10 text-[12px] tracking-[0.04em] text-cream"
        >
          <InfiniteMarquee speedSeconds={32} pauseOnHover>
            {tickerItems.map((item, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-6 px-6 whitespace-nowrap"
              >
                <span>{item}</span>
                <span className="text-rose-gold" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))}
          </InfiniteMarquee>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-2.5 top-1/2 z-10 -translate-y-1/2 rounded-full bg-espresso p-1 text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream cursor-pointer"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
