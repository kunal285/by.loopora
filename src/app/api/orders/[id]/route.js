import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi } from "@/lib/auth-server";
import { updateOrderStatusSchema, formatZodError } from "@/lib/validators";
import { serializeFirestoreDoc } from "@/lib/utils";

export const runtime = "nodejs";

export async function PATCH(request, context) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const db = getAdminDb();
    if (!db) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 500 }
      );
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = updateOrderStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const docRef = db.collection("orders").doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    await docRef.update({
      status: parsed.data.status,
      updatedAt: FieldValue.serverTimestamp(),
    });

    const updated = await docRef.get();
    return NextResponse.json({ order: serializeFirestoreDoc(updated) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order status." },
      { status: 500 }
    );
  }
}
