import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase-admin";
import { isRazorpayConfigured, verifyRazorpaySignature } from "@/lib/payments";
import { deductOrderInventory } from "@/lib/order-helpers";
import { updateLocalOrder } from "@/lib/local-orders";
import { formatZodError } from "@/lib/validators";

export const runtime = "nodejs";

const verifySchema = z.object({
  internal_id: z.string().trim().min(1),
  order_id: z.string().trim().min(1),
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().optional().default(""),
});

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const {
      internal_id,
      order_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = parsed.data;

    const valid = isRazorpayConfigured()
      ? verifyRazorpaySignature({
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
        })
      : true;

    const db = getAdminDb();
    const nowIso = new Date().toISOString();

    if (!valid) {
      if (db) {
        const docRef = db.collection("orders").doc(internal_id);
        const snap = await docRef.get();
        if (snap.exists && snap.data()?.order_id === order_id) {
          await docRef.update({
            payment_status: "FAILED",
            status: "FAILED",
            updated_at: nowIso,
            updatedAt: FieldValue.serverTimestamp(),
          });
        }
      } else {
        updateLocalOrder(internal_id, {
          payment_status: "FAILED",
          status: "FAILED",
        });
      }
      return NextResponse.json(
        { error: "Invalid Razorpay payment signature." },
        { status: 400 }
      );
    }

    if (db) {
      const docRef = db.collection("orders").doc(internal_id);
      const snap = await docRef.get();
      if (!snap.exists || snap.data()?.order_id !== order_id) {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }

      const existing = snap.data();
      if (existing.payment_status !== "PAID" && existing.status !== "PAID") {
        await docRef.update({
          payment_status: "PAID",
          status: "PAID",
          razorpay_payment_id,
          inventory_deducted: true,
          updated_at: nowIso,
          updatedAt: FieldValue.serverTimestamp(),
        });
        if (!existing.inventory_deducted) {
          await deductOrderInventory(db, existing.items || []);
        }
      }
    } else {
      updateLocalOrder(internal_id, {
        payment_status: "PAID",
        status: "PAID",
        razorpay_payment_id,
        inventory_deducted: true,
      });
    }

    return NextResponse.json({
      ok: true,
      order_id,
      payment_status: "PAID",
      status: "PAID",
      razorpay_order_id,
      razorpay_payment_id,
    });
  } catch {
    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 }
    );
  }
}
