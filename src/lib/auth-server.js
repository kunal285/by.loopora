import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";

export const SESSION_COOKIE_NAME = "loopora_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5; // 5 days
const PASSWORD_TOKEN_PREFIX = "pw.";

function getSigningSecret() {
  return (
    process.env.ADMIN_PASSWORD ||
    process.env.FIREBASE_PRIVATE_KEY ||
    "loopora-local-dev-secret"
  );
}

export function createPasswordSessionToken(label = "studio-admin") {
  const exp = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = Buffer.from(
    JSON.stringify({ email: label, exp, admin: true }),
    "utf8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${PASSWORD_TOKEN_PREFIX}${payload}.${sig}`;
}

export function verifyPasswordSessionToken(token) {
  if (!token || !token.startsWith(PASSWORD_TOKEN_PREFIX)) return null;
  const rest = token.slice(PASSWORD_TOKEN_PREFIX.length);
  const parts = rest.split(".");
  if (parts.length !== 2) return null;

  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!decoded?.exp || Date.now() > decoded.exp) return null;
    return {
      uid: "admin-password",
      email: decoded.email || "studio-admin",
      admin: true,
    };
  } catch {
    return null;
  }
}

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
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie) return null;

    if (sessionCookie.startsWith(PASSWORD_TOKEN_PREFIX)) {
      return verifyPasswordSessionToken(sessionCookie);
    }

    const auth = getAdminAuth();
    if (!auth) return null;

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
