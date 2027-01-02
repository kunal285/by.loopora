import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

function renderHeadline(raw) {
  if (!raw || typeof raw !== "string") {
    return (
      <>
        Forever <em className="italic text-[#A65138]">blooms</em>,
        <br />
        loop by <em className="italic text-[#C86D51]">loop.</em>
      </>
    );
  }
  const parts = raw.split(/(<em>.*?<\/em>)/gi).filter(Boolean);
  return parts.map((part, idx) => {
    const match = part.match(/^<em>(.*?)<\/em>$/i);
    if (match) {
      return (
        <em key={idx} className="italic text-[#A65138]">
          {match[1]}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function Hero({ settings, slides = [] }) {
  const imageUrl =
    settings?.heroImageUrl ||
    slides?.[0]?.imageUrl ||
    "/seed-images/tulip-pot.png";
  const imageAlt =
    slides?.[0]?.title || "by.loopora handmade crochet blooms";

  return (
    <section className="bg-[#F7F2EA]">
      <div className="mx-auto max-w-[1380px] px-5 py-16 md:px-10 md:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Copy on Warm Alabaster */}
          <div className="space-y-6 lg:col-span-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#675950]">
              {settings?.heroEyebrow || "HANDMADE CROCHET BLOOMS"} · @
              {String(settings?.instagramHandle || "by.loopora").toUpperCase()}
            </p>

            <h1 className="font-serif text-5xl font-normal leading-[1.04] tracking-[-0.025em] text-[#2A1F1B] sm:text-6xl lg:text-[4.5rem]">
              {renderHeadline(settings?.heroHeadline)}
            </h1>

            <p className="max-w-lg text-[15px] leading-[1.7] text-[#675950] md:text-[17px]">
              {settings?.heroSubtext ||
                "Small-batch crochet flower pots and single stems crafted to stay soft, bright, and gift-ready long after fresh flowers fade."}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#2A1F1B] px-8 py-4 text-[13px] font-medium uppercase tracking-[0.12em] text-[#F7F2EA] transition-colors hover:bg-[#3f2f29]"
              >
                <span>Shop Blooms</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.6}
                />
              </Link>

              <Link
                href="/custom"
                className="inline-flex items-center justify-center rounded-full border border-[#2A1F1B] bg-transparent px-8 py-4 text-[13px] font-medium uppercase tracking-[0.12em] text-[#2A1F1B] transition-colors hover:bg-[#EFE6D8]"
              >
                Custom Bouquets
              </Link>
            </div>
          </div>

          {/* Right Static Arch-Top Photo Frame */}
          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <div className="relative aspect-square w-full max-w-[460px] overflow-hidden rounded-t-full rounded-b-2xl border border-[#E3D8C8] bg-[#EFE6D8]">
              <Image
                src={imageUrl}
                alt={imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 460px"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
