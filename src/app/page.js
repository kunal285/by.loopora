import { Suspense } from "react";
import nextDynamic from "next/dynamic";
import Hero from "@/components/home/Hero";
import BrandTicker from "@/components/home/BrandTicker";
import {
  ProductGridSkeleton,
  SectionBlockSkeleton,
} from "@/components/ui/Skeleton";
import { getActiveProducts, getSiteSettings } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

const EditorialSpotlight = nextDynamic(
  () => import("@/components/home/EditorialSpotlight"),
  { loading: () => <SectionBlockSkeleton heightClass="h-96" /> }
);
const HorizontalShowcase = nextDynamic(
  () => import("@/components/home/HorizontalShowcase"),
  { loading: () => <SectionBlockSkeleton heightClass="h-80" /> }
);
const StoryReveal = nextDynamic(() => import("@/components/home/StoryReveal"));
const FeaturedGrid = nextDynamic(
  () => import("@/components/home/FeaturedGrid"),
  {
    loading: () => (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ProductGridSkeleton count={3} />
      </div>
    ),
  }
);
const CustomSteps = nextDynamic(() => import("@/components/home/CustomSteps"), {
  loading: () => <SectionBlockSkeleton heightClass="h-64" />,
});
const InstagramStrip = nextDynamic(
  () => import("@/components/home/InstagramStrip"),
  { loading: () => <SectionBlockSkeleton heightClass="h-72" /> }
);

export default async function HomePage() {
  const [settings, featuredProducts] = await Promise.all([
    getSiteSettings(),
    getActiveProducts({ featuredOnly: true }),
  ]);
  const currencySymbol = settings.currencySymbol || "₹";

  const heroSlides = featuredProducts
    .filter((p) => p.images?.[0]?.url)
    .slice(0, 4)
    .map((p) => ({
      imageUrl: p.images[0].url,
      title: p.title,
      eyebrow:
        p.categorySlug === "crochet-pots" ? "Crochet Pots" : "Single Stems",
      href: `/product/${p.slug}`,
    }));

  const spotlightProduct =
    featuredProducts.find((p) => p.slug === "sunflower-pot") ||
    featuredProducts.find((p) => p.slug === "rose-pot") ||
    featuredProducts[0];

  return (
    <>
      <Hero settings={settings} slides={heroSlides} />

      <BrandTicker />

      <EditorialSpotlight
        product={spotlightProduct}
        currencySymbol={currencySymbol}
      />

      <HorizontalShowcase
        products={featuredProducts}
        currencySymbol={currencySymbol}
      />

      <StoryReveal />

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <ProductGridSkeleton count={3} />
          </div>
        }
      >
        <FeaturedGrid
          products={featuredProducts}
          currencySymbol={currencySymbol}
        />
      </Suspense>

      <CustomSteps />

      <InstagramStrip settings={settings} />
    </>
  );
}
