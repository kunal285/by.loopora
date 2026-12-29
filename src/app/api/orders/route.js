import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi } from "@/lib/auth-server";
import { createOrderSchema, formatZodError } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { serializeFirestoreDoc } from "@/lib/utils";
import { DEFAULT_SITE_SETTINGS } from "@/lib/storefront-data";
import { LOCAL_PRODUCTS } from "@/lib/local-catalog";

export const runtime = "nodejs";

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `LP-${year}-${suffix}`;
}

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const db = getAdminDb();
    if (!db) {
      return NextResponse.json({ orders: [] });
    }

    const snap = await db
      .collection("orders")
      .orderBy("createdAt", "desc")
      .limit(100)
      .get();

    return NextResponse.json({
      orders: snap.docs.map(serializeFirestoreDoc),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load orders." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const { allowed } = checkRateLimit(`orders:${ip}`, {
      maxRequests: 10,
      windowMs: 60_000,
    });
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment and try again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (body?.website) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    if (!db) {
      const verifiedItems = [];
      let subtotal = 0;

      for (const item of parsed.data.items) {
        const localProduct = LOCAL_PRODUCTS.find(
          (p) => p.id === item.productId || p.slug === item.productId
        );
        if (!localProduct || !localProduct.active || localProduct.status === "sold-out") {
          return NextResponse.json(
            { error: "One of the items in your bag is unavailable." },
            { status: 400 }
          );
        }
        const unitPrice = Number(localProduct.price) || 0;
        subtotal += unitPrice * item.quantity;
        verifiedItems.push({
          productId: localProduct.id,
          title: localProduct.title,
          slug: localProduct.slug,
          quantity: item.quantity,
          unitPrice,
          selectedColor: item.selectedColor || "",
        });
      }

      const freeThreshold = DEFAULT_SITE_SETTINGS.freeShippingThreshold;
      const standardFee = DEFAULT_SITE_SETTINGS.standardShippingFee;
      const shippingFee = subtotal >= freeThreshold ? 0 : standardFee;
      const total = subtotal + shippingFee;
      const orderNumber = generateOrderNumber();

      return NextResponse.json(
        {
          order: {
            id: orderNumber,
            orderNumber,
            items: verifiedItems,
            subtotal,
            shippingFee,
            total,
            orderChannel: parsed.data.orderChannel,
            status: "pending",
          },
        },
        { status: 201 }
      );
    }

    // Fetch storefront settings for shipping calculation
    const settingsSnap = await db
      .collection("siteSettings")
      .doc("storefront")
      .get();
    const settings = settingsSnap.exists
      ? { ...DEFAULT_SITE_SETTINGS, ...settingsSnap.data() }
      : DEFAULT_SITE_SETTINGS;

    const verifiedItems = [];
    let subtotal = 0;

    // Re-fetch every product from Firestore and calculate prices strictly server-side
    for (const item of parsed.data.items) {
      const productSnap = await db
        .collection("products")
        .doc(item.productId)
        .get();

      if (!productSnap.exists) {
        return NextResponse.json(
          { error: "One of the items in your bag is no longer available." },
          { status: 400 }
        );
      }

      const product = productSnap.data();
      if (!product.active || product.status === "sold-out") {
        return NextResponse.json(
          {
            error: `"${product.title}" is currently sold out or unavailable.`,
          },
          { status: 400 }
        );
      }

      if (
        product.status === "ready-to-ship" &&
        typeof product.stock === "number" &&
        product.stock > 0 &&
        item.quantity > product.stock
      ) {
        return NextResponse.json(
          {
            error: `Only ${product.stock} left of "${product.title}".`,
          },
          { status: 400 }
        );
      }

      const unitPrice = Number(product.price) || 0;
      subtotal += unitPrice * item.quantity;

      verifiedItems.push({
        productId: productSnap.id,
        title: product.title,
        slug: product.slug,
        quantity: item.quantity,
        unitPrice,
        selectedColor: item.selectedColor || "",
      });
    }

    const freeThreshold = Number(settings.freeShippingThreshold) || 1999;
    const standardFee = Number(settings.standardShippingFee) || 120;
    const shippingFee = subtotal >= freeThreshold ? 0 : standardFee;
    const total = subtotal + shippingFee;
    const orderNumber = generateOrderNumber();

    const orderDoc = {
      orderNumber,
      items: verifiedItems,
      subtotal,
      shippingFee,
      total,
      customer: parsed.data.customer,
      orderChannel: parsed.data.orderChannel,
      status: "pending",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection("orders").add(orderDoc);

    // Decrement stock for ready-to-ship items with tracked stock
    const batch = db.batch();
    let hasStockUpdates = false;
    for (const item of verifiedItems) {
      const prodRef = db.collection("products").doc(item.productId);
      const prodSnap = await prodRef.get();
      const prodData = prodSnap.data();
      if (
        prodData?.status === "ready-to-ship" &&
        typeof prodData.stock === "number" &&
        prodData.stock > 0
      ) {
        const nextStock = Math.max(0, prodData.stock - item.quantity);
        batch.update(prodRef, {
          stock: nextStock,
          status: nextStock === 0 ? "sold-out" : prodData.status,
          updatedAt: FieldValue.serverTimestamp(),
        });
        hasStockUpdates = true;
      }
    }
    if (hasStockUpdates) {
      await batch.commit();
    }

    return NextResponse.json(
      {
        order: {
          id: docRef.id,
          orderNumber,
          items: verifiedItems,
          subtotal,
          shippingFee,
          total,
          orderChannel: parsed.data.orderChannel,
          status: "pending",
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to place order right now. Please try again." },
      { status: 500 }
    );
  }
}
