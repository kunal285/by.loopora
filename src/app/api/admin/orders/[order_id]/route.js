import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi } from "@/lib/auth-server";
import {
  deductOrderInventory,
  upsertCustomerRecord,
} from "@/lib/order-helpers";
import { findLocalOrder, updateLocalOrder } from "@/lib/local-orders";
import { serializeFirestoreDoc } from "@/lib/utils";
import {
  FULFILLMENT_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  formatZodError,
} from "@/lib/validators";

export const runtime = "nodejs";

const adminPatchOrderSchema = z.object({
  payment_method: z.enum(PAYMENT_METHODS).optional(),
  payment_status: z.enum(PAYMENT_STATUSES).optional(),
  fulfillment_status: z.enum(FULFILLMENT_STATUSES).optional(),
  admin_notes: z.string().max(2000).optional(),
});

async function resolveFirestoreOrder(db, orderIdParam) {
  const byDoc = await db.collection("orders").doc(orderIdParam).get();
  if (byDoc.exists) return byDoc;

  const byOrderId = await db
    .collection("orders")
    .where("order_id", "==", orderIdParam)
    .limit(1)
    .get();
  if (!byOrderId.empty) return byOrderId.docs[0];

  return null;
}

export async function GET(_request, context) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { order_id: orderIdParam } = await context.params;
    const db = getAdminDb();

    if (!db) {
      const local = findLocalOrder(orderIdParam);
      if (!local) {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }
      return NextResponse.json({ order: local });
    }

    const docSnap = await resolveFirestoreOrder(db, orderIdParam);
    if (!docSnap) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: serializeFirestoreDoc(docSnap) });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch order details." },
      { status: 500 }
    );
  }
}

export async function PATCH(request, context) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { order_id: orderIdParam } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = adminPatchOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const updates = { ...parsed.data };
    const nowIso = new Date().toISOString();
    const db = getAdminDb();

    if (!db) {
      const existing = findLocalOrder(orderIdParam);
      if (!existing) {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }

      const becomingPaidOrCod =
        existing.payment_status === "WHATSAPP_PENDING" &&
        (updates.payment_status === "PAID" ||
          updates.payment_status === "COD_CONFIRMED") &&
        !existing.inventory_deducted;

      if (updates.payment_status) {
        updates.status = updates.payment_status;
      }
      if (becomingPaidOrCod) {
        updates.inventory_deducted = true;
      }

      const updated = updateLocalOrder(existing.id, updates);
      return NextResponse.json({ order: updated });
    }

    const docSnap = await resolveFirestoreOrder(db, orderIdParam);
    if (!docSnap) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const existing = docSnap.data();
    const becomingPaidOrCod =
      (existing.payment_status === "WHATSAPP_PENDING" ||
        existing.status === "WHATSAPP_PENDING") &&
      (updates.payment_status === "PAID" ||
        updates.payment_status === "COD_CONFIRMED") &&
      !existing.inventory_deducted;

    const firestoreUpdates = {
      ...updates,
      updated_at: nowIso,
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (updates.payment_status) {
      firestoreUpdates.status = updates.payment_status;
    }
    if (becomingPaidOrCod) {
      firestoreUpdates.inventory_deducted = true;
    }

    await docSnap.ref.update(firestoreUpdates);

    if (becomingPaidOrCod) {
      await deductOrderInventory(db, existing.items || []);
      await upsertCustomerRecord(db, {
        name: existing.customer_name || existing.customer?.name || "",
        phone: existing.phone || existing.customer?.phone || "",
        email: existing.email || existing.customer?.email || "",
        shippingAddress: existing.shipping_address || "",
        orderAmount: Number(existing.total_amount ?? existing.total ?? 0),
        incrementOrder: false,
        incrementSpent: updates.payment_status === "PAID",
        source: updates.payment_method || existing.payment_method || "whatsapp",
      });
    }

    const refreshed = await docSnap.ref.get();
    return NextResponse.json({ order: serializeFirestoreDoc(refreshed) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order." },
      { status: 500 }
    );
  }
}
