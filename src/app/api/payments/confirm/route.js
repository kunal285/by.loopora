import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase-admin";
import { isRazorpayConfigured, verifyRazorpaySignature } from "@/lib/payments";
import { formatZodError } from "@/lib/validators";

export const runtime = "nodejs";

const confirmPaymentSchema = z.object({
  orderId: z.string().trim().min(1),
  orderNumber: z.string().trim().min(1),
  paymentMethod: z.enum(["razorpay", "upi", "card", "cod", "whatsapp"]),
  paymentReference: z.string().trim().max(160).optional().default(""),
  razorpayOrderId: z.string().trim().optional().default(""),
  razorpayPaymentId: z.string().trim().optional().default(""),
  razorpaySignature: z.string().trim().optional().default(""),
});

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = confirmPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const {
      orderId,
      orderNumber,
      paymentMethod,
      paymentReference,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = parsed.data;

    if (paymentMethod === "razorpay" && isRazorpayConfigured()) {
      const valid = verifyRazorpaySignature({
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      });
      if (!valid) {
        return NextResponse.json(
          { error: "Razorpay payment signature verification failed." },
          { status: 400 }
        );
      }
    }

    const paymentStatus =
      paymentMethod === "razorpay" ||
      paymentMethod === "upi" ||
      paymentMethod === "card"
        ? "paid"
        : "pending-verification";

    const finalReference = razorpayPaymentId || paymentReference;

    const db = getAdminDb();
    if (!db) {
      return NextResponse.json({
        ok: true,
        orderNumber,
        paymentMethod,
        paymentStatus,
        paymentReference: finalReference,
        status: "confirmed",
      });
    }

    const docRef = db.collection("orders").doc(orderId);
    const snap = await docRef.get();
    if (!snap.exists || snap.data()?.orderNumber !== orderNumber) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    await docRef.update({
      paymentMethod,
      paymentReference: finalReference,
      razorpayOrderId: razorpayOrderId || null,
      razorpayPaymentId: razorpayPaymentId || null,
      paymentStatus,
      status: "confirmed",
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      ok: true,
      orderNumber,
      paymentMethod,
      paymentStatus,
      paymentReference: finalReference,
      status: "confirmed",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to confirm payment." },
      { status: 500 }
    );
  }
}
