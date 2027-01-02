import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi } from "@/lib/auth-server";
import { productUpdateSchema, formatZodError } from "@/lib/validators";
import { serializeFirestoreDoc } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET(_request, context) {
  try {
    const db = getAdminDb();
    if (!db) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 500 }
      );
    }

    const { id } = await context.params;
    const snap = await db.collection("products").doc(id).get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product: serializeFirestoreDoc(snap) });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch product." },
      { status: 500 }
    );
  }
}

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
    const docRef = db.collection("products").doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = productUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    if (parsed.data.slug && parsed.data.slug !== existing.data().slug) {
      const dup = await db
        .collection("products")
        .where("slug", "==", parsed.data.slug)
        .limit(1)
        .get();
      if (!dup.empty) {
        return NextResponse.json(
          { error: "Another product already uses this slug." },
          { status: 400 }
        );
      }
    }

    await docRef.update({
      ...parsed.data,
      updatedAt: FieldValue.serverTimestamp(),
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath(`/product/${parsed.data.slug || existing.data().slug}`);
    revalidatePath("/admin/products");

    const updated = await docRef.get();
    return NextResponse.json({ product: serializeFirestoreDoc(updated) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, context) {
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
    const docRef = db.collection("products").doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    await docRef.delete();
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath(`/product/${existing.data().slug}`);
    revalidatePath("/admin/products");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}
