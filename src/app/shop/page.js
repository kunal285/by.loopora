import { Suspense } from "react";
import dynamic from "next/dynamic";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import {
  getActiveCategories,
  getActiveProducts,
  getSiteSettings,
} from "@/lib/storefront-data";

const ShopCatalogClient = dynamic(
  () => import("@/components/shop/ShopCatalogClient"),
  { loading: () => <ProductGridSkeleton count={6} /> }
);

export const metadata = {
  title: "Shop All Pieces",
  description:
    "Browse small-batch handmade crochet totes, table linens, wearables, and gift sets by loopora.",
};

async function ShopCatalogLoader({
  initialCategory,
  initialStatus,
  initialQuery,
}) {
  const [settings, categories, products] = await Promise.all([
    getSiteSettings(),
    getActiveCategories(),
    getActiveProducts(),
  ]);

  return (
    <ShopCatalogClient
      initialProducts={products}
      categories={categories}
      currencySymbol={settings.currencySymbol || "₹"}
      initialCategory={initialCategory}
      initialStatus={initialStatus}
      initialQuery={initialQuery}
    />
  );
}

export default async function ShopPage({ searchParams }) {
  const params = await searchParams;
  const initialCategory =
    typeof params?.category === "string" ? params.category : "all";
  const initialStatus =
    typeof params?.status === "string" ? params.status : "all";
  const initialQuery = typeof params?.q === "string" ? params.q : "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="mb-10 max-w-2xl space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
          Small-Batch Catalog
        </p>
        <h1 className="font-serif text-[36px] font-normal leading-[1.1] tracking-[-0.02em] text-espresso md:text-[46px]">
          Handcrafted <em className="italic text-terracotta-dark">Pieces</em>
        </h1>
        <p className="text-[15px] leading-[1.65] text-muted">
          Ready-to-ship studio editions and made-to-order designs crafted in
          combed cotton and natural linen.
        </p>
      </div>

      <Suspense fallback={<ProductGridSkeleton count={6} />}>
        <ShopCatalogLoader
          initialCategory={initialCategory}
          initialStatus={initialStatus}
          initialQuery={initialQuery}
        />
      </Suspense>
    </div>
  );
}
