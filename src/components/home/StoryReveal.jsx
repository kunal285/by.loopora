"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import BrandLogo from "@/components/ui/BrandLogo";

function KineticWord({ word, progress, range }) {
  const opacity = useTransform(progress, range, [0.22, 1.0]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.26em] inline-block">
      {word}
    </motion.span>
  );
}

const DEFAULT_STATEMENT =
  "At @by.loopora, every petal, leaf, and knitted pot is shaped by hand with soft cotton yarn — crafted slowly in small batches so your blooms stay warm and timeless.";

export default function StoryReveal({ text = DEFAULT_STATEMENT }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.45"],
  });

  const words = text.trim().split(/\s+/);

  return (
    <section
      ref={containerRef}
      aria-label="by.loopora craft philosophy"
      className="w-full bg-[#2A1F1B] px-4 py-24 text-[#F7F2EA] sm:px-6 md:py-32 lg:px-8"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center gap-4">
          <BrandLogo variant="mark" size="md" tone="light" href={null} />
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C86D51]">
            The Loopora Promise
          </span>
        </div>

        <p className="font-serif text-[28px] font-normal leading-[1.3] tracking-[-0.02em] text-[#F7F2EA] sm:text-[38px] md:text-[48px]">
          {words.map((word, idx) => {
            const start = idx / words.length;
            const end = Math.min(1, start + 1 / words.length);
            return (
              <KineticWord
                key={`${word}-${idx}`}
                word={word}
                progress={scrollYProgress}
                range={[start, end]}
              />
            );
          })}
        </p>
      </div>
    </section>
  );
}
