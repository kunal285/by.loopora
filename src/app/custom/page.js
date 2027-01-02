import Image from "next/image";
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
    "Commission a bespoke handmade crochet bloom arrangement from by.loopora in your preferred colors, sizing, and yarn texture.",
};

export default async function CustomPage() {
  const settings = await getSiteSettings();

  return (
    <section className="relative overflow-hidden bg-[#F4EFE6] py-16 md:py-24">
      {/* Subtle Paper Grain Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: "180px 180px",
        }}
      />

      {/* Desktop Decorative Studio Flat-Lay Framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden lg:block"
      >
        <div
          className="absolute left-0 top-1/2 h-[640px] w-[360px] -translate-y-1/2 xl:w-[430px]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, rgba(0,0,0,0.95) 55%, rgba(0,0,0,0) 100%)",
            maskImage:
              "linear-gradient(to right, rgba(0,0,0,0.95) 55%, rgba(0,0,0,0) 100%)",
          }}
        >
          <Image
            src="/brand/flatlay-left.png"
            alt=""
            fill
            sizes="430px"
            className="object-cover object-left opacity-90 mix-blend-multiply"
          />
        </div>

        <div
          className="absolute right-0 top-1/2 h-[620px] w-[340px] -translate-y-1/2 xl:w-[410px]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to left, rgba(0,0,0,0.95) 55%, rgba(0,0,0,0) 100%)",
            maskImage:
              "linear-gradient(to left, rgba(0,0,0,0.95) 55%, rgba(0,0,0,0) 100%)",
          }}
        >
          <Image
            src="/brand/flatlay-right.png"
            alt=""
            fill
            sizes="410px"
            className="object-cover object-right opacity-90 mix-blend-multiply"
          />
        </div>
      </div>

      {/* Centered Editorial Content */}
      <div className="relative z-10 mx-auto max-w-[1380px] px-5 md:px-10">
        <div className="mx-auto mb-12 max-w-xl space-y-4 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6B5B51]">
            Bespoke Studio
          </p>
          <h1 className="font-serif text-[40px] font-normal leading-[1.08] tracking-[-0.02em] text-[#2A1F1B] md:text-[54px]">
            Made to your <em className="italic text-[#C06C52]">palette</em>
          </h1>
          <p className="text-[15px] leading-[1.7] text-[#6B5B51]">
            Share your preferred yarn shades, bouquet notes, and inspiration
            photos. We will reply with swatches and a studio lead time.
          </p>
        </div>

        <CustomOrderClient settings={settings} />
      </div>
    </section>
  );
}
