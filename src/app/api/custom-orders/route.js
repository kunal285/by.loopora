import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi } from "@/lib/auth-server";
import {
  customOrderSchema,
  updateCustomOrderStatusSchema,
  formatZodError,
} from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { upsertCustomerRecord } from "@/lib/order-helpers";
import { serializeFirestoreDoc } from "@/lib/utils";

export const runtime = "nodejs";

function generateRequestNumber() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `CR-${year}-${suffix}`;
}

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const db = getAdminDb();
    if (!db) {
      return NextResponse.json({ customOrders: [] });
    }

    const snap = await db
      .collection("customOrders")
      .orderBy("createdAt", "desc")
      .limit(100)
      .get();

    return NextResponse.json({
      customOrders: snap.docs.map(serializeFirestoreDoc),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load custom orders." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const { allowed } = checkRateLimit(`custom:${ip}`, {
      maxRequests: 8,
      windowMs: 60_000,
    });
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute before trying again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (body?.website) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    const parsed = customOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { website: _honeypot, ...cleanData } = parsed.data;
    const requestNumber = generateRequestNumber();

    const db = getAdminDb();
    if (!db) {
      return NextResponse.json(
        {
          customOrder: {
            id: requestNumber,
            requestNumber,
            status: "new",
          },
        },
        { status: 201 }
      );
    }

    const docRef = await db.collection("customOrders").add({
      ...cleanData,
      requestNumber,
      status: "new",
      quotedPrice: "",
      adminNotes: "",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    await upsertCustomerRecord(db, {
      name: cleanData.name,
      phone: cleanData.contact?.includes("@") ? "" : cleanData.contact,
      email: cleanData.contact?.includes("@") ? cleanData.contact : "",
      source: "custom_request",
    });

    return NextResponse.json(
      {
        customOrder: {
          id: docRef.id,
          requestNumber,
          status: "new",
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to submit custom request." },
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
        { error: "Custom order ID is required." },
        { status: 400 }
      );
    }

    const parsed = updateCustomOrderStatusSchema.safeParse({
      status: body?.status,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const docRef = db.collection("customOrders").doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return NextResponse.json(
        { error: "Custom order not found." },
        { status: 404 }
      );
    }

    const patch = {
      status: parsed.data.status,
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (typeof body?.quotedPrice === "string" || typeof body?.quotedPrice === "number") {
      patch.quotedPrice = String(body.quotedPrice).slice(0, 80);
    }
    if (typeof body?.adminNotes === "string") {
      patch.adminNotes = body.adminNotes.slice(0, 2000);
    }

    await docRef.update(patch);
    const updated = await docRef.get();
    return NextResponse.json({ customOrder: serializeFirestoreDoc(updated) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update custom order." },
      { status: 500 }
    );
  }
}
