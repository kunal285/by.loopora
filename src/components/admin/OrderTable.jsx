"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Eye, MessageCircle, Search, X } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Input";
import { ARTISAN_EASE } from "@/lib/motion-config";
import { buildWhatsAppUrl, formatPrice } from "@/lib/utils";
import {
  CUSTOM_ORDER_STATUSES,
  FULFILLMENT_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "@/lib/validators";

function getPaymentBadgeTone(status) {
  switch (status) {
    case "PAID":
    case "COD_CONFIRMED":
      return "sage";
    case "FAILED":
    case "CANCELLED":
      return "terracotta";
    default:
      return "sand";
  }
}

function formatDateShort(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function OrderTable({
  initialOrders = [],
  initialCustomOrders = [],
  currencySymbol = "₹",
}) {
  const [tab, setTab] = useState("orders"); // orders | custom
  const [orders, setOrders] = useState(initialOrders);
  const [customOrders, setCustomOrders] = useState(initialCustomOrders);

  // Filters
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [fulfillmentFilter, setFulfillmentFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Action & Drawer state
  const [updatingId, setUpdatingId] = useState("");
  const [toast, setToast] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  // Summary Metrics
  const summary = useMemo(() => {
    const totalOrders = orders.length;
    const pendingWhatsApp = orders.filter(
      (o) => o.payment_status === "WHATSAPP_PENDING"
    ).length;
    const paidOrders = orders.filter(
      (o) => o.payment_status === "PAID" || o.payment_status === "COD_CONFIRMED"
    ).length;
    const totalRevenue = orders
      .filter(
        (o) =>
          o.payment_status === "PAID" || o.payment_status === "COD_CONFIRMED"
      )
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    return { totalOrders, pendingWhatsApp, paidOrders, totalRevenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (methodFilter !== "ALL" && o.payment_method !== methodFilter) {
        return false;
      }
      if (paymentFilter !== "ALL" && o.payment_status !== paymentFilter) {
        return false;
      }
      if (
        fulfillmentFilter !== "ALL" &&
        o.fulfillment_status !== fulfillmentFilter
      ) {
        return false;
      }
      if (q) {
        const hay = [o.order_id, o.customer_name, o.phone, o.email]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, methodFilter, paymentFilter, fulfillmentFilter, searchQuery]);

  const patchAdminOrder = async (order, patch, toastLabel) => {
    const targetId = order.id || order.order_id;
    setUpdatingId(targetId);
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(targetId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to update order");
        return;
      }

      const updated = { ...order, ...data.order };
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id || o.order_id === order.order_id ? updated : o
        )
      );
      if (
        selectedOrder &&
        (selectedOrder.id === order.id ||
          selectedOrder.order_id === order.order_id)
      ) {
        setSelectedOrder(updated);
      }
      showToast(toastLabel || `Updated ${order.order_id}`);
    } finally {
      setUpdatingId("");
    }
  };

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingNotes(true);
    await patchAdminOrder(
      selectedOrder,
      { admin_notes: notesDraft },
      `Saved notes for ${selectedOrder.order_id}`
    );
    setSavingNotes(false);
  };

  const handleCustomStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/custom-orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        const data = await res.json();
        setCustomOrders((prev) =>
          prev.map((c) => (c.id === id ? data.customOrder : c))
        );
        showToast(`Custom request updated to ${status}`);
      }
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Tabs + Toast */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={[
              "rounded-full px-5 py-2 text-[13px] font-medium transition-colors cursor-pointer",
              tab === "orders"
                ? "bg-espresso text-cream"
                : "border border-line bg-surface text-espresso hover:bg-sand",
            ].join(" ")}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("custom")}
            className={[
              "rounded-full px-5 py-2 text-[13px] font-medium transition-colors cursor-pointer",
              tab === "custom"
                ? "bg-espresso text-cream"
                : "border border-line bg-surface text-espresso hover:bg-sand",
            ].join(" ")}
          >
            Custom Requests ({customOrders.length})
          </button>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.span
              key="order-toast"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: ARTISAN_EASE }}
              className="rounded-full bg-sage-soft px-3.5 py-1 text-[12px] font-medium text-sage-dark"
            >
              {toast}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        {tab === "orders" ? (
          <motion.div
            key="tab-orders"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: ARTISAN_EASE }}
            className="space-y-6"
          >
            {/* 4 Summary Cards */}
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div className="rounded-2xl border border-line bg-surface p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
                  Total Orders
                </p>
                <p className="mt-1.5 font-serif text-[28px] font-medium tabular-nums text-espresso">
                  {summary.totalOrders}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
                  Pending WhatsApp
                </p>
                <p className="mt-1.5 font-serif text-[28px] font-medium tabular-nums text-terracotta-dark">
                  {summary.pendingWhatsApp}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
                  Paid / COD Confirmed
                </p>
                <p className="mt-1.5 font-serif text-[28px] font-medium tabular-nums text-sage-dark">
                  {summary.paidOrders}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
                  Total Revenue
                </p>
                <p className="mt-1.5 font-serif text-[28px] font-medium tabular-nums text-espresso">
                  {formatPrice(summary.totalRevenue, currencySymbol)}
                </p>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  strokeWidth={1.5}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Order ID, customer name, or phone..."
                  className="w-full rounded-full border border-line bg-cream py-2 pl-9 pr-8 text-[13px] text-espresso placeholder:text-muted/60 focus:border-espresso focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-espresso cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                )}
              </div>

              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                aria-label="Filter by payment method"
                className="rounded-full border border-line bg-cream px-3.5 py-2 text-[12px] text-espresso focus:border-espresso focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Methods</option>
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                aria-label="Filter by payment status"
                className="rounded-full border border-line bg-cream px-3.5 py-2 text-[12px] text-espresso focus:border-espresso focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Payment Statuses</option>
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                value={fulfillmentFilter}
                onChange={(e) => setFulfillmentFilter(e.target.value)}
                aria-label="Filter by fulfillment status"
                className="rounded-full border border-line bg-cream px-3.5 py-2 text-[12px] text-espresso focus:border-espresso focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Fulfillment</option>
                {FULFILLMENT_STATUSES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            {/* Filterable Orders Table */}
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-10 text-center text-[15px] text-muted">
                No orders match your current filters.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-line bg-cream/60 text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                      <th className="px-4 py-3.5">Order ID</th>
                      <th className="px-4 py-3.5">Date</th>
                      <th className="px-4 py-3.5">Customer & Phone</th>
                      <th className="px-4 py-3.5">Total</th>
                      <th className="px-4 py-3.5">Method</th>
                      <th className="px-4 py-3.5">Payment</th>
                      <th className="px-4 py-3.5">Fulfillment</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredOrders.map((order) => {
                      const isPendingWa =
                        order.payment_status === "WHATSAPP_PENDING";
                      const isBusy =
                        updatingId === order.id || updatingId === order.order_id;
                      const waChatUrl = buildWhatsAppUrl(
                        order.phone,
                        `Hi ${order.customer_name}! Updating you on your by.loopora order #${order.order_id}.`
                      );

                      return (
                        <tr
                          key={order.id || order.order_id}
                          className="hover:bg-cream/40 transition-colors"
                        >
                          <td className="px-4 py-3.5 font-semibold text-espresso whitespace-nowrap">
                            #{order.order_id}
                          </td>
                          <td className="px-4 py-3.5 text-muted whitespace-nowrap">
                            {formatDateShort(order.created_at)}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-espresso">
                              {order.customer_name}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2">
                              <span className="text-[12px] text-muted">
                                {order.phone}
                              </span>
                              {order.phone && (
                                <a
                                  href={waChatUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Chat on WhatsApp"
                                  className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2 py-0.5 text-[11px] font-medium text-sage-dark hover:opacity-85"
                                >
                                  <MessageCircle
                                    className="h-3 w-3"
                                    strokeWidth={1.5}
                                  />
                                  Chat
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-semibold tabular-nums text-espresso whitespace-nowrap">
                            {formatPrice(order.total_amount, currencySymbol)}
                          </td>
                          <td className="px-4 py-3.5 text-[12px] font-medium text-espresso whitespace-nowrap">
                            {order.payment_method}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <Badge
                              tone={getPaymentBadgeTone(order.payment_status)}
                            >
                              {order.payment_status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <select
                              value={order.fulfillment_status || "UNFULFILLED"}
                              disabled={isBusy}
                              onChange={(e) =>
                                patchAdminOrder(
                                  order,
                                  { fulfillment_status: e.target.value },
                                  `${order.order_id} → ${e.target.value}`
                                )
                              }
                              aria-label={`Fulfillment status for ${order.order_id}`}
                              className="rounded-full border border-line bg-cream px-3 py-1 text-[11px] font-medium text-espresso focus:border-espresso focus:outline-none cursor-pointer"
                            >
                              {FULFILLMENT_STATUSES.map((f) => (
                                <option key={f} value={f}>
                                  {f}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              {isPendingWa && (
                                <>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      patchAdminOrder(
                                        order,
                                        {
                                          payment_method: "WHATSAPP_UPI",
                                          payment_status: "PAID",
                                        },
                                        `${order.order_id} marked PAID (UPI)`
                                      )
                                    }
                                    className="rounded-full bg-sage-soft px-2.5 py-1 text-[11px] font-medium text-sage-dark hover:opacity-85 cursor-pointer disabled:opacity-50"
                                  >
                                    Mark Paid (UPI)
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      patchAdminOrder(
                                        order,
                                        {
                                          payment_method: "WHATSAPP_COD",
                                          payment_status: "COD_CONFIRMED",
                                        },
                                        `${order.order_id} confirmed COD`
                                      )
                                    }
                                    className="rounded-full border border-line bg-cream px-2.5 py-1 text-[11px] font-medium text-espresso hover:bg-sand cursor-pointer disabled:opacity-50"
                                  >
                                    Confirm COD
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      patchAdminOrder(
                                        order,
                                        {
                                          payment_status: "CANCELLED",
                                          fulfillment_status: "CANCELLED",
                                        },
                                        `${order.order_id} cancelled`
                                      )
                                    }
                                    className="rounded-full px-2.5 py-1 text-[11px] font-medium text-terracotta-dark hover:bg-terracotta/10 cursor-pointer disabled:opacity-50"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setNotesDraft(order.admin_notes || "");
                                }}
                                aria-label={`View details for ${order.order_id}`}
                                className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-espresso hover:bg-sand cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                                Details
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="tab-custom"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: ARTISAN_EASE }}
          >
            {customOrders.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-10 text-center text-[15px] text-muted">
                No custom requests submitted yet.
              </div>
            ) : (
              <div className="space-y-4">
                {customOrders.map((req) => (
                  <div
                    key={req.id}
                    className="space-y-3 rounded-2xl border border-line bg-surface p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                      <div>
                        <span className="font-semibold text-espresso">
                          {req.requestNumber}
                        </span>
                        <span className="ml-3 text-[14px] text-muted">
                          {req.name} ({req.contact})
                        </span>
                      </div>
                      <select
                        value={req.status}
                        disabled={updatingId === req.id}
                        onChange={(e) =>
                          handleCustomStatus(req.id, e.target.value)
                        }
                        className="rounded-full border border-line bg-cream px-3 py-1.5 text-[12px] font-medium capitalize text-espresso focus:border-espresso focus:outline-none cursor-pointer"
                      >
                        {CUSTOM_ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5 text-[14px]">
                      {req.productTitle && (
                        <p className="text-muted">
                          Reference Piece:{" "}
                          <span className="font-medium text-espresso">
                            {req.productTitle}
                          </span>
                        </p>
                      )}
                      <p className="text-muted">
                        Colors:{" "}
                        <span className="font-medium text-espresso">
                          {req.preferredColors}
                        </span>
                      </p>
                      <p className="leading-relaxed text-espresso">
                        {req.sizeOrNotes}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Order Detail Drawer */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order #${selectedOrder.order_id}` : "Order"}
        subtitle={
          selectedOrder
            ? `${selectedOrder.payment_method} · ${selectedOrder.payment_status}`
            : ""
        }
        variant="drawer"
      >
        {selectedOrder && (
          <div className="space-y-6 text-[14px]">
            <div className="space-y-1.5 rounded-xl border border-line bg-surface p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                Customer & Delivery
              </p>
              <p className="font-medium text-espresso">
                {selectedOrder.customer_name}
              </p>
              <p className="text-muted">{selectedOrder.phone}</p>
              <p className="text-muted">{selectedOrder.email}</p>
              <p className="pt-1 text-espresso">
                {selectedOrder.shipping_address}
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-line bg-surface p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                Items
              </p>
              <ul className="divide-y divide-line">
                {selectedOrder.items?.map((item, idx) => (
                  <li
                    key={item.productId + idx}
                    className="flex justify-between gap-2 py-2"
                  >
                    <span>
                      {item.quantity} × {item.title}
                      {item.selectedColor ? ` (${item.selectedColor})` : ""}
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatPrice(
                        item.unitPrice * item.quantity,
                        currencySymbol
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between border-t border-line pt-2 font-semibold text-espresso">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatPrice(selectedOrder.total_amount, currencySymbol)}
                </span>
              </div>
            </div>

            {(selectedOrder.razorpay_order_id ||
              selectedOrder.razorpay_payment_id) && (
              <div className="space-y-1 rounded-xl border border-line bg-surface p-4 text-[12px]">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                  Razorpay IDs
                </p>
                {selectedOrder.razorpay_order_id && (
                  <p className="text-espresso">
                    Order: <code>{selectedOrder.razorpay_order_id}</code>
                  </p>
                )}
                {selectedOrder.razorpay_payment_id && (
                  <p className="text-espresso">
                    Payment: <code>{selectedOrder.razorpay_payment_id}</code>
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleSaveNotes} className="space-y-3">
              <Textarea
                id="admin-notes-input"
                label="Admin Notes (Tracking # / Chat Notes)"
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="e.g., Shipped via Delhivery AWB 123456789"
              />
              <Button
                type="submit"
                disabled={savingNotes}
                variant="primary"
                size="sm"
                className="w-full"
              >
                {savingNotes ? "Saving..." : "Save Admin Notes"}
              </Button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
