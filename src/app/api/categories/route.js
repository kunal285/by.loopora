import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi, verifyAdminSession } from "@/lib/auth-server";
import { categorySchema, formatZodError } from "@/lib/validators";
import { serializeFirestoreDoc } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    const db = getAdminDb();
    if (!db) {
      return NextResponse.json({ categories: [] });
    }

    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "1";

    if (includeAll) {
      const admin = await verifyAdminSession();
      if (!admin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const snap = await db.collection("categories").get();
      const categories = snap.docs
        .map(serializeFirestoreDoc)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      return NextResponse.json({ categories });
    }

    const snap = await db
      .collection("categories")
      .where("active", "==", true)
      .get();

    const categories = snap.docs
      .map(serializeFirestoreDoc)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    return NextResponse.json({ categories });
  } catch {
    return NextResponse.json(
      { error: "Failed to load categories." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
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

    const body = await request.json().catch(() => null);
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const existing = await db
      .collection("categories")
      .where("slug", "==", parsed.data.slug)
      .limit(1)
      .get();

    if (!existing.empty) {
      return NextResponse.json(
        { error: "A category with this slug already exists." },
        { status: 400 }
      );
    }

    const docRef = await db.collection("categories").add({
      ...parsed.data,
      createdAt: FieldValue.serverTimestamp(),
    });
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/admin/products");
    const created = await docRef.get();

    return NextResponse.json(
      { category: serializeFirestoreDoc(created) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create category." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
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

    const body = await request.json().catch(() => null);
    const id = body?.id;
    if (!id) {
      return NextResponse.json(
        { error: "Category ID is required." },
        { status: 400 }
      );
    }

    const parsed = categorySchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const docRef = db.collection("categories").doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    await docRef.update(parsed.data);
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/admin/products");
    const updated = await docRef.get();
    return NextResponse.json({ category: serializeFirestoreDoc(updated) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update category." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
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

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Category ID is required." },
        { status: 400 }
      );
    }

    await db.collection("categories").doc(id).delete();
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/admin/products");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete category." },
      { status: 500 }
    );
  }
}
