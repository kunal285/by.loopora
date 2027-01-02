"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  CreditCard,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Input, Textarea } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import BrandLogo from "@/components/ui/BrandLogo";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";
import { buildWhatsAppUrl, formatPrice } from "@/lib/utils";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutClient({ settings }) {
  const { items, subtotal, clearCart, hydrated } = useCart();
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "+91 ",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    notes: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [activeAction, setActiveAction] = useState(""); // "" | "razorpay" | "whatsapp"
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  const currencySymbol = settings?.currencySymbol || "₹";
  const freeThreshold = Number(settings?.freeShippingThreshold) || 499;
  const standardFee = Number(settings?.standardShippingFee) || 120;
  const shippingFee =
    subtotal >= freeThreshold || subtotal === 0 ? 0 : standardFee;
  const total = subtotal + shippingFee;

  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    settings?.whatsappNumber ||
    "918329276568";

  const updateField = (field) => (e) => {
    setCustomer((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validateCustomerForm = () => {
    if (!customer.name.trim() || customer.name.trim().length < 2) {
      return "Please enter your full name.";
    }
    if (!customer.email.trim() || !customer.email.includes("@")) {
      return "Please enter a valid email address.";
    }
    if (!customer.phone.trim() || customer.phone.replace(/\D/g, "").length < 7) {
      return "Please enter a valid phone number with country code.";
    }
    if (!customer.address.trim() || customer.address.trim().length < 5) {
      return "Please enter your delivery street address.";
    }
    if (!customer.city.trim() || !customer.state.trim() || !customer.postalCode.trim()) {
      return "Please complete your city, state, and postal code.";
    }
    return "";
  };

  const buildOrderPayload = (channel) => ({
    items: items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      selectedColor: item.selectedColor || "",
    })),
    customer,
    orderChannel: channel,
    website: honeypot,
  });

  // Option A: Razorpay Payment Gateway Workflow
  const handleRazorpayCheckout = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    const formErr = validateCustomerForm();
    if (formErr) {
      setError(formErr);
      return;
    }

    setActiveAction("razorpay");
    setError("");

    try {
      const createRes = await fetch("/api/orders/razorpay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildOrderPayload("website")),
      });
      const createData = await createRes.json();
      if (!createRes.ok) {
        setError(
          createData?.details?.message ||
          createData?.error ||
          "Unable to start Razorpay checkout."
        );
        setActiveAction("");
        return;
      }

      // Local preview fallback when RAZORPAY_KEY_ID / SECRET are not set yet
      if (createData.mode === "local-fallback") {
        const verifyRes = await fetch("/api/orders/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            internal_id: createData.internal_id,
            order_id: createData.order_id,
            razorpay_order_id: createData.razorpay_order_id,
            razorpay_payment_id: `pay_local_${Date.now()}`,
            razorpay_signature: "local_preview",
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok) {
          setError(verifyData.error || "Payment verification failed.");
          setActiveAction("");
          return;
        }
        clearCart();
        setConfirmation({
          method: "RAZORPAY",
          order_id: createData.order_id,
          status: "PAID",
          items: createData.items,
          subtotal: createData.subtotal,
          shippingFee: createData.shippingFee,
          total_amount: createData.total_amount,
          razorpay_payment_id: verifyData.razorpay_payment_id,
        });
        setActiveAction("");
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        setError("Could not load Razorpay checkout.js. Please check your network.");
        setActiveAction("");
        return;
      }

      const rzp = new window.Razorpay({
        key: createData.key_id,
        amount: createData.amount,
        currency: createData.currency || "INR",
        name: "by.loopora",
        description: `Order #${createData.order_id}`,
        order_id: createData.razorpay_order_id,
        prefill: {
          name: customer.name,
          email: customer.email,
          contact: customer.phone,
        },
        theme: { color: "#A65138" },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/orders/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                internal_id: createData.internal_id,
                order_id: createData.order_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              setError(verifyData.error || "Payment verification failed.");
              return;
            }
            clearCart();
            setConfirmation({
              method: "RAZORPAY",
              order_id: createData.order_id,
              status: "PAID",
              items: createData.items,
              subtotal: createData.subtotal,
              shippingFee: createData.shippingFee,
              total_amount: createData.total_amount,
              razorpay_payment_id: verifyData.razorpay_payment_id,
            });
          } catch {
            setError("Payment verification failed. Contact studio with your payment ID.");
          } finally {
            setActiveAction("");
          }
        },
        modal: {
          ondismiss: () => {
            setActiveAction("");
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        setError(resp?.error?.description || "Payment failed. Please try again.");
        setActiveAction("");
      });

      rzp.open();
    } catch {
      setError("Network error while starting Razorpay checkout.");
      setActiveAction("");
    }
  };

  // Option B: WhatsApp Checkout Workflow
  const handleWhatsAppCheckout = async () => {
    if (items.length === 0) return;

    const formErr = validateCustomerForm();
    if (formErr) {
      setError(formErr);
      return;
    }

    setActiveAction("whatsapp");
    setError("");

    try {
      const res = await fetch("/api/orders/whatsapp/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildOrderPayload("whatsapp")),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.details?.message ||
          data?.error ||
          "Could not create WhatsApp draft order."
        );
        return;
      }

      const waUrl = buildWhatsAppUrl(whatsappNumber, data.formatted_summary);
      window.open(waUrl, "_blank", "noopener,noreferrer");

      clearCart();
      setConfirmation({
        method: "WHATSAPP",
        order_id: data.order_id,
        status: "WHATSAPP_PENDING",
        items: data.items,
        subtotal: data.subtotal,
        shippingFee: data.shippingFee,
        total_amount: data.total_amount,
        whatsappUrl: waUrl,
      });
    } catch {
      setError("Network error while creating WhatsApp order.");
    } finally {
      setActiveAction("");
    }
  };

  if (confirmation) {
    const isWhatsApp = confirmation.method === "WHATSAPP";
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-surface p-8 text-center md:p-12">
        <StaggerGroup immediate stagger={0.08} className="space-y-6">
          <StaggerItem>
            <div className="flex justify-center">
              <BrandLogo
                variant="stacked"
                size="lg"
                tone="dark"
                href={null}
                subtext="@by.loopora"
              />
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-sage-dark">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-7 w-7"
                aria-hidden="true"
              >
                <motion.path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.55, delay: 0.1, ease: ARTISAN_EASE }}
                />
              </svg>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                {isWhatsApp
                  ? `Draft Order #${confirmation.order_id} · Awaiting WhatsApp Confirmation`
                  : `Order #${confirmation.order_id} · Paid via Razorpay`}
              </p>
              <h1 className="font-serif text-[32px] font-medium text-espresso">
                {isWhatsApp
                  ? "Draft order created"
                  : "Payment successful & order confirmed"}
              </h1>
              <p className="text-[15px] text-muted">
                {isWhatsApp
                  ? "Your draft order has been saved and is awaiting confirmation on WhatsApp. If WhatsApp didn't open automatically, tap the button below."
                  : `Thank you! Your payment (${confirmation.razorpay_payment_id}) has been verified for ${formatPrice(
                    confirmation.total_amount,
                    currencySymbol
                  )}.`}
              </p>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="space-y-2.5 rounded-xl border border-line bg-cream p-5 text-left">
              {confirmation.items.map((item, idx) => (
                <div
                  key={item.productId + idx}
                  className="flex items-center justify-between text-[14px]"
                >
                  <span>
                    {item.quantity} × {item.title}
                    {item.selectedColor ? ` (${item.selectedColor})` : ""}
                  </span>
                  <span className="font-medium tabular-nums">
                    {formatPrice(item.unitPrice * item.quantity, currencySymbol)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-line pt-2.5 text-[14px] text-muted">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {confirmation.shippingFee === 0
                    ? "Complimentary"
                    : formatPrice(confirmation.shippingFee, currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-espresso">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatPrice(confirmation.total_amount, currencySymbol)}
                </span>
              </div>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              {isWhatsApp && confirmation.whatsappUrl && (
                <a
                  href={confirmation.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-terracotta-dark px-7 py-3.5 text-[14px] font-medium text-cream transition-colors hover:bg-[#91432c]"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                  Open WhatsApp Order
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              )}
              <Button href="/shop" variant={isWhatsApp ? "secondary" : "primary"}>
                <Check className="h-4 w-4" strokeWidth={1.5} />
                Continue Shopping
              </Button>
            </div>
          </StaggerItem>
        </StaggerGroup>
      </div>
    );
  }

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
        onSubmit={handleRazorpayCheckout}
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
            Shipping & Payment
          </p>
          <h2 className="mt-1 font-serif text-[24px] font-medium text-espresso">
            Delivery Details
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Choose to pay online via Razorpay or send a draft order on WhatsApp.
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
          label="Phone Number (with country code)"
          required
          value={customer.phone}
          onChange={updateField("phone")}
          placeholder="+91 98765 43210"
        />

        <Input
          id="co-address"
          label="Delivery Street Address"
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

        <AnimatePresence>
          {error && (
            <motion.p
              key="checkout-error"
              role="alert"
              aria-live="polite"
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

        {/* Dual Checkout Action Buttons */}
        <div className="space-y-3 pt-2">
          <Button
            type="submit"
            disabled={Boolean(activeAction) || items.length === 0}
            variant="primary"
            className="min-h-[48px] w-full"
          >
            <CreditCard className="h-4 w-4" strokeWidth={1.5} />
            {activeAction === "razorpay"
              ? "Opening Razorpay..."
              : `Pay Online with Razorpay · ${formatPrice(total, currencySymbol)}`}
          </Button>

          <Button
            type="button"
            onClick={handleWhatsAppCheckout}
            disabled={Boolean(activeAction) || items.length === 0}
            variant="secondary"
            className="min-h-[48px] w-full"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
            {activeAction === "whatsapp"
              ? "Creating Draft Order..."
              : "Order via WhatsApp"}
          </Button>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-sage-dark" strokeWidth={1.6} />
              Secure Razorpay checkout
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-sage-dark" strokeWidth={1.6} />
              Made to order · Ships in 5–12 studio days
            </span>
          </div>
        </div>
      </form>

      {/* Bag Summary */}
      <aside className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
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
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-line/70 bg-surface">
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
