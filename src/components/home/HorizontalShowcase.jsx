"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import Reveal from "@/components/motion/Reveal";

export default function HorizontalShowcase({
  products = [],
  currencySymbol = "₹",
}) {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-52%"]);

  if (!products || products.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-label="Signature crochet showcase"
      className="relative border-y border-[#E3D8C8] bg-[#EFE6D8]"
    >
      {/* Desktop: Pinned horizontal scroll showcase */}
      <div className="hidden md:block md:h-[220vh]">
        <div className="sticky top-20 flex h-[calc(100vh-5rem)] flex-col justify-center overflow-hidden">
          <div className="mx-auto mb-10 flex w-full max-w-[1380px] items-end justify-between px-5 md:px-10">
            <Reveal>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#675950]">
                Signature Gallery
              </p>
              <h2 className="mt-2 font-serif text-4xl font-normal leading-[1.05] tracking-[-0.02em] text-[#2A1F1B] lg:text-5xl">
                Stitched for <em className="italic text-[#C86D51]">keeps.</em>
              </h2>
            </Reveal>
            <Link
              href="/shop"
              className="editorial-link group text-[12px] font-medium uppercase tracking-[0.14em] text-[#2A1F1B]"
            >
              <span>Browse full catalog</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.6}
              />
            </Link>
          </div>

          <div className="pl-5 md:pl-[max(2.5rem,calc((100vw-1380px)/2+2.5rem))]">
            <motion.div
              style={{ x }}
              className="flex w-max gap-8 pr-16 will-change-transform"
            >
              {products.map((product) => (
                <div
                  key={product.id || product.slug}
                  className="w-[300px] shrink-0 lg:w-[330px]"
                >
                  <ProductCard
                    product={product}
                    currencySymbol={currencySymbol}
                  />
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile: Native snappy horizontal swipe */}
      <div className="px-4 py-16 md:hidden">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#675950]">
              Signature Gallery
            </p>
            <h2 className="mt-1 font-serif text-3xl font-normal text-[#2A1F1B]">
              Stitched for <em className="italic text-[#C86D51]">keeps.</em>
            </h2>
          </div>
          <Link
            href="/shop"
            className="editorial-link text-[12px] font-medium uppercase tracking-[0.12em] text-[#2A1F1B]"
          >
            View all
          </Link>
        </div>

        <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
          {products.map((product) => (
            <div
              key={product.id || product.slug}
              className="w-[74vw] max-w-[290px] shrink-0 snap-start"
            >
              <ProductCard
                product={product}
                currencySymbol={currencySymbol}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
