import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase-admin";
import { createRazorpayOrder } from "@/lib/payments";
import { formatZodError } from "@/lib/validators";

export const runtime = "nodejs";

const createRzpOrderSchema = z.object({
  orderId: z.string().trim().min(1),
  orderNumber: z.string().trim().min(1),
  amount: z.coerce.number().positive(),
});

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = createRzpOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { orderId, orderNumber, amount } = parsed.data;
    let authoritativeAmount = amount;

    const db = getAdminDb();
    if (db) {
      const snap = await db.collection("orders").doc(orderId).get();
      if (!snap.exists || snap.data()?.orderNumber !== orderNumber) {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }
      authoritativeAmount = Number(snap.data()?.total) || amount;
    }

    const rzpOrder = await createRazorpayOrder({
      orderNumber,
      amountInInr: authoritativeAmount,
      notes: { orderId, orderNumber },
    });

    return NextResponse.json(rzpOrder, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to initialize Razorpay payment." },
      { status: 500 }
    );
  }
}
