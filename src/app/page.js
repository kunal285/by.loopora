import { Suspense } from "react";
import nextDynamic from "next/dynamic";
import Hero from "@/components/home/Hero";
import {
  CategoryStripSkeleton,
  ProductGridSkeleton,
  SectionBlockSkeleton,
} from "@/components/ui/Skeleton";
import {
  getActiveCategories,
  getActiveProducts,
  getSiteSettings,
} from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

const CategoryStrip = nextDynamic(
  () => import("@/components/home/CategoryStrip"),
  { loading: () => <CategoryStripSkeleton /> }
);
const FeaturedGrid = nextDynamic(
  () => import("@/components/home/FeaturedGrid"),
  {
    loading: () => (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ProductGridSkeleton count={3} />
      </div>
    ),
  }
);
const StoryBand = nextDynamic(() => import("@/components/home/StoryBand"), {
  loading: () => <SectionBlockSkeleton heightClass="h-80" />,
});
const CustomSteps = nextDynamic(() => import("@/components/home/CustomSteps"), {
  loading: () => <SectionBlockSkeleton heightClass="h-64" />,
});
const InstagramStrip = nextDynamic(
  () => import("@/components/home/InstagramStrip"),
  { loading: () => <SectionBlockSkeleton heightClass="h-48" /> }
);

async function CategoryStripSection() {
  const categories = await getActiveCategories();
  return <CategoryStrip categories={categories} />;
}

async function FeaturedGridSection({ currencySymbol }) {
  const featuredProducts = await getActiveProducts({ featuredOnly: true });
  return (
    <FeaturedGrid products={featuredProducts} currencySymbol={currencySymbol} />
  );
}

export default async function HomePage() {
  const settings = await getSiteSettings();
  const currencySymbol = settings.currencySymbol || "₹";

  return (
    <>
      <Hero settings={settings} />

      <Suspense fallback={<CategoryStripSkeleton />}>
        <CategoryStripSection />
      </Suspense>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <ProductGridSkeleton count={3} />
          </div>
        }
      >
        <FeaturedGridSection currencySymbol={currencySymbol} />
      </Suspense>

      <StoryBand settings={settings} />
      <CustomSteps />
      <InstagramStrip settings={settings} />
    </>
  );
}
