import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { createOrderSchema, formatZodError } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createRazorpayOrder } from "@/lib/payments";
import { addLocalOrder } from "@/lib/local-orders";
import {
  calculateServerOrderPricing,
  formatShippingAddress,
  generateShortOrderId,
  upsertCustomerRecord,
} from "@/lib/order-helpers";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const { allowed } = checkRateLimit(`rzp-create:${ip}`, {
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

    const { verifiedItems, subtotal, shippingFee, totalAmount } = pricing;
    const orderId = generateShortOrderId();
    const customer = parsed.data.customer;
    const shippingAddress = formatShippingAddress(customer);

    const rzpOrder = await createRazorpayOrder({
      orderNumber: orderId,
      amountInInr: totalAmount,
      notes: {
        order_id: orderId,
        customer_name: customer.name,
        phone: customer.phone,
      },
    });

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
      payment_method: "RAZORPAY",
      payment_status: "PENDING",
      fulfillment_status: "UNFULFILLED",
      status: "PENDING",
      orderChannel: "website",
      razorpay_order_id: rzpOrder.razorpayOrderId,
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
        source: "razorpay",
      });
    } else {
      addLocalOrder({ id: internalId, ...orderRecord });
    }

    return NextResponse.json(
      {
        order_id: orderId,
        internal_id: internalId,
        razorpay_order_id: rzpOrder.razorpayOrderId,
        amount: rzpOrder.amountPaise,
        currency: rzpOrder.currency,
        key_id: rzpOrder.keyId,
        mode: rzpOrder.mode,
        items: verifiedItems,
        subtotal,
        shippingFee,
        total_amount: totalAmount,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to initialize Razorpay order." },
      { status: 500 }
    );
  }
}
