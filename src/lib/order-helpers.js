import { FieldValue } from "firebase-admin/firestore";
import { DEFAULT_SITE_SETTINGS } from "@/lib/storefront-data";

export function generateShortOrderId() {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${suffix}`;
}

export async function calculateServerOrderPricing(db, items) {
  let settings = DEFAULT_SITE_SETTINGS;
  if (db) {
    const settingsSnap = await db
      .collection("siteSettings")
      .doc("storefront")
      .get();
    if (settingsSnap.exists) {
      settings = { ...DEFAULT_SITE_SETTINGS, ...settingsSnap.data() };
    }
  }

  const verifiedItems = [];
  let subtotal = 0;

  for (const item of items) {
    let product = null;
    let resolvedId = item.productId;

    if (db) {
      const snap = await db.collection("products").doc(item.productId).get();
      if (snap.exists) {
        product = snap.data();
        resolvedId = snap.id;
      } else {
        const bySlug = await db
          .collection("products")
          .where("slug", "==", item.productId)
          .limit(1)
          .get();
        if (!bySlug.empty) {
          product = bySlug.docs[0].data();
          resolvedId = bySlug.docs[0].id;
        }
      }
    }

    if (!product || !product.active || product.status === "sold-out") {
      throw new Error(
        `"${product?.title || "Selected item"}" is currently sold out or unavailable.`
      );
    }

    if (
      product.status === "ready-to-ship" &&
      typeof product.stock === "number" &&
      product.stock > 0 &&
      item.quantity > product.stock
    ) {
      throw new Error(`Only ${product.stock} left of "${product.title}".`);
    }

    const unitPrice = Number(product.price) || 0;
    subtotal += unitPrice * item.quantity;

    verifiedItems.push({
      productId: resolvedId,
      title: product.title,
      slug: product.slug,
      quantity: item.quantity,
      unitPrice,
      selectedColor: item.selectedColor || "",
    });
  }

  const freeThreshold = Number(settings.freeShippingThreshold) || 499;
  const standardFee = Number(settings.standardShippingFee) || 120;
  const shippingFee = subtotal >= freeThreshold ? 0 : standardFee;
  const totalAmount = subtotal + shippingFee;

  return {
    verifiedItems,
    subtotal,
    shippingFee,
    totalAmount,
    settings,
  };
}

export async function deductOrderInventory(db, verifiedItems = []) {
  if (!db || !Array.isArray(verifiedItems) || verifiedItems.length === 0) {
    return;
  }

  const batch = db.batch();
  let hasUpdates = false;

  for (const item of verifiedItems) {
    const prodRef = db.collection("products").doc(item.productId);
    const prodSnap = await prodRef.get();
    if (!prodSnap.exists) continue;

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
      hasUpdates = true;
    }
  }

  if (hasUpdates) {
    await batch.commit();
  }
}

export function formatShippingAddress(customer) {
  return [
    customer.address,
    customer.city,
    customer.state,
    customer.postalCode,
  ]
    .filter(Boolean)
    .join(", ");
}

function getCustomerDocId(phone, email) {
  const digits = String(phone || "").replace(/\D/g, "").slice(-10);
  if (digits.length >= 7) return `phone_${digits}`;
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (cleanEmail) {
    return `email_${cleanEmail.replace(/[^a-z0-9]/g, "_")}`;
  }
  return "";
}

export async function upsertCustomerRecord(
  db,
  {
    name = "",
    phone = "",
    email = "",
    shippingAddress = "",
    orderAmount = 0,
    incrementOrder = false,
    incrementSpent = false,
    source = "order",
  } = {}
) {
  if (!db) return;
  const docId = getCustomerDocId(phone, email);
  if (!docId) return;

  try {
    const ref = db.collection("customers").doc(docId);
    const snap = await ref.get();
    const existing = snap.exists ? snap.data() : {};
    const nowIso = new Date().toISOString();

    const payload = {
      name: name || existing.name || "",
      phone: phone || existing.phone || "",
      email: email || existing.email || "",
      shippingAddress: shippingAddress || existing.shippingAddress || "",
      totalOrders:
        (Number(existing.totalOrders) || 0) + (incrementOrder ? 1 : 0),
      totalSpent:
        (Number(existing.totalSpent) || 0) +
        (incrementSpent ? Number(orderAmount) || 0 : 0),
      lastSource: source,
      lastOrderAt: incrementOrder
        ? nowIso
        : existing.lastOrderAt || nowIso,
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (!snap.exists) {
      payload.createdAt = FieldValue.serverTimestamp();
    }

    await ref.set(payload, { merge: true });
  } catch (err) {
    console.error("CRM customer upsert failed:", err?.message || err);
  }
}
