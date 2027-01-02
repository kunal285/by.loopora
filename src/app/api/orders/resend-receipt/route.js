import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi } from "@/lib/auth-server";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { buildOrderReceiptEmail } from "@/lib/emailTemplates/orderReceipt";
import { serializeFirestoreDoc } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => null);
    const orderId = body?.orderId;

    if (!orderId || typeof orderId !== "string") {
      return NextResponse.json(
        { error: "orderId is required." },
        { status: 400 }
      );
    }

    if (!isEmailConfigured()) {
      return NextResponse.json(
        {
          error:
            "Email service not configured. Add RESEND_API_KEY and EMAIL_FROM to environment variables.",
        },
        { status: 500 }
      );
    }

    const db = getAdminDb();
    if (!db) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 500 }
      );
    }

    let docSnap = await db.collection("orders").doc(orderId).get();
    if (!docSnap.exists) {
      const byOrderId = await db
        .collection("orders")
        .where("order_id", "==", orderId)
        .limit(1)
        .get();
      if (!byOrderId.empty) {
        docSnap = byOrderId.docs[0];
      }
    }

    if (!docSnap.exists) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const orderData = serializeFirestoreDoc(docSnap);
    const recipient = orderData.email || orderData.customer?.email || "";
    if (!recipient) {
      return NextResponse.json(
        { error: "This order has no customer email address." },
        { status: 400 }
      );
    }

    const emailContent = buildOrderReceiptEmail(orderData);
    await sendEmail({
      to: recipient,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
      replyTo: process.env.ADMIN_NOTIFY_EMAIL || undefined,
    });

    const sentAtIso = new Date().toISOString();
    await docSnap.ref.update({
      receiptEmailSent: true,
      receiptEmailSentAt: sentAtIso,
      receiptEmailError: null,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      ok: true,
      receiptEmailSent: true,
      receiptEmailSentAt: sentAtIso,
    });
  } catch (err) {
    const message = err?.message || "Failed to send receipt email.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
