"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  MessageCircle,
  Minus,
  Palette,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import ProductGallery from "@/components/shop/ProductGallery";
import ProductCard from "@/components/shop/ProductCard";
import InfiniteMarquee from "@/components/motion/InfiniteMarquee";
import Reveal from "@/components/motion/Reveal";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useCart } from "@/context/CartContext";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";
import { buildWhatsAppUrl, formatPrice, formatStatusLabel } from "@/lib/utils";

const CustomizeDrawer = dynamic(
  () => import("@/components/shop/CustomizeDrawer"),
  { ssr: false }
);

function AccordionItem({ title, open, onToggle, children }) {
  return (
    <div className="border-b border-[#E3D8C8]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-[52px] w-full items-center justify-between gap-4 py-3 text-left text-[13px] font-medium uppercase tracking-[0.12em] text-[#2A1F1B] cursor-pointer"
      >
        <span>{title}</span>
        <ChevronDown
          className={[
            "h-4 w-4 shrink-0 text-[#675950] transition-transform duration-300",
            open ? "rotate-180" : "rotate-0",
          ].join(" ")}
          strokeWidth={1.6}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="accordion-body"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
            className="pb-4 text-[14px] leading-relaxed text-[#675950]"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProductDetailClient({
  product,
  settings,
  relatedProducts = [],
  productUrl = "",
}) {
  const { addItem } = useCart();
  const [selectedColor, setSelectedColor] = useState(
    product.colorOptions?.[0] || ""
  );
  const [quantity, setQuantity] = useState(1);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState("materials");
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
  const leadDays = Number(product.leadTimeDays) || 5;
  const lineTotal = product.price * quantity;
  const resolvedUrl =
    productUrl ||
    (typeof window !== "undefined" ? window.location.href : "");

  const handleAddToBag = () => {
    if (isSoldOut) return;
    addItem(product, { quantity, selectedColor });
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1500);
  };

  const whatsappBuyUrl = buildWhatsAppUrl(
    settings?.whatsappNumber,
    [
      `Hi @${settings?.instagramHandle || "by.loopora"}! I'd like to buy:`,
      `• ${product.title}${selectedColor ? ` (${selectedColor})` : ""} × ${quantity} — ${formatPrice(lineTotal, currencySymbol)}`,
      resolvedUrl ? `Link: ${resolvedUrl}` : "",
    ]
      .filter(Boolean)
      .join("\n")
  );

  return (
    <div className="mx-auto max-w-[1380px] px-5 pb-28 pt-10 md:px-10 md:py-16 lg:pb-16">
      <Link
        href="/shop"
        className="mb-8 inline-flex min-h-[44px] items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[#675950] transition-colors hover:text-[#2A1F1B]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Back to Shop
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Left (55%): Gallery */}
        <div className="lg:col-span-7">
          <ProductGallery images={product.images} title={product.title} />
        </div>

        {/* Right (45%): Sticky Details Panel */}
        <div className="space-y-6 lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-3 border-b border-[#E3D8C8] pb-6">
            {statusLabel && (
              <Badge tone={isSoldOut ? "sand" : "sage"}>{statusLabel}</Badge>
            )}
            <h1 className="font-serif text-[34px] font-normal leading-[1.1] tracking-[-0.02em] text-[#2A1F1B] md:text-[42px]">
              {product.title}
            </h1>
            <p className="font-serif text-[26px] font-medium tabular-nums text-[#2A1F1B]">
              {formatPrice(product.price, currencySymbol)}
            </p>
          </div>

          <p className="max-w-prose text-[15px] leading-[1.7] text-[#675950]">
            {product.description}
          </p>

          {/* Colorway Selector */}
          {product.colorOptions?.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#675950]">
                Colorway:{" "}
                <span className="text-[#2A1F1B]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colorOptions.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={[
                      "min-h-[40px] rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors cursor-pointer",
                      selectedColor === color
                        ? "bg-[#2A1F1B] text-[#F7F2EA]"
                        : "border border-[#E3D8C8] bg-[#FBF8F3] text-[#2A1F1B] hover:bg-[#EFE6D8]",
                    ].join(" ")}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          {!isSoldOut && (
            <div className="space-y-2.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#675950]">
                Quantity
              </p>
              <div className="inline-flex min-h-[44px] items-center rounded-full border border-[#E3D8C8] bg-[#FBF8F3]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-11 w-11 items-center justify-center rounded-l-full text-[#2A1F1B] transition-colors hover:bg-[#EFE6D8] cursor-pointer"
                >
                  <Minus className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <span className="min-w-[3rem] text-center text-[14px] font-medium tabular-nums text-[#2A1F1B]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-11 w-11 items-center justify-center rounded-r-full text-[#2A1F1B] transition-colors hover:bg-[#EFE6D8] cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-1">
            <Button
              onClick={handleAddToBag}
              disabled={isSoldOut}
              variant="primary"
              className="min-h-[48px] w-full bg-[#2A1F1B] hover:bg-[#3f2f29]"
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
                    Add to Bag ·{" "}
                    {formatPrice(product.price * quantity, currencySymbol)}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>

            {!isSoldOut && (
              <a
                href={whatsappBuyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E3A2F] px-7 py-3.5 text-[13px] font-medium uppercase tracking-[0.1em] text-[#F7F2EA] transition-colors hover:bg-[#172d24]"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
                Buy Now on WhatsApp
              </a>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[12px] text-[#675950]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-sage-dark" strokeWidth={1.6} />
                Secure Razorpay checkout
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-sage-dark" strokeWidth={1.6} />
                {product.status === "ready-to-ship"
                  ? "Ships in 2–3 business days"
                  : `Made to order · Ships in ${leadDays} days`}
              </span>
            </div>
          </div>

          {/* Expandable Accordions */}
          <div className="border-t border-[#E3D8C8] pt-2">
            <AccordionItem
              title="Materials & Care"
              open={openAccordion === "materials"}
              onToggle={() =>
                setOpenAccordion(
                  openAccordion === "materials" ? "" : "materials"
                )
              }
            >
              <p>
                {product.material || "Soft hand-crocheted cotton yarn with flexible wire-supported stem."}
              </p>
              {product.dimensions ? (
                <p className="mt-2">
                  <span className="font-medium text-[#2A1F1B]">Dimensions:</span>{" "}
                  {product.dimensions}
                </p>
              ) : null}
              <p className="mt-2">
                {product.careNotes ||
                  "Keep away from moisture; dust gently with a soft dry brush."}
              </p>
            </AccordionItem>

            <AccordionItem
              title="Shipping & Delivery"
              open={openAccordion === "shipping"}
              onToggle={() =>
                setOpenAccordion(openAccordion === "shipping" ? "" : "shipping")
              }
            >
              <p>
                Made-to-order blooms are crafted in{" "}
                {product.leadTimeDays || 5} studio days. Complimentary shipping
                applies automatically on orders above ₹1,999.
              </p>
            </AccordionItem>

            <AccordionItem
              title="Custom Color Requests"
              open={openAccordion === "custom"}
              onToggle={() =>
                setOpenAccordion(openAccordion === "custom" ? "" : "custom")
              }
            >
              <p className="mb-3">
                Want a custom bouquet, extra stems, or a different yarn shade?
                Share your palette directly with our studio.
              </p>
              <button
                type="button"
                onClick={() => setCustomizeOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#2A1F1B] px-5 py-2 text-[12px] font-medium uppercase tracking-[0.1em] text-[#2A1F1B] transition-colors hover:bg-[#EFE6D8] cursor-pointer"
              >
                <Palette className="h-3.5 w-3.5" strokeWidth={1.5} />
                Customize Colors
              </button>
            </AccordionItem>
          </div>
        </div>
      </div>

      <CustomizeDrawer
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        product={product}
        settings={settings}
      />

      {/* Sticky Mobile Add-to-Bag / Buy Bar */}
      {!isSoldOut && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E3D8C8] bg-[#F7F2EA]/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-[#2A1F1B]">
                {product.title}
              </p>
              <p className="font-sans text-[15px] font-semibold tabular-nums text-[#2A1F1B]">
                {formatPrice(lineTotal, currencySymbol)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <a
                href={whatsappBuyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Buy ${product.title} on WhatsApp`}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1E3A2F] text-[#F7F2EA] transition-colors hover:bg-[#172d24]"
              >
                <MessageCircle className="h-5 w-5" strokeWidth={1.6} />
              </a>
              <button
                type="button"
                onClick={handleAddToBag}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2A1F1B] px-5 py-2.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#F7F2EA] transition-colors hover:bg-[#3f2f29] cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2} />
                    Added
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
                    Add to Bag
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Related Pieces Auto-Scrolling Carousel */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-[#E3D8C8] pt-16">
          <Reveal className="mb-10 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#675950]">
                More from the Studio
              </p>
              <h2 className="mt-1 font-serif text-[28px] font-medium text-[#2A1F1B] md:text-[36px]">
                Related Pieces
              </h2>
            </div>
            <Link
              href="/shop"
              className="editorial-link text-[12px] font-medium uppercase tracking-[0.12em] text-[#2A1F1B]"
            >
              View all
            </Link>
          </Reveal>

          <InfiniteMarquee speedSeconds={38} pauseOnHover>
            {relatedProducts.map((rel) => (
              <div
                key={rel.id || rel.slug}
                className="w-[250px] shrink-0 pr-6 sm:w-[280px]"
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
