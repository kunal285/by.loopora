"use client";

import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import StitchLine from "@/components/motion/StitchLine";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";

const STEPS = [
  {
    number: "01",
    title: "Pick a bloom style",
    description:
      "Start with any loopora silhouette—flower pots, single stems, or custom bouquets—or share an inspiration photo.",
  },
  {
    number: "02",
    title: "Choose yarn colors",
    description:
      "Select from our warm yarn palette—sunny yellow, classic red, blush pink, oat, or sage—or request a custom shade.",
  },
  {
    number: "03",
    title: "Hand-crocheted",
    description:
      "Each petal and leaf is crocheted to order with soft cotton yarn, shaped on a flexible stem, and packed gift-ready.",
  },
];

export default function CustomSteps() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
      <Reveal className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
            Bespoke Commissions
          </p>
          <h2 className="mt-1 font-serif text-[28px] font-medium leading-[1.2] text-espresso md:text-[36px]">
            How Custom Orders Work
          </h2>
        </div>
        <Link
          href="/custom"
          className="border-b border-terracotta-dark pb-1 text-[14px] font-medium text-terracotta-dark transition-opacity hover:opacity-80"
        >
          Start a custom request
        </Link>
      </Reveal>

      <div className="relative">
        {/* Horizontal decorative stitch connecting columns on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[16%] right-[16%] top-9 hidden md:block text-line"
        >
          <StitchLine strokeColor="#dfd5c7" dashed />
        </div>

        <StaggerGroup
          stagger={0.09}
          className="relative z-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10"
        >
          {STEPS.map((step) => (
            <StaggerItem key={step.number}>
              <div className="h-full space-y-3 rounded-2xl border border-line bg-surface p-7">
                <span className="font-serif text-[28px] italic text-terracotta-dark">
                  {step.number}.
                </span>
                <h3 className="font-serif text-[22px] font-medium text-espresso">
                  {step.title}
                </h3>
                <p className="text-[15px] leading-[1.65] text-muted">
                  {step.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
