"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { buildWhatsAppUrl, formatPrice } from "@/lib/utils";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import AnimatedNumber from "@/components/motion/AnimatedNumber";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";

export default function CartDrawer({ settings }) {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
    itemCount,
  } = useCart();

  const currencySymbol = settings?.currencySymbol || "₹";
  const freeThreshold = Number(settings?.freeShippingThreshold) || 499;
  const standardFee = Number(settings?.standardShippingFee) || 120;
  const shippingFee = subtotal >= freeThreshold || subtotal === 0 ? 0 : standardFee;
  const totalAmount = subtotal + shippingFee;
  const remainingForFree = Math.max(0, freeThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / freeThreshold) * 100));

  const whatsappMessage = [
    `Hi @${settings?.instagramHandle || "by.loopora"}! I'd like to place an order:`,
    "",
    ...items.map(
      (i, idx) =>
        `${idx + 1}. ${i.title}${i.selectedColor ? ` (${i.selectedColor})` : ""
        } — ${i.quantity} × ${formatPrice(
          i.price,
          currencySymbol
        )} = ${formatPrice(i.price * i.quantity, currencySymbol)}`
    ),
    "",
    `Items: ${itemCount}`,
    `Subtotal: ${formatPrice(subtotal, currencySymbol)}`,
    `Shipping: ${shippingFee === 0
      ? "Complimentary"
      : formatPrice(shippingFee, currencySymbol)
    }`,
    `Total: ${formatPrice(totalAmount, currencySymbol)}`,
  ].join("\n");

  return (
    <Modal
      open={isOpen}
      onClose={closeCart}
      title="Your Bag"
      subtitle={
        itemCount === 0
          ? "Ready for your first handmade piece"
          : `${itemCount} ${itemCount === 1 ? "piece" : "pieces"} selected`
      }
      variant="drawer"
    >
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sand text-espresso">
            <ShoppingBag className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <p className="font-serif text-[22px] text-espresso">
            Your bag is empty
          </p>
          <p className="mt-2 max-w-xs text-[14px] text-muted">
            Explore small-batch pieces or request a custom colorway made just for
            you.
          </p>
          <div className="mt-6 flex w-full max-w-xs flex-col gap-3">
            <Button href="/shop" onClick={closeCart} variant="primary">
              Explore Shop
            </Button>
            <Button href="/custom" onClick={closeCart} variant="secondary">
              Request Custom
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex min-h-full flex-col justify-between gap-6">
          <div className="space-y-5">
            {/* Free shipping progress */}
            <div className="rounded-xl border border-line bg-surface p-3.5">
              <p
                className={[
                  "text-[13px]",
                  remainingForFree === 0
                    ? "font-medium text-sage-dark"
                    : "text-espresso",
                ].join(" ")}
              >
                {remainingForFree === 0
                  ? "Complimentary shipping unlocked!"
                  : `Add ${formatPrice(
                    remainingForFree,
                    currencySymbol
                  )} more for complimentary shipping.`}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sand">
                <motion.div
                  initial={false}
                  animate={{ scaleX: progressPct / 100 }}
                  transition={{ duration: DURATION.base, ease: ARTISAN_EASE }}
                  className="h-full w-full origin-left rounded-full bg-sage"
                />
              </div>
            </div>

            {/* Line items with smooth exit & layout shift */}
            <ul className="divide-y divide-line">
              <AnimatePresence initial={false} mode="popLayout">
                {items.map((item) => (
                  <motion.li
                    key={item.key}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 24 }}
                    transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
                    className="flex gap-4 py-4"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={closeCart}
                      className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl border border-line/80 bg-[#f6f1ea]"
                    >
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-cover object-center"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-[0.14em] text-muted">
                          loopora
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={closeCart}
                            className="text-[15px] font-medium text-espresso hover:text-terracotta-dark"
                          >
                            {item.title}
                          </Link>
                          {item.selectedColor && (
                            <p className="mt-0.5 text-[12px] text-muted">
                              Color: {item.selectedColor}
                            </p>
                          )}
                        </div>
                        <span className="text-[14px] font-semibold tabular-nums text-espresso">
                          {formatPrice(item.price * item.quantity, currencySymbol)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex min-h-[44px] items-center rounded-full border border-line bg-surface">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.9 }}
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label={`Decrease quantity of ${item.title}`}
                            className="flex h-11 w-11 items-center justify-center rounded-l-full text-espresso hover:bg-sand cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </motion.button>
                          <span
                            aria-live="polite"
                            className="min-w-[2rem] text-center text-[13px] font-medium tabular-nums"
                          >
                            {item.quantity}
                          </span>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.9 }}
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label={`Increase quantity of ${item.title}`}
                            className="flex h-11 w-11 items-center justify-center rounded-r-full text-espresso hover:bg-sand cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </motion.button>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.9 }}
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.title}`}
                          className="flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-sand hover:text-terracotta-dark cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </motion.button>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>

          <div className="space-y-3 border-t border-[#E3D8C8] pt-5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] uppercase tracking-[0.14em] text-[#675950]">
                Subtotal
              </span>
              <AnimatedNumber
                value={subtotal}
                formatted={formatPrice(subtotal, currencySymbol)}
                className="font-serif text-[22px] font-medium text-[#2A1F1B]"
              />
            </div>
            <p className="text-[12px] text-[#675950]">
              Pay securely via Razorpay or confirm your order on WhatsApp.
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2A1F1B] px-7 py-4 text-[13px] font-medium uppercase tracking-[0.12em] text-[#F7F2EA] transition-colors hover:bg-[#3f2f29]"
            >
              Pay with Razorpay · {formatPrice(totalAmount, currencySymbol)}
            </Link>
            <a
              href={buildWhatsAppUrl(settings?.whatsappNumber, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1E3A2F] px-7 py-4 text-[13px] font-medium uppercase tracking-[0.12em] text-[#F7F2EA] transition-colors hover:bg-[#172d24]"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
              Order via WhatsApp
            </a>
          </div>
        </div>
      )}
    </Modal>
  );
}
