import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { createOrderSchema, formatZodError } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { addLocalOrder } from "@/lib/local-orders";
import {
  calculateServerOrderPricing,
  formatShippingAddress,
  generateShortOrderId,
  upsertCustomerRecord,
} from "@/lib/order-helpers";
import { formatPrice } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const { allowed } = checkRateLimit(`wa-create:${ip}`, {
      maxRequests: 12,
      windowMs: 60_000,
    });
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment and try again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (body?.website) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    let pricing;
    try {
      pricing = await calculateServerOrderPricing(db, parsed.data.items);
    } catch (err) {
      return NextResponse.json(
        { error: err.message || "Unable to verify cart items." },
        { status: 400 }
      );
    }

    const { verifiedItems, subtotal, shippingFee, totalAmount, settings } =
      pricing;
    const orderId = generateShortOrderId();
    const customer = parsed.data.customer;
    const shippingAddress = formatShippingAddress(customer);
    const currencySymbol = settings?.currencySymbol || "₹";
    const nowIso = new Date().toISOString();

    const orderRecord = {
      order_id: orderId,
      orderNumber: orderId,
      customer_name: customer.name,
      phone: customer.phone,
      email: customer.email,
      shipping_address: shippingAddress,
      customer,
      items: verifiedItems,
      subtotal,
      shippingFee,
      total_amount: totalAmount,
      total: totalAmount,
      payment_method: "WHATSAPP",
      payment_status: "WHATSAPP_PENDING",
      fulfillment_status: "UNFULFILLED",
      status: "WHATSAPP_PENDING",
      orderChannel: "whatsapp",
      razorpay_order_id: null,
      razorpay_payment_id: null,
      admin_notes: "",
      inventory_deducted: false,
      created_at: nowIso,
      updated_at: nowIso,
    };

    let internalId = orderId;
    if (db) {
      const docRef = await db.collection("orders").add({
        ...orderRecord,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      internalId = docRef.id;
      await upsertCustomerRecord(db, {
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        shippingAddress,
        orderAmount: totalAmount,
        incrementOrder: true,
        incrementSpent: false,
        source: "whatsapp",
      });
    } else {
      addLocalOrder({ id: internalId, ...orderRecord });
    }

    const formattedSummary = [
      `Hi @${settings?.instagramHandle || "by.loopora"}! New draft order #${orderId}:`,
      "",
      ...verifiedItems.map(
        (item, idx) =>
          `${idx + 1}. ${item.title}${
            item.selectedColor ? ` (${item.selectedColor})` : ""
          } × ${item.quantity} — ${formatPrice(
            item.unitPrice * item.quantity,
            currencySymbol
          )}`
      ),
      "",
      `Subtotal: ${formatPrice(subtotal, currencySymbol)}`,
      `Shipping: ${
        shippingFee === 0
          ? "Complimentary"
          : formatPrice(shippingFee, currencySymbol)
      }`,
      `Total Amount: ${formatPrice(totalAmount, currencySymbol)}`,
      "",
      `Customer: ${customer.name} (${customer.phone})`,
      `Delivery Address: ${shippingAddress}`,
      customer.notes ? `Notes: ${customer.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return NextResponse.json(
      {
        order_id: orderId,
        internal_id: internalId,
        payment_status: "WHATSAPP_PENDING",
        status: "WHATSAPP_PENDING",
        items: verifiedItems,
        subtotal,
        shippingFee,
        total_amount: totalAmount,
        formatted_summary: formattedSummary,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create WhatsApp draft order." },
      { status: 500 }
    );
  }
}
