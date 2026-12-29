"use client";

import { motion } from "motion/react";
import { Search, X } from "lucide-react";
import { SOFT_SPRING } from "@/lib/motion-config";

const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "ready-to-ship", label: "Ready to Ship" },
  { id: "made-to-order", label: "Made to Order" },
];

export default function FilterBar({
  categories = [],
  selectedCategory,
  onCategoryChange,
  selectedStatus,
  onStatusChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  totalCount,
}) {
  const allCategories = [
    { slug: "all", name: "All Pieces" },
    ...categories,
  ];

  return (
    <div className="space-y-5 border-b border-line pb-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Category Pills with gliding layoutId */}
        <div className="flex flex-wrap items-center gap-2">
          {allCategories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onCategoryChange(cat.slug)}
                className={[
                  "relative rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors cursor-pointer",
                  active
                    ? "text-cream"
                    : "border border-line bg-surface text-espresso hover:bg-sand",
                ].join(" ")}
              >
                {active && (
                  <motion.span
                    layoutId="active-category-pill"
                    transition={SOFT_SPRING}
                    className="absolute inset-0 rounded-full bg-espresso"
                  />
                )}
                <span className="relative z-10">{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Search + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search pieces..."
              aria-label="Search products"
              className="w-full rounded-full border border-line bg-surface py-2 pl-9 pr-8 text-[14px] text-espresso placeholder:text-muted/60 focus:border-espresso focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-espresso cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort products"
            className="rounded-full border border-line bg-surface px-4 py-2 text-[13px] text-espresso focus:border-espresso focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Status Pills with gliding layoutId + count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((st) => {
            const active = selectedStatus === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onStatusChange(st.id)}
                className={[
                  "relative rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors cursor-pointer",
                  active
                    ? "text-cream"
                    : "border border-line bg-surface text-muted hover:text-espresso",
                ].join(" ")}
              >
                {active && (
                  <motion.span
                    layoutId="active-status-pill"
                    transition={SOFT_SPRING}
                    className="absolute inset-0 rounded-full bg-terracotta-dark"
                  />
                )}
                <span className="relative z-10">{st.label}</span>
              </button>
            );
          })}
        </div>

        <p className="text-[12px] uppercase tracking-[0.10em] text-muted">
          Showing {totalCount} {totalCount === 1 ? "piece" : "pieces"}
        </p>
      </div>
    </div>
  );
}
