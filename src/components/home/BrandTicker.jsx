"use client";

import InfiniteMarquee from "@/components/motion/InfiniteMarquee";

const PHRASES = [
  "CRAFTED LOOP BY LOOP",
  "FOREVER CROCHET BLOOMS",
  "SECURE RAZORPAY CHECKOUT",
  "ORDER VIA WHATSAPP",
  "MADE IN SMALL BATCHES",
];

export default function BrandTicker() {
  return (
    <section
      aria-label="Studio highlights"
      className="border-y border-[#3B2E29] bg-[#2A1F1B] py-4 text-[#F7F2EA]"
    >
      <InfiniteMarquee speedSeconds={36} pauseOnHover>
        {PHRASES.map((phrase, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-8 px-6 font-serif text-[16px] italic tracking-[0.04em] whitespace-nowrap md:text-[20px]"
          >
            <span>{phrase}</span>
            <span className="text-[12px] text-[#C86D51]" aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </InfiniteMarquee>
    </section>
  );
}
