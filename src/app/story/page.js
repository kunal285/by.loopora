import Image from "next/image";
import Button from "@/components/ui/Button";
import BrandLogo from "@/components/ui/BrandLogo";
import { getSiteSettings } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Behind the Craft",
  description:
    "Discover the slow-craft process, natural fibers, care instructions, and made-to-order lead times behind by.loopora.",
};

export default async function StoryPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-20 lg:px-8 space-y-20">
      {/* Intro */}
      <section className="grid grid-cols-1 items-center gap-10 md:grid-cols-12">
        <div className="md:col-span-6 space-y-5">
          <div className="flex items-center gap-4">
            <BrandLogo variant="mark" size="lg" href={null} />
            <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
              Studio Story
            </p>
          </div>
          <h1 className="font-serif text-[36px] font-normal leading-[1.1] tracking-[-0.02em] text-espresso md:text-[48px]">
            Slow stitches, <em className="italic text-terracotta-dark">warm</em>{" "}
            textures.
          </h1>
          <p className="text-[15px] leading-[1.7] text-muted md:text-[16px]">
            {settings.storyBody}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Button href="/shop" variant="primary">
              Explore Pieces
            </Button>
            <Button href="/custom" variant="secondary">
              Request Custom
            </Button>
          </div>
        </div>

        <div className="md:col-span-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full rounded-b-2xl border border-line bg-sand">
            {settings.storyImageUrl ? (
              <Image
                src={settings.storyImageUrl}
                alt="by.loopora handmade process"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                <span className="font-serif text-[28px] italic text-espresso/70">
                  loopora
                </span>
                <span className="mt-2 text-[12px] uppercase tracking-[0.10em] text-muted">
                  Crafted by Hand
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Materials & Care */}
      <section
        id="care"
        className="grid grid-cols-1 gap-8 rounded-2xl border border-line bg-surface p-8 md:grid-cols-2 md:p-12"
      >
        <div className="space-y-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
            01 · Fibers
          </p>
          <h2 className="font-serif text-[28px] font-medium text-espresso">
            Thoughtful Materials
          </h2>
          <p className="text-[15px] leading-[1.65] text-muted">
            We work primarily with 4-ply combed cotton cords, mercerized organic
            cotton, and cotton-linen blends chosen for tactile structure and
            longevity without synthetic sheen.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
            02 · Care & Washing
          </p>
          <h2 className="font-serif text-[28px] font-medium text-espresso">
            Keeping Your Piece
          </h2>
          <p className="text-[15px] leading-[1.65] text-muted">
            Spot clean small marks with cool water and mild soap. For full
            washes, soak gently in cold water, press out excess water in a clean
            towel without wringing, and dry flat away from direct sun.
          </p>
        </div>
      </section>

      {/* Lead Times */}
      <section
        id="lead-times"
        className="rounded-2xl border border-line bg-sand p-8 md:p-12 space-y-6"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
          03 · Studio Cadence
        </p>
        <h2 className="font-serif text-[28px] font-medium text-espresso md:text-[34px]">
          Dispatch & Made-to-Order Lead Times
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-line bg-cream p-5 space-y-2">
            <h3 className="font-medium text-espresso">Ready to Ship</h3>
            <p className="text-[14px] leading-relaxed text-muted">
              Already finished and wet-blocked in our studio. Dispatched within
              2–3 business days.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-cream p-5 space-y-2">
            <h3 className="font-medium text-espresso">Made to Order</h3>
            <p className="text-[14px] leading-relaxed text-muted">
              Crocheted fresh for your order. Typical studio lead time is 5–12
              days depending on complexity.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-cream p-5 space-y-2">
            <h3 className="font-medium text-espresso">Custom Commissions</h3>
            <p className="text-[14px] leading-relaxed text-muted">
              Bespoke palettes and sizing. We confirm yarn availability and
              timeline within 48 hours of your request.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
