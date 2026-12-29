import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";

export const SESSION_COOKIE_NAME = "loopora_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5; // 5 days

export function isAdminAllowed(decodedToken) {
  if (!decodedToken) return false;
  if (decodedToken.admin === true) return true;

  const allowlistRaw = process.env.ADMIN_EMAILS || "";
  if (!allowlistRaw || !decodedToken.email) return false;

  const allowedEmails = allowlistRaw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  return allowedEmails.includes(decodedToken.email.toLowerCase());
}

export async function verifyAdminSession() {
  try {
    const auth = getAdminAuth();
    if (!auth) return null;

    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie) return null;

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    if (!isAdminAllowed(decoded)) return null;

    return {
      uid: decoded.uid,
      email: decoded.email || "",
      admin: true,
    };
  } catch {
    return null;
  }
}

export async function requireAdminApi() {
  const auth = getAdminAuth();
  if (!auth) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Server authentication is not configured." },
        { status: 500 }
      ),
    };
  }

  const user = await verifyAdminSession();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Admin session required." },
        { status: 401 }
      ),
    };
  }

  return { user, errorResponse: null };
}
