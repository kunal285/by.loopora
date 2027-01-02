import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi, verifyAdminSession } from "@/lib/auth-server";
import { productSchema, formatZodError } from "@/lib/validators";
import { serializeFirestoreDoc } from "@/lib/utils";
import { LOCAL_PRODUCTS } from "@/lib/local-catalog";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    const db = getAdminDb();
    if (!db) {
      return NextResponse.json({ products: LOCAL_PRODUCTS });
    }

    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "1";

    if (includeAll) {
      const admin = await verifyAdminSession();
      if (!admin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const snap = await db.collection("products").get();
      const products = snap.docs
        .map(serializeFirestoreDoc)
        .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
      return NextResponse.json({ products });
    }

    const snap = await db
      .collection("products")
      .where("active", "==", true)
      .get();

    const products = snap.docs
      .map(serializeFirestoreDoc)
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

    return NextResponse.json({
      products: products.length > 0 ? products : LOCAL_PRODUCTS,
    });
  } catch {
    const { searchParams } = new URL(request.url);
    if (searchParams.get("all") !== "1") {
      return NextResponse.json({ products: LOCAL_PRODUCTS });
    }
    return NextResponse.json(
      { error: "Failed to load products." },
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
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const existingSlug = await db
      .collection("products")
      .where("slug", "==", parsed.data.slug)
      .limit(1)
      .get();

    if (!existingSlug.empty) {
      return NextResponse.json(
        { error: "A product with this slug already exists." },
        { status: 400 }
      );
    }

    const docRef = await db.collection("products").add({
      ...parsed.data,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    const created = await docRef.get();
    return NextResponse.json(
      { product: serializeFirestoreDoc(created) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
