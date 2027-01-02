import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi } from "@/lib/auth-server";
import { newsletterSchema, formatZodError } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { upsertCustomerRecord } from "@/lib/order-helpers";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { serializeFirestoreDoc } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const db = getAdminDb();
    if (!db) {
      return NextResponse.json({ subscribers: [] });
    }

    const snap = await db
      .collection("newsletterSubscribers")
      .orderBy("subscribedAt", "desc")
      .limit(200)
      .get();

    return NextResponse.json({
      subscribers: snap.docs.map(serializeFirestoreDoc),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load newsletter subscribers." },
      { status: 500 }
    );
  }
}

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
        status: "active",
      },
      { merge: true }
    );

    await upsertCustomerRecord(db, {
      email,
      source: "newsletter",
    });

    if (isEmailConfigured() && process.env.ADMIN_NOTIFY_EMAIL) {
      try {
        await sendEmail({
          to: process.env.ADMIN_NOTIFY_EMAIL,
          subject: `[Studio List] New subscriber: ${email}`,
          html: `<p style="font-family:system-ui,sans-serif;color:#2A1F1B;">New footer signup on <strong>by.loopora</strong>: <a href="mailto:${email}">${email}</a></p>`,
          text: `New footer signup on by.loopora: ${email}`,
        });
      } catch (emailErr) {
        console.error(
          "Newsletter alert email failed:",
          emailErr?.message || emailErr
        );
      }
    }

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
