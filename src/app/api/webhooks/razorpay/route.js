import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { verifyRazorpayWebhookSignature } from "@/lib/payments";
import {
  deductOrderInventory,
  upsertCustomerRecord,
} from "@/lib/order-helpers";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import {
  buildAdminOrderAlertEmail,
  buildOrderReceiptEmail,
} from "@/lib/emailTemplates/orderReceipt";
import { getLocalOrders, updateLocalOrder } from "@/lib/local-orders";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";

    if (!verifyRazorpayWebhookSignature({ rawBody, signature })) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const event = JSON.parse(rawBody);
    const eventType = event?.event;

    if (eventType !== "payment.captured" && eventType !== "order.paid") {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const paymentEntity = event?.payload?.payment?.entity;
    const orderEntity = event?.payload?.order?.entity;
    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
    const razorpayPaymentId = paymentEntity?.id || null;

    if (!razorpayOrderId) {
      return NextResponse.json({ ok: true });
    }

    const db = getAdminDb();
    if (!db) {
      const localMatch = getLocalOrders().find(
        (o) => o.razorpay_order_id === razorpayOrderId
      );
      if (localMatch && localMatch.payment_status === "PENDING") {
        updateLocalOrder(localMatch.id, {
          payment_status: "PAID",
          status: "PAID",
          razorpay_payment_id: razorpayPaymentId,
          inventory_deducted: true,
        });
      }
      return NextResponse.json({ ok: true, mode: "local" });
    }

    const snap = await db
      .collection("orders")
      .where("razorpay_order_id", "==", razorpayOrderId)
      .limit(1)
      .get();

    if (snap.empty) {
      return NextResponse.json({ ok: true, found: false });
    }

    const docSnap = snap.docs[0];
    const orderData = docSnap.data();

    const nowIso = new Date().toISOString();
    if (orderData.payment_status === "PENDING" || orderData.status === "PENDING") {
      await docSnap.ref.update({
        payment_status: "PAID",
        status: "PAID",
        payment_verified: true,
        paid_at: nowIso,
        razorpay_payment_id: razorpayPaymentId,
        inventory_deducted: true,
        updated_at: nowIso,
        updatedAt: FieldValue.serverTimestamp(),
      });
      if (!orderData.inventory_deducted) {
        await deductOrderInventory(db, orderData.items || []);
      }
      await upsertCustomerRecord(db, {
        name: orderData.customer_name || orderData.customer?.name || "",
        phone: orderData.phone || orderData.customer?.phone || "",
        email: orderData.email || orderData.customer?.email || "",
        shippingAddress: orderData.shipping_address || "",
        orderAmount: Number(orderData.total_amount ?? orderData.total ?? 0),
        incrementOrder: false,
        incrementSpent: true,
        source: "razorpay",
      });
    }

    if (!orderData.receiptEmailSent && isEmailConfigured()) {
      try {
        const verifiedOrder = {
          ...orderData,
          id: docSnap.id,
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: razorpayPaymentId,
          payment_status: "PAID",
          status: "PAID",
          payment_verified: true,
          paid_at: orderData.paid_at || nowIso,
        };
        const customerEmail =
          verifiedOrder.email || verifiedOrder.customer?.email || "";
        if (customerEmail) {
          const receipt = buildOrderReceiptEmail(verifiedOrder);
          await sendEmail({
            to: customerEmail,
            subject: receipt.subject,
            html: receipt.html,
            text: receipt.text,
            replyTo: process.env.ADMIN_NOTIFY_EMAIL || undefined,
          });
        }
        if (process.env.ADMIN_NOTIFY_EMAIL) {
          const adminAlert = buildAdminOrderAlertEmail(verifiedOrder);
          await sendEmail({
            to: process.env.ADMIN_NOTIFY_EMAIL,
            subject: adminAlert.subject,
            html: adminAlert.html,
            text: adminAlert.text,
          });
        }
        await docSnap.ref.update({
          receiptEmailSent: true,
          receiptEmailSentAt: new Date().toISOString(),
          receiptEmailError: null,
        });
      } catch (emailErr) {
        await docSnap.ref
          .update({
            receiptEmailSent: false,
            receiptEmailError: String(emailErr?.message || emailErr).slice(
              0,
              300
            ),
          })
          .catch(() => {});
      }
    }

    return NextResponse.json({ ok: true, payment_status: "PAID" });
  } catch {
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
