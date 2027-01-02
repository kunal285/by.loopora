import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { requireAdminApi } from "@/lib/auth-server";
import { siteSettingsSchema, formatZodError } from "@/lib/validators";
import { getSiteSettings } from "@/lib/storefront-data";

export const runtime = "nodejs";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json(
      { error: "Failed to load site settings." },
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
    const parsed = siteSettingsSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await db
      .collection("siteSettings")
      .doc("storefront")
      .set(
        {
          ...parsed.data,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/story");
    revalidatePath("/shop");
    revalidatePath("/custom");
    revalidatePath("/admin/settings");

    const updated = await getSiteSettings();
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update site settings." },
      { status: 500 }
    );
  }
}
