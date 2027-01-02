"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import Reveal from "@/components/motion/Reveal";
import Badge from "@/components/ui/Badge";

export default function EditorialSpotlight({
  product,
  currencySymbol = "₹",
}) {
  const { addItem } = useCart();
  if (!product) return null;

  const img = product.images?.[0];

  const handleQuickAdd = () => {
    addItem(product, {
      quantity: 1,
      selectedColor: product.colorOptions?.[0] || "",
    });
  };

  return (
    <section
      id="spotlight"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 md:py-24 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Square Hero Product Photo — uncropped 1:1 framing */}
        <div className="lg:col-span-6">
          <Link
            href={`/product/${product.slug}`}
            className="group relative mx-auto block aspect-square w-full max-w-[540px] overflow-hidden rounded-2xl border border-[#E3D8C8] bg-[#EFE6D8] lg:mx-0"
          >
            {img?.url ? (
              <Image
                src={img.url}
                alt={img.alt || product.title}
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
            ) : null}
          </Link>
        </div>

        {/* Editorial Story & Quick-Add */}
        <Reveal className="space-y-6 lg:col-span-6">
          <Badge tone="terracotta">Studio Spotlight</Badge>

          <h2 className="font-serif text-4xl font-normal leading-[1.08] tracking-[-0.02em] text-[#2A1F1B] sm:text-5xl">
            {product.title},
            <br />
            <em className="italic text-[#C86D51] whitespace-nowrap">
              hand-finished.
            </em>
          </h2>

          <p className="max-w-lg font-sans text-[15px] leading-[1.75] text-[#675950] md:text-[16px]">
            {product.description}
          </p>

          <div className="flex flex-col gap-1 border-y border-[#E3D8C8] py-4 sm:flex-row sm:items-baseline sm:gap-4">
            <span className="font-serif text-[32px] font-medium tabular-nums text-[#2A1F1B]">
              {formatPrice(product.price, currencySymbol)}
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#675950]">
              {product.material || "Hand-crocheted cotton yarn"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#2A1F1B] px-8 py-4 text-[13px] font-medium uppercase tracking-[0.12em] text-[#F7F2EA] transition-colors hover:bg-[#3f2f29] cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={1.7} />
              <span>Add to Bag</span>
            </button>

            <Link
              href={`/product/${product.slug}`}
              className="group inline-flex items-center gap-1.5 border-b border-[#2A1F1B] pb-1 text-[13px] font-medium uppercase tracking-[0.12em] text-[#2A1F1B] transition-colors hover:border-[#A65138] hover:text-[#A65138]"
            >
              <span>View Details</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.6}
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
