"use client";

import Image from "next/image";
import Button from "@/components/ui/Button";
import Reveal from "@/components/motion/Reveal";
import ArchReveal from "@/components/motion/ArchReveal";
import ParallaxFrame from "@/components/motion/ParallaxFrame";
import { DURATION } from "@/lib/motion-config";

function renderHeadlineWithItalics(headline = "Crafted loop by <em>loop</em>") {
  const parts = headline.split(/(<em>.*?<\/em>)/gi);
  return parts.map((part, idx) => {
    const match = part.match(/^<em>(.*?)<\/em>$/i);
    if (match) {
      return (
        <em key={idx} className="italic font-normal text-terracotta-dark">
          {match[1]}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function Hero({ settings }) {
  const eyebrow = settings?.heroEyebrow || "Small-Batch Studio · Handcrafted";
  const headline = settings?.heroHeadline || "Crafted loop by <em>loop</em>";
  const subtext =
    settings?.heroSubtext ||
    "Tactile, slow-made crochet & fiber keepsakes in warm earth tones. Each piece is stitched by hand in small batches.";
  const heroImageUrl = settings?.heroImageUrl;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left Editorial Copy — immediate mount animation (above the fold) */}
        <div className="space-y-6 lg:col-span-6">
          <Reveal immediate delay={0} duration={DURATION.base}>
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted md:text-[12px]">
              {eyebrow}
            </p>
          </Reveal>

          <Reveal immediate delay={0.08} duration={DURATION.slow}>
            <h1 className="font-serif text-[36px] font-normal leading-[1.1] tracking-[-0.02em] text-espresso sm:text-[48px] lg:text-[56px]">
              {renderHeadlineWithItalics(headline)}
            </h1>
          </Reveal>

          <Reveal immediate delay={0.2} duration={DURATION.base}>
            <p className="max-w-lg text-[15px] leading-[1.65] text-muted md:text-[16px]">
              {subtext}
            </p>
          </Reveal>

          <Reveal immediate delay={0.28} duration={DURATION.base}>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Button href="/shop" variant="primary">
                Explore Shop
              </Button>
              <Button href="/custom" variant="secondary">
                Request Custom
              </Button>
            </div>
          </Reveal>
        </div>

        {/* Right 1:1 Arch-Top Photo Frame */}
        <div className="flex justify-center lg:col-span-6 lg:justify-end">
          <ArchReveal
            immediate
            delay={0.1}
            className="relative aspect-square w-full max-w-[460px] overflow-hidden rounded-t-full rounded-b-2xl border border-line bg-surface"
          >
            <ParallaxFrame offsetPx={10} className="h-full w-full">
              {heroImageUrl ? (
                <Image
                  src={heroImageUrl}
                  alt="by.loopora handmade fiber studio piece"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-10 text-center">
                  <span className="font-serif text-[34px] italic text-espresso/75">
                    loopora
                  </span>
                  <span className="mt-2 text-[12px] uppercase tracking-[0.12em] text-muted">
                    Small-Batch Fiber Studio
                  </span>
                  <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-muted/90">
                    Add a hero lifestyle photograph from Studio Admin → Settings.
                  </p>
                </div>
              )}
            </ParallaxFrame>
          </ArchReveal>
        </div>
      </div>
    </section>
  );
}
