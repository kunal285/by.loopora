"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, Plus } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { useCart } from "@/context/CartContext";
import { ARTISAN_EASE } from "@/lib/motion-config";
import { formatPrice, formatStatusLabel } from "@/lib/utils";

export default function ProductCard({ product, currencySymbol = "₹" }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const primaryImage = product.images?.[0];
  const secondaryImage =
    product.images?.length > 1 ? product.images[1] : null;
  const statusLabel = formatStatusLabel(product.status);
  const isSoldOut = product.status === "sold-out";
  const badgeTone = isSoldOut ? "sand" : "sage";

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSoldOut) return;

    addItem(product, {
      quantity: 1,
      selectedColor: product.colorOptions?.[0] || "",
    });
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="group relative flex h-full flex-col">
      <Link
        href={`/product/${product.slug}`}
        className="block flex-1 focus:outline-none"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#EFE6D8]">
          {primaryImage?.url ? (
            <>
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt || product.title}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                onLoad={() => setImgLoaded(true)}
                className={[
                  "object-cover object-center transition-[transform,opacity] duration-700 ease-out group-hover:scale-105",
                  imgLoaded ? "opacity-100" : "opacity-0",
                ].join(" ")}
              />
              {secondaryImage?.url && (
                <Image
                  src={secondaryImage.url}
                  alt={secondaryImage.alt || product.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover object-center opacity-0 transition-[transform,opacity] duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
              <span className="font-serif text-[22px] italic text-espresso/55">
                loopora
              </span>
              <span className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-muted">
                Studio Piece
              </span>
            </div>
          )}

          {statusLabel && (
            <div className="absolute left-3 top-3 z-10 transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
              <Badge tone={badgeTone}>{statusLabel}</Badge>
            </div>
          )}
        </div>
      </Link>

      <div className="flex items-start justify-between gap-3 pt-4">
        <Link
          href={`/product/${product.slug}`}
          className="min-w-0 flex-1 space-y-1 focus:outline-none"
        >
          <h3 className="truncate font-serif text-[19px] font-medium leading-snug text-[#2A1F1B] transition-colors group-hover:text-[#A65138]">
            {product.title}
          </h3>
          <p className="font-sans text-[12px] font-medium tracking-[0.14em] tabular-nums text-[#675950]">
            {formatPrice(product.price, currencySymbol)}
          </p>
        </Link>

        {!isSoldOut && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleQuickAdd}
            aria-label={`Quick add ${product.title} to bag`}
            className={[
              "inline-flex h-11 shrink-0 items-center justify-center gap-1 rounded-full border text-[11px] font-medium uppercase tracking-[0.12em] transition-colors duration-200 cursor-pointer",
              added
                ? "border-[#1E3A2F] bg-[#1E3A2F] px-3.5 text-[#F7F2EA]"
                : "w-11 border-[#E3D8C8] bg-[#FBF8F3] text-[#2A1F1B] hover:border-[#2A1F1B] hover:bg-[#2A1F1B] hover:text-[#F7F2EA]",
            ].join(" ")}
          >
            <AnimatePresence mode="wait" initial={false}>
              {added ? (
                <motion.span
                  key="added"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.16, ease: ARTISAN_EASE }}
                  className="inline-flex items-center gap-1"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Added</span>
                </motion.span>
              ) : (
                <motion.span
                  key="plus"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.16, ease: ARTISAN_EASE }}
                  className="inline-flex items-center justify-center"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.6} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        )}
      </div>
    </div>
  );
}
