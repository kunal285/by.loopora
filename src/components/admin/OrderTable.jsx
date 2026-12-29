"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Badge from "@/components/ui/Badge";
import { ARTISAN_EASE } from "@/lib/motion-config";
import { formatPrice } from "@/lib/utils";
import { ORDER_STATUSES, CUSTOM_ORDER_STATUSES } from "@/lib/validators";

export default function OrderTable({
  initialOrders = [],
  initialCustomOrders = [],
  currencySymbol = "₹",
}) {
  const [tab, setTab] = useState("orders"); // orders | custom
  const [orders, setOrders] = useState(initialOrders);
  const [customOrders, setCustomOrders] = useState(initialCustomOrders);
  const [updatingId, setUpdatingId] = useState("");
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const handleOrderStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === id ? data.order : o))
        );
        showToast(`Order updated to ${status}`);
      }
    } finally {
      setUpdatingId("");
    }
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
            Standard Orders ({orders.length})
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
          >
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-10 text-center text-[15px] text-muted">
                No storefront orders placed yet.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="space-y-3 rounded-2xl border border-line bg-surface p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-espresso">
                          {order.orderNumber}
                        </span>
                        <Badge tone="sand">
                          {order.orderChannel || "website"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold tabular-nums text-espresso">
                          {formatPrice(order.total, currencySymbol)}
                        </span>
                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            handleOrderStatus(order.id, e.target.value)
                          }
                          className="rounded-full border border-line bg-cream px-3 py-1.5 text-[12px] font-medium capitalize text-espresso focus:border-espresso focus:outline-none cursor-pointer"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 text-[14px] md:grid-cols-2">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.08em] text-muted">
                          Customer
                        </p>
                        <p className="mt-1 font-medium text-espresso">
                          {order.customer?.name} · {order.customer?.phone}
                        </p>
                        <p className="text-muted">{order.customer?.email}</p>
                        <p className="text-muted">
                          {order.customer?.address}, {order.customer?.city},{" "}
                          {order.customer?.state} {order.customer?.postalCode}
                        </p>
                        {order.customer?.notes && (
                          <p className="mt-1 italic text-espresso/80">
                            Note: {order.customer.notes}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.08em] text-muted">
                          Pieces
                        </p>
                        <ul className="mt-1 space-y-1">
                          {order.items?.map((item, idx) => (
                            <li
                              key={item.productId + idx}
                              className="flex justify-between text-espresso"
                            >
                              <span>
                                {item.quantity} × {item.title}
                                {item.selectedColor
                                  ? ` (${item.selectedColor})`
                                  : ""}
                              </span>
                              <span className="tabular-nums">
                                {formatPrice(
                                  item.unitPrice * item.quantity,
                                  currencySymbol
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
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
                      {(req.budgetRange || req.targetDate) && (
                        <p className="text-[13px] text-muted">
                          {req.budgetRange
                            ? `Budget: ${req.budgetRange} · `
                            : ""}
                          {req.targetDate ? `Target: ${req.targetDate}` : ""}
                        </p>
                      )}
                      {req.referenceImageUrls?.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {req.referenceImageUrls.map((url, idx) => (
                            <a
                              key={url + idx}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[12px] text-terracotta-dark underline underline-offset-4"
                            >
                              Reference Photo {idx + 1}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
