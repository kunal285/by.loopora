"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Input, Textarea } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";
import { formatPrice } from "@/lib/utils";
import { getActivePaymentProvider } from "@/lib/payments";

const PENDING_ORDER_KEY = "loopora_pending_order";

export default function CheckoutClient({ settings }) {
  const router = useRouter();
  const { items, subtotal, clearCart, hydrated } = useCart();
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    notes: "",
  });
  const [orderChannel, setOrderChannel] = useState("website");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const currencySymbol = settings?.currencySymbol || "₹";
  const freeThreshold = Number(settings?.freeShippingThreshold) || 1999;
  const standardFee = Number(settings?.standardShippingFee) || 120;
  const shippingFee =
    subtotal >= freeThreshold || subtotal === 0 ? 0 : standardFee;
  const total = subtotal + shippingFee;
  const paymentProvider = getActivePaymentProvider();

  const updateField = (field) => (e) => {
    setCustomer((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedColor: item.selectedColor || "",
          })),
          customer,
          orderChannel,
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.details?.message ||
            data?.error ||
            "Could not create order. Please review your details."
        );
        return;
      }

      window.sessionStorage.setItem(
        PENDING_ORDER_KEY,
        JSON.stringify(data.order)
      );
      clearCart();
      router.push("/checkout/payment");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (hydrated && items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your bag is empty"
        description="Add a handmade piece to your bag before checking out."
        actionLabel="Explore Shop"
        actionHref="/shop"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
      {/* Shipping & Contact Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:col-span-7"
      >
        <input
          type="text"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        <div className="border-b border-line pb-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
            Step 1 · Shipping & Contact
          </p>
          <h2 className="mt-1 font-serif text-[24px] font-medium text-espresso">
            Delivery Details
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            {paymentProvider.label} · Pricing is verified by our studio server.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="co-name"
            label="Full Name"
            required
            value={customer.name}
            onChange={updateField("name")}
            placeholder="Aarav Mehta"
          />
          <Input
            id="co-email"
            label="Email Address"
            type="email"
            required
            value={customer.email}
            onChange={updateField("email")}
            placeholder="aarav@example.com"
          />
        </div>

        <Input
          id="co-phone"
          label="Phone / WhatsApp Number"
          required
          value={customer.phone}
          onChange={updateField("phone")}
          placeholder="+91 98765 43210"
        />

        <Input
          id="co-address"
          label="Street Address"
          required
          value={customer.address}
          onChange={updateField("address")}
          placeholder="House / Flat No., Street, Landmark"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            id="co-city"
            label="City"
            required
            value={customer.city}
            onChange={updateField("city")}
          />
          <Input
            id="co-state"
            label="State"
            required
            value={customer.state}
            onChange={updateField("state")}
          />
          <Input
            id="co-postal"
            label="Postal Code"
            required
            value={customer.postalCode}
            onChange={updateField("postalCode")}
          />
        </div>

        <Textarea
          id="co-notes"
          label="Gift Note or Delivery Instructions (Optional)"
          rows={3}
          value={customer.notes}
          onChange={updateField("notes")}
          placeholder="Include a handwritten card message or delivery preference..."
        />

        <div className="space-y-2">
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
            Preferred Confirmation Channel
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { id: "website", label: "Studio Email" },
              { id: "whatsapp", label: "WhatsApp" },
              { id: "instagram", label: "Instagram DM" },
            ].map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setOrderChannel(ch.id)}
                className={[
                  "rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors cursor-pointer",
                  orderChannel === ch.id
                    ? "bg-espresso text-cream"
                    : "border border-line bg-cream text-espresso hover:bg-sand",
                ].join(" ")}
              >
                {ch.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p
              key="checkout-error"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
              className="text-[14px] text-terracotta-dark"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <Button
          type="submit"
          disabled={submitting || items.length === 0}
          variant="primary"
          className="w-full"
        >
          {submitting
            ? "Preparing Payment..."
            : `Continue to Payment · ${formatPrice(total, currencySymbol)}`}
          {!submitting && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
        </Button>
      </form>

      {/* Bag Summary */}
      <aside className="lg:col-span-5">
        <div className="space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <h2 className="font-serif text-[22px] font-medium text-espresso">
              Order Summary
            </h2>
            <Link
              href="/shop"
              className="text-[13px] text-terracotta-dark underline underline-offset-4"
            >
              Add more
            </Link>
          </div>

          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.key} className="flex gap-3.5 py-3.5">
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-sand">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex flex-1 justify-between gap-2 text-[14px]">
                  <div>
                    <p className="font-medium text-espresso">{item.title}</p>
                    <p className="text-[12px] text-muted">
                      Qty {item.quantity}
                      {item.selectedColor ? ` · ${item.selectedColor}` : ""}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums text-espresso">
                    {formatPrice(item.price * item.quantity, currencySymbol)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-line pt-4 text-[14px]">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="tabular-nums">
                {formatPrice(subtotal, currencySymbol)}
              </span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span className="tabular-nums">
                {shippingFee === 0
                  ? "Complimentary"
                  : formatPrice(shippingFee, currencySymbol)}
              </span>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-[16px] font-semibold text-espresso">
              <span>Total</span>
              <span className="tabular-nums">
                {formatPrice(total, currencySymbol)}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
