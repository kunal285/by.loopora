"use client";

import Image from "next/image";
import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";
import ParallaxFrame from "@/components/motion/ParallaxFrame";
import StitchLine from "@/components/motion/StitchLine";
import AnimatedCounter from "@/components/motion/AnimatedCounter";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";

export default function StoryBand({ settings }) {
  const title =
    settings?.storyTitle || "Slow stitches, warm textures, made to keep.";
  const body =
    settings?.storyBody ||
    "Every loopora piece begins with unhurried hands, combed cotton cords, and a quiet palette inspired by sun-baked clay and dried sage. We craft in small numbered batches so nothing feels rushed or mass-produced.";
  const storyImageUrl = settings?.storyImageUrl;

  return (
    <section className="my-16 border-y border-line bg-linen/70 py-20 md:my-24 md:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-6">
          <ParallaxFrame
            offsetPx={12}
            className="mx-auto aspect-square w-full max-w-[480px] rounded-2xl border border-line bg-cream"
          >
            {storyImageUrl ? (
              <Image
                src={storyImageUrl}
                alt="Inside the by.loopora craft studio"
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover object-top scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                <span className="font-serif text-[26px] italic text-espresso/70">
                  Behind the Craft
                </span>
                <span className="mt-2 text-[12px] uppercase tracking-[0.10em] text-muted">
                  Combed Cotton · Natural Linen · Hand-Blocked
                </span>
              </div>
            )}
          </ParallaxFrame>
        </div>

        <StaggerGroup stagger={0.08} className="space-y-5 lg:col-span-6">
          <StaggerItem>
            <div className="flex items-center gap-4">
              <BrandLogo variant="mark" size="lg" href={null} />
              <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
                Behind the Craft
              </p>
            </div>
          </StaggerItem>
          <StaggerItem>
            <h2 className="font-serif text-[28px] font-medium leading-[1.2] text-espresso md:text-[36px]">
              {title}
            </h2>
          </StaggerItem>
          <StaggerItem>
            <div className="max-w-[140px] text-sage">
              <StitchLine strokeColor="#7a8b73" />
            </div>
          </StaggerItem>
          <StaggerItem>
            <p className="text-[15px] leading-[1.65] text-espresso/85 md:text-[16px]">
              {body}
            </p>
          </StaggerItem>

          <StaggerItem>
            <div className="grid grid-cols-3 gap-4 border-t border-line pt-5">
              <div>
                <p className="font-serif text-[24px] font-medium text-espresso md:text-[28px]">
                  <AnimatedCounter target={100} suffix="%" />
                </p>
                <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                  Hand-Crocheted
                </p>
              </div>
              <div>
                <p className="font-serif text-[24px] font-medium text-espresso md:text-[28px]">
                  <AnimatedCounter target={5} suffix=" Days" />
                </p>
                <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                  Studio Lead Time
                </p>
              </div>
              <div>
                <p className="font-serif text-[24px] font-medium text-espresso md:text-[28px]">
                  <AnimatedCounter target={6} suffix="+" />
                </p>
                <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                  Signature Blooms
                </p>
              </div>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="pt-2">
              <Link
                href="/story"
                className="inline-block border-b border-terracotta-dark pb-1 text-[14px] font-medium text-terracotta-dark transition-opacity hover:opacity-80"
              >
                Read our story & care guide
              </Link>
            </div>
          </StaggerItem>
        </StaggerGroup>
      </div>
    </section>
  );
}
