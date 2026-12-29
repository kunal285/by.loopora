"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PackageOpen } from "lucide-react";
import FilterBar from "@/components/shop/FilterBar";
import ProductCard from "@/components/shop/ProductCard";
import EmptyState from "@/components/ui/EmptyState";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";

export default function ShopCatalogClient({
  initialProducts = [],
  categories = [],
  currencySymbol = "₹",
  initialCategory = "all",
  initialStatus = "all",
  initialQuery = "",
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedStatus, setSelectedStatus] = useState(initialStatus);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState("newest");

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = initialProducts.filter((product) => {
      if (
        selectedCategory !== "all" &&
        product.categorySlug !== selectedCategory
      ) {
        return false;
      }
      if (selectedStatus !== "all" && product.status !== selectedStatus) {
        return false;
      }
      if (q) {
        const haystack = [
          product.title,
          product.description,
          product.material,
          product.categorySlug,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    return list;
  }, [
    initialProducts,
    selectedCategory,
    selectedStatus,
    searchQuery,
    sortBy,
  ]);

  const handleReset = () => {
    setSelectedCategory("all");
    setSelectedStatus("all");
    setSearchQuery("");
    setSortBy("newest");
  };

  return (
    <div className="space-y-8">
      <FilterBar
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
        totalCount={filteredProducts.length}
      />

      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No pieces match your filter"
          description="Try clearing your search or switching to all categories. Looking for a specific color or size? We welcome custom requests."
          actionLabel="Reset Filters"
          onAction={handleReset}
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-7 md:gap-y-10">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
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
    </div>
  );
}
