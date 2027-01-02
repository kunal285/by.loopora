"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import EmptyState from "@/components/ui/EmptyState";
import Reveal from "@/components/motion/Reveal";
import { ARTISAN_EASE, DURATION, SOFT_SPRING } from "@/lib/motion-config";

const FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "crochet-pots", label: "Crochet Pots" },
  { id: "single-stems", label: "Single Stems" },
];

export default function FeaturedGrid({ products = [], currencySymbol = "₹" }) {
  const [activeTab, setActiveTab] = useState("all");

  const visibleProducts = useMemo(() => {
    if (activeTab === "all") return products;
    return products.filter((p) => p.categorySlug === activeTab);
  }, [products, activeTab]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
      <Reveal className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
            Curated Batch
          </p>
          <h2 className="mt-1 font-serif text-[28px] font-medium leading-[1.2] text-espresso md:text-[36px]">
            Shop the Blooms
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Interactive Category Filter Tabs */}
          <div className="flex items-center gap-1.5 rounded-full border border-line bg-surface p-1">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={[
                    "relative rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer",
                    active ? "text-cream" : "text-muted hover:text-espresso",
                  ].join(" ")}
                >
                  {active && (
                    <motion.span
                      layoutId="featured-filter-pill"
                      transition={SOFT_SPRING}
                      className="absolute inset-0 rounded-full bg-espresso"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            href="/shop"
            className="border-b border-espresso pb-1 text-[14px] font-medium text-espresso transition-colors hover:border-terracotta-dark hover:text-terracotta-dark"
          >
            Explore all
          </Link>
        </div>
      </Reveal>

      {visibleProducts.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Fresh batch in the works"
          description="No pieces in this category yet. Explore all blooms or request a custom bouquet."
          actionLabel="View All Blooms"
          onAction={() => setActiveTab("all")}
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-7 md:gap-y-10">
          <AnimatePresence mode="popLayout">
            {visibleProducts.map((product) => (
              <motion.div
                key={product.id || product.slug}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
              >
                <ProductCard
                  product={product}
                  currencySymbol={currencySymbol}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
