import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi } from "@/lib/auth-server";
import { getLocalOrders } from "@/lib/local-orders";
import { serializeFirestoreDoc } from "@/lib/utils";

export const runtime = "nodejs";

function normalizeOrder(raw) {
  const paymentStatus = raw.payment_status || raw.status || "PENDING";
  const fulfillmentStatus = raw.fulfillment_status || "UNFULFILLED";
  const paymentMethod = raw.payment_method || "RAZORPAY";
  const totalAmount = Number(raw.total_amount ?? raw.total ?? 0);
  const orderId = raw.order_id || raw.orderNumber || raw.id;
  const customerName = raw.customer_name || raw.customer?.name || "";
  const phone = raw.phone || raw.customer?.phone || "";
  const email = raw.email || raw.customer?.email || "";
  const shippingAddress =
    raw.shipping_address ||
    [
      raw.customer?.address,
      raw.customer?.city,
      raw.customer?.state,
      raw.customer?.postalCode,
    ]
      .filter(Boolean)
      .join(", ");

  return {
    ...raw,
    order_id: orderId,
    customer_name: customerName,
    phone,
    email,
    shipping_address: shippingAddress,
    total_amount: totalAmount,
    payment_method: paymentMethod,
    payment_status: paymentStatus,
    fulfillment_status: fulfillmentStatus,
    admin_notes: raw.admin_notes || "",
    created_at: raw.created_at || raw.createdAt || "",
    updated_at: raw.updated_at || raw.updatedAt || "",
  };
}

export async function GET(request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const paymentMethod = searchParams.get("payment_method") || "ALL";
    const paymentStatus = searchParams.get("payment_status") || "ALL";
    const fulfillmentStatus = searchParams.get("fulfillment_status") || "ALL";
    const q = (searchParams.get("q") || "").trim().toLowerCase();

    const db = getAdminDb();
    let allOrders = [];

    if (db) {
      const snap = await db
        .collection("orders")
        .orderBy("createdAt", "desc")
        .limit(200)
        .get();
      allOrders = snap.docs.map((doc) =>
        normalizeOrder(serializeFirestoreDoc(doc))
      );
    } else {
      allOrders = getLocalOrders().map(normalizeOrder);
    }

    const summary = {
      totalOrders: allOrders.length,
      pendingWhatsApp: allOrders.filter(
        (o) => o.payment_status === "WHATSAPP_PENDING"
      ).length,
      paidOrders: allOrders.filter(
        (o) => o.payment_status === "PAID" || o.payment_status === "COD_CONFIRMED"
      ).length,
      totalRevenue: allOrders
        .filter(
          (o) =>
            o.payment_status === "PAID" || o.payment_status === "COD_CONFIRMED"
        )
        .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0),
    };

    const filtered = allOrders.filter((order) => {
      if (paymentMethod !== "ALL" && order.payment_method !== paymentMethod) {
        return false;
      }
      if (paymentStatus !== "ALL" && order.payment_status !== paymentStatus) {
        return false;
      }
      if (
        fulfillmentStatus !== "ALL" &&
        order.fulfillment_status !== fulfillmentStatus
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          order.order_id,
          order.customer_name,
          order.phone,
          order.email,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return NextResponse.json({ orders: filtered, summary });
  } catch {
    return NextResponse.json(
      { error: "Failed to load admin orders." },
      { status: 500 }
    );
  }
}
