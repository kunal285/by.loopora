import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { newsletterSchema, formatZodError } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const { allowed } = checkRateLimit(`newsletter:${ip}`, {
      maxRequests: 8,
      windowMs: 60_000,
    });
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again shortly." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (body?.website) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const docId = encodeURIComponent(email);

    const db = getAdminDb();
    if (!db) {
      return NextResponse.json(
        { ok: true, message: "Thank you for joining the loopora studio list." },
        { status: 201 }
      );
    }

    await db.collection("newsletterSubscribers").doc(docId).set(
      {
        email,
        subscribedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return NextResponse.json(
      { ok: true, message: "Thank you for joining the loopora studio list." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to subscribe right now." },
      { status: 500 }
    );
  }
}
