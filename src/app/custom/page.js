import nextDynamic from "next/dynamic";
import { SectionBlockSkeleton } from "@/components/ui/Skeleton";
import { getSiteSettings } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

const CustomOrderClient = nextDynamic(
  () => import("@/components/shop/CustomOrderClient"),
  { loading: () => <SectionBlockSkeleton heightClass="h-96" /> }
);

export const metadata = {
  title: "Custom Orders",
  description:
    "Commission a bespoke handmade piece from by.loopora in your preferred colors, sizing, and yarn texture.",
};

export default async function CustomPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
          Bespoke Studio
        </p>
        <h1 className="font-serif text-[36px] font-normal leading-[1.1] tracking-[-0.02em] text-espresso md:text-[46px]">
          Made to your <em className="italic text-terracotta-dark">palette</em>
        </h1>
        <p className="text-[15px] leading-[1.65] text-muted">
          Share your preferred tones, sizing notes, and inspiration photos. We
          will reply with yarn swatches and a studio lead time.
        </p>
      </div>

      <CustomOrderClient settings={settings} />
    </div>
  );
}
