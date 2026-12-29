"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  MessageCircle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Button from "@/components/ui/Button";
import BrandLogo from "@/components/ui/BrandLogo";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";
import { buildWhatsAppUrl, formatPrice } from "@/lib/utils";

const PENDING_ORDER_KEY = "loopora_pending_order";
let cachedOrderRaw = null;
let cachedOrderParsed = null;

function getPendingOrderSnapshot() {
  try {
    const raw = window.sessionStorage.getItem(PENDING_ORDER_KEY);
    if (raw === cachedOrderRaw) return cachedOrderParsed;
    cachedOrderRaw = raw;
    cachedOrderParsed = raw ? JSON.parse(raw) : null;
    return cachedOrderParsed;
  } catch {
    return null;
  }
}

function getServerPendingOrder() {
  return null;
}

const subscribeNoop = () => () => {};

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

const PAYMENT_METHODS = [
  {
    id: "razorpay",
    title: "Pay Online with Razorpay",
    subtitle: "UPI, Cards, Netbanking & Wallets",
    icon: CreditCard,
  },
  {
    id: "cod",
    title: "Cash / Pay on Delivery",
    subtitle: "Pay when your handmade parcel arrives",
    icon: Truck,
  },
  {
    id: "whatsapp",
    title: "Pay via WhatsApp / Instagram DM",
    subtitle: "Confirm & pay directly with our studio",
    icon: MessageCircle,
  },
];

export default function PaymentClient({ settings }) {
  const order = useSyncExternalStore(
    subscribeNoop,
    getPendingOrderSnapshot,
    getServerPendingOrder
  );
  const loaded = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const [method, setMethod] = useState("razorpay");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(null);
  const [copiedIg, setCopiedIg] = useState(false);

  const currencySymbol = settings?.currencySymbol || "₹";

  const finalizeOrder = async (payload) => {
    const res = await fetch("/api/payments/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Unable to complete payment.");
    }
    window.sessionStorage.removeItem(PENDING_ORDER_KEY);
    setConfirmed({ ...order, ...data });
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    if (!order) return;

    setSubmitting(true);
    setError("");

    try {
      if (method !== "razorpay") {
        await finalizeOrder({
          orderId: order.id,
          orderNumber: order.orderNumber,
          paymentMethod: method,
        });
        return;
      }

      // 1. Create Razorpay order on our Node.js server
      const rzpRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          orderNumber: order.orderNumber,
          amount: order.total,
        }),
      });
      const rzpData = await rzpRes.json();
      if (!rzpRes.ok) {
        setError(rzpData.error || "Unable to start Razorpay checkout.");
        return;
      }

      // Local preview fallback when RAZORPAY_KEY_ID / SECRET are not yet in .env.local
      if (rzpData.mode === "local-fallback") {
        await finalizeOrder({
          orderId: order.id,
          orderNumber: order.orderNumber,
          paymentMethod: "razorpay",
          razorpayOrderId: rzpData.razorpayOrderId,
          paymentReference: "local-preview",
        });
        return;
      }

      // 2. Load Razorpay Checkout JS and open modal
      const loadedScript = await loadRazorpayScript();
      if (!loadedScript || !window.Razorpay) {
        setError("Could not load Razorpay Checkout. Please check your connection.");
        return;
      }

      const rzp = new window.Razorpay({
        key: rzpData.keyId,
        amount: rzpData.amountPaise,
        currency: rzpData.currency || "INR",
        name: "by.loopora",
        description: `Order ${order.orderNumber}`,
        order_id: rzpData.razorpayOrderId,
        theme: { color: "#A65138" },
        handler: async (response) => {
          try {
            await finalizeOrder({
              orderId: order.id,
              orderNumber: order.orderNumber,
              paymentMethod: "razorpay",
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
          } catch (err) {
            setError(err.message || "Payment verification failed.");
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        setError(resp?.error?.description || "Payment failed. Please try again.");
        setSubmitting(false);
      });

      rzp.open();
      return;
    } catch (err) {
      setError(err.message || "Network error. Please try again.");
    } finally {
      if (method !== "razorpay") {
        setSubmitting(false);
      }
    }
  };

  if (loaded && !order && !confirmed) {
    return (
      <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-line bg-surface p-8 text-center">
        <h2 className="font-serif text-[26px] font-medium text-espresso">
          No pending order found
        </h2>
        <p className="text-[14px] text-muted">
          Please review your bag and enter shipping details first to proceed to
          payment.
        </p>
        <div className="pt-2">
          <Button href="/checkout" variant="primary">
            Return to Checkout
          </Button>
        </div>
      </div>
    );
  }

  if (confirmed) {
    const summaryText = `Hi @${
      settings?.instagramHandle || "by.loopora"
    }! I just placed & confirmed order ${confirmed.orderNumber} (${formatPrice(
      confirmed.total,
      currencySymbol
    )}, method: ${confirmed.paymentMethod.toUpperCase()}).\nItems:\n${confirmed.items
      .map(
        (i) =>
          `• ${i.quantity}x ${i.title}${
            i.selectedColor ? ` (${i.selectedColor})` : ""
          }`
      )
      .join("\n")}`;

    const waUrl = buildWhatsAppUrl(settings?.whatsappNumber, summaryText);

    const handleCopyIg = async () => {
      try {
        await navigator.clipboard.writeText(summaryText);
        setCopiedIg(true);
        setTimeout(() => setCopiedIg(false), 2500);
      } catch {
        // Ignore clipboard errors
      }
    };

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
                Order Confirmed · {confirmed.orderNumber}
              </p>
              <h1 className="font-serif text-[32px] font-medium text-espresso">
                Thank you for your order
              </h1>
              <p className="text-[15px] text-muted">
                Payment method:{" "}
                <span className="font-medium uppercase text-espresso">
                  {confirmed.paymentMethod}
                </span>{" "}
                · Total{" "}
                <span className="font-semibold tabular-nums text-espresso">
                  {formatPrice(confirmed.total, currencySymbol)}
                </span>
                .
              </p>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="space-y-2.5 rounded-xl border border-line bg-cream p-5 text-left">
              {confirmed.items.map((item, idx) => (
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
                  {confirmed.shippingFee === 0
                    ? "Complimentary"
                    : formatPrice(confirmed.shippingFee, currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-espresso">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatPrice(confirmed.total, currencySymbol)}
                </span>
              </div>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-terracotta-dark px-7 py-3.5 text-[14px] font-medium text-cream transition-colors hover:bg-[#91432c]"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                Share Receipt on WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopyIg}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-espresso px-7 py-3.5 text-[14px] font-medium text-espresso transition-colors hover:bg-sand cursor-pointer"
              >
                {copiedIg ? (
                  <>
                    <Check className="h-4 w-4 text-sage-dark" strokeWidth={1.5} />
                    Copied for Instagram DM
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" strokeWidth={1.5} />
                    Copy Order for Instagram DM
                  </>
                )}
              </button>
            </div>
          </StaggerItem>
        </StaggerGroup>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
      {/* Payment Method Selection */}
      <form
        onSubmit={handleConfirmPayment}
        className="space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:col-span-7"
      >
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
              Order {order.orderNumber}
            </p>
            <h2 className="mt-1 font-serif text-[24px] font-medium text-espresso">
              Select Payment Method
            </h2>
          </div>
          <Link
            href="/checkout"
            className="inline-flex items-center gap-1 text-[13px] text-muted hover:text-espresso"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Back
          </Link>
        </div>

        <div className="space-y-3">
          {PAYMENT_METHODS.map((pm) => {
            const Icon = pm.icon;
            const active = method === pm.id;
            return (
              <button
                key={pm.id}
                type="button"
                onClick={() => setMethod(pm.id)}
                className={[
                  "flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors cursor-pointer",
                  active
                    ? "border-terracotta-dark bg-cream"
                    : "border-line bg-surface hover:bg-sand/40",
                ].join(" ")}
              >
                <div
                  className={[
                    "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                    active
                      ? "bg-terracotta-dark text-cream"
                      : "bg-sand text-espresso",
                  ].join(" ")}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-espresso">{pm.title}</p>
                  <p className="text-[13px] text-muted">{pm.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {error && (
            <motion.p
              key="payment-error"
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
          disabled={submitting}
          variant="primary"
          className="w-full"
        >
          <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
          {submitting
            ? "Processing..."
            : method === "razorpay"
            ? `Pay with Razorpay · ${formatPrice(order.total, currencySymbol)}`
            : `Complete Order · ${formatPrice(order.total, currencySymbol)}`}
        </Button>
      </form>

      {/* Order Summary */}
      <aside className="lg:col-span-5">
        <div className="space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <div className="border-b border-line pb-4">
            <h2 className="font-serif text-[22px] font-medium text-espresso">
              Order Summary
            </h2>
            <p className="mt-1 text-[12px] text-muted">
              Reference: {order.orderNumber}
            </p>
          </div>

          <ul className="divide-y divide-line">
            {order.items?.map((item, idx) => (
              <li
                key={item.productId + idx}
                className="flex justify-between gap-3 py-3 text-[14px]"
              >
                <div>
                  <p className="font-medium text-espresso">{item.title}</p>
                  <p className="text-[12px] text-muted">
                    Qty {item.quantity}
                    {item.selectedColor ? ` · ${item.selectedColor}` : ""}
                  </p>
                </div>
                <span className="font-medium tabular-nums text-espresso">
                  {formatPrice(item.unitPrice * item.quantity, currencySymbol)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-line pt-4 text-[14px]">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="tabular-nums">
                {formatPrice(order.subtotal, currencySymbol)}
              </span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span className="tabular-nums">
                {order.shippingFee === 0
                  ? "Complimentary"
                  : formatPrice(order.shippingFee, currencySymbol)}
              </span>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-[16px] font-semibold text-espresso">
              <span>Amount Due</span>
              <span className="tabular-nums">
                {formatPrice(order.total, currencySymbol)}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
