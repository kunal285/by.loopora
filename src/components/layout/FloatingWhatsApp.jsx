"use client";

import { motion } from "motion/react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";
import { TAP_SCALE } from "@/lib/motion-config";

export default function FloatingWhatsApp({ settings }) {
  const number =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    settings?.whatsappNumber ||
    "918329276568";

  const url = buildWhatsAppUrl(
    number,
    `Hi @${
      settings?.instagramHandle || "by.loopora"
    }! I have a question about your crochet blooms.`
  );

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-sage/35 animate-ping"
      />
      <motion.a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: TAP_SCALE }}
        aria-label="Chat with by.loopora on WhatsApp"
        className="relative flex h-12 w-12 items-center justify-center rounded-full border border-line bg-espresso text-cream shadow-[var(--shadow-warm)] transition-colors hover:bg-terracotta-dark"
      >
        <MessageCircle className="h-5 w-5" strokeWidth={1.6} />
      </motion.a>
    </div>
  );
}
