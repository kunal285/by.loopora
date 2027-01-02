"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, MessageCircle, Palette, ShoppingBag } from "lucide-react";
import ProductGallery from "@/components/shop/ProductGallery";
import ProductCard from "@/components/shop/ProductCard";
import InfiniteMarquee from "@/components/motion/InfiniteMarquee";
import Reveal from "@/components/motion/Reveal";
import Badge from "@/components/ui/Badge";

const CustomizeDrawer = dynamic(
  () => import("@/components/shop/CustomizeDrawer"),
  { ssr: false }
);
import Button from "@/components/ui/Button";
import { useCart } from "@/context/CartContext";
import { ARTISAN_EASE } from "@/lib/motion-config";
import { buildWhatsAppUrl, formatPrice, formatStatusLabel } from "@/lib/utils";

export default function ProductDetailClient({
  product,
  settings,
  relatedProducts = [],
}) {
  const { addItem } = useCart();
  const [selectedColor, setSelectedColor] = useState(
    product.colorOptions?.[0] || ""
  );
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const currencySymbol = settings?.currencySymbol || "₹";
  const isSoldOut = product.status === "sold-out";
  const statusLabel = formatStatusLabel(product.status);

  const handleAddToBag = () => {
    if (isSoldOut) return;
    addItem(product, { quantity: 1, selectedColor });
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16 lg:px-8">
      <Link
        href="/shop"
        className="mb-8 inline-flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:text-espresso"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Back to Shop
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <ProductGallery images={product.images} title={product.title} />
        </div>

        {/* Details */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-3 border-b border-line pb-6">
            {statusLabel && (
              <Badge tone={isSoldOut ? "sand" : "sage"}>{statusLabel}</Badge>
            )}
            <h1 className="font-serif text-[32px] font-medium leading-[1.15] text-espresso md:text-[40px]">
              {product.title}
            </h1>
            <p className="font-sans text-[22px] font-semibold tabular-nums text-espresso">
              {formatPrice(product.price, currencySymbol)}
            </p>
          </div>

          <p className="text-[15px] leading-[1.7] text-espresso/85">
            {product.description}
          </p>

          {/* Color Options */}
          {product.colorOptions?.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                Colorway:{" "}
                <span className="text-espresso">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colorOptions.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={[
                      "rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors cursor-pointer",
                      selectedColor === color
                        ? "bg-espresso text-cream"
                        : "border border-line bg-surface text-espresso hover:bg-sand",
                    ].join(" ")}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-2">
            <Button
              onClick={handleAddToBag}
              disabled={isSoldOut}
              variant="primary"
              className="w-full"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isSoldOut ? (
                  <motion.span key="sold-out">Currently Sold Out</motion.span>
                ) : added ? (
                  <motion.span
                    key="added"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: ARTISAN_EASE }}
                    className="inline-flex items-center gap-2"
                  >
                    <Check className="h-4 w-4" strokeWidth={2} />
                    Added to Bag
                  </motion.span>
                ) : (
                  <motion.span
                    key="add"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: ARTISAN_EASE }}
                    className="inline-flex items-center gap-2"
                  >
                    <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
                    Add to Bag
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
            {!isSoldOut && (
              <a
                href={buildWhatsAppUrl(
                  settings?.whatsappNumber,
                  `Hi @${
                    settings?.instagramHandle || "by.loopora"
                  }! I'd like to buy:\n• 1 × ${product.title}${
                    selectedColor ? ` (${selectedColor})` : ""
                  } — ${formatPrice(product.price, currencySymbol)}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-espresso bg-surface px-7 py-3.5 text-[14px] font-medium text-espresso transition-colors hover:bg-sand"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                Buy Now on WhatsApp
              </a>
            )}
            <Button
              onClick={() => setCustomizeOpen(true)}
              variant="secondary"
              className="w-full"
            >
              <Palette className="h-4 w-4" strokeWidth={1.5} />
              Customize Colors / Message Us
            </Button>
            {product.categorySlug === "single-stems" && (
              <button
                type="button"
                onClick={() => setCustomizeOpen(true)}
                className="text-left text-[13px] leading-relaxed text-muted transition-colors hover:text-terracotta-dark cursor-pointer"
              >
                Want a custom bouquet or different yarn shade?{" "}
                <span className="underline underline-offset-4 text-espresso">
                  Bundle stems or customize colors below.
                </span>
              </button>
            )}
          </div>

          {/* Specifications */}
          <div className="divide-y divide-line border-y border-line text-[14px]">
            {product.material && (
              <div className="flex justify-between gap-4 py-3.5">
                <span className="text-muted">Material</span>
                <span className="text-right font-medium text-espresso">
                  {product.material}
                </span>
              </div>
            )}
            {product.dimensions && (
              <div className="flex justify-between gap-4 py-3.5">
                <span className="text-muted">Dimensions</span>
                <span className="text-right font-medium text-espresso">
                  {product.dimensions}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-4 py-3.5">
              <span className="text-muted">Studio Lead Time</span>
              <span className="text-right font-medium text-espresso">
                {product.leadTimeDays
                  ? `${product.leadTimeDays} studio days`
                  : "2–3 business days"}
              </span>
            </div>
            {product.careNotes && (
              <div className="space-y-1 py-3.5">
                <span className="block text-muted">Care Notes</span>
                <p className="leading-relaxed text-espresso">
                  {product.careNotes}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <CustomizeDrawer
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        product={product}
        settings={settings}
      />

      {/* Related Pieces Auto-Scrolling Carousel */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-line pt-14">
          <Reveal className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
                More from the Studio
              </p>
              <h2 className="mt-1 font-serif text-[28px] font-medium text-espresso md:text-[34px]">
                Related Pieces
              </h2>
            </div>
            <Link
              href="/shop"
              className="border-b border-espresso pb-1 text-[14px] font-medium text-espresso transition-colors hover:border-terracotta-dark hover:text-terracotta-dark"
            >
              View all
            </Link>
          </Reveal>

          <InfiniteMarquee speedSeconds={38} pauseOnHover>
            {relatedProducts.map((rel) => (
              <div
                key={rel.id || rel.slug}
                className="w-[240px] shrink-0 pr-5 sm:w-[270px]"
              >
                <ProductCard
                  product={rel}
                  currencySymbol={currencySymbol}
                />
              </div>
            ))}
          </InfiniteMarquee>
        </section>
      )}
    </div>
  );
}
