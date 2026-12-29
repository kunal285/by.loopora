"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import EmptyState from "@/components/ui/EmptyState";
import Reveal from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";

export default function FeaturedGrid({ products = [], currencySymbol = "₹" }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <Reveal className="mb-8 flex items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
            Curated Batch
          </p>
          <h2 className="mt-1 font-serif text-[28px] font-medium leading-[1.2] text-espresso md:text-[36px]">
            Featured Pieces
          </h2>
        </div>
        <Link
          href="/shop"
          className="border-b border-espresso pb-1 text-[14px] font-medium text-espresso transition-colors hover:border-terracotta-dark hover:text-terracotta-dark"
        >
          Explore catalog
        </Link>
      </Reveal>

      {products.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Fresh batch in the works"
          description="No featured pieces are published yet. Check the full shop or request a custom colorway."
          actionLabel="Request Custom"
          actionHref="/custom"
        />
      ) : (
        <StaggerGroup
          stagger={0.08}
          className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-7 md:gap-y-10"
        >
          {products.map((product) => (
            <StaggerItem key={product.id || product.slug}>
              <ProductCard
                product={product}
                currencySymbol={currencySymbol}
              />
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
    </section>
  );
}
