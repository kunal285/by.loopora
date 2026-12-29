"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, ShoppingBag } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { useCart } from "@/context/CartContext";
import { ARTISAN_EASE } from "@/lib/motion-config";
import { formatPrice, formatStatusLabel } from "@/lib/utils";

export default function ProductCard({ product, currencySymbol = "₹" }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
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
    timerRef.current = setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="group relative">
      <Link
        href={`/product/${product.slug}`}
        className="block focus:outline-none"
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-line/70 bg-surface">
          {primaryImage?.url ? (
            <>
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt || product.title}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              {secondaryImage?.url && (
                <Image
                  src={secondaryImage.url}
                  alt={secondaryImage.alt || product.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover object-center opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 group-hover:scale-[1.03]"
                />
              )}
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
              <span className="font-serif text-[20px] italic text-espresso/60">
                loopora
              </span>
              <span className="mt-1 text-[11px] uppercase tracking-[0.1em] text-muted">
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

        <div className="space-y-1 pt-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-sans text-[15px] font-medium leading-snug text-espresso transition-colors group-hover:text-terracotta-dark md:text-[16px]">
              {product.title}
            </h3>
            <span className="shrink-0 font-sans text-[15px] font-semibold tabular-nums text-espresso">
              {formatPrice(product.price, currencySymbol)}
            </span>
          </div>
          {product.material && (
            <p className="line-clamp-1 text-[13px] text-muted">
              {product.material}
            </p>
          )}
        </div>
      </Link>

      {!isSoldOut && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={handleQuickAdd}
          aria-label={`Quick add ${product.title} to bag`}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12px] font-medium text-espresso transition-colors hover:border-espresso hover:bg-sand cursor-pointer"
        >
          <AnimatePresence mode="wait" initial={false}>
            {added ? (
              <motion.span
                key="added"
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.16, ease: ARTISAN_EASE }}
                className="inline-flex items-center gap-1 text-sage-dark"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                Added
              </motion.span>
            ) : (
              <motion.span
                key="add"
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.16, ease: ARTISAN_EASE }}
                className="inline-flex items-center gap-1.5"
              >
                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                Add to Bag
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      )}
    </div>
  );
}
