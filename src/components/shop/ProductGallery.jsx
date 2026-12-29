"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ARTISAN_EASE, DURATION, SOFT_SPRING } from "@/lib/motion-config";

export default function ProductGallery({ images = [], title }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex];

  if (!images || images.length === 0) {
    return (
      <div className="flex aspect-square w-full flex-col items-center justify-center rounded-2xl border border-line/70 bg-surface p-8 text-center">
        <span className="font-serif text-[28px] italic text-espresso/60">
          loopora
        </span>
        <span className="mt-2 text-[12px] uppercase tracking-[0.1em] text-muted">
          Studio Photography Pending
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-line/70 bg-surface">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeImage.url}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
            className="relative h-full w-full"
          >
            <Image
              src={activeImage.url}
              alt={activeImage.alt || title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((img, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={img.url + idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={[
                  "relative aspect-square overflow-hidden rounded-xl border border-line/70 bg-surface transition-opacity cursor-pointer",
                  isActive ? "opacity-100" : "opacity-75 hover:opacity-100",
                ].join(" ")}
                aria-label={`View image ${idx + 1} of ${title}`}
              >
                <Image
                  src={img.url}
                  alt={img.alt || `${title} view ${idx + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover object-center"
                />
                {isActive && (
                  <motion.span
                    layoutId="thumb-ring"
                    transition={SOFT_SPRING}
                    className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-inset ring-terracotta-dark"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
