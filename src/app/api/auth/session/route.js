import { NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import {
  createPasswordSessionToken,
  isAdminAllowed,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth-server";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const idToken = body?.idToken;
    const password = body?.password;

    // Option 1: Simple ADMIN_PASSWORD login (for local/dev or password-only access)
    if (typeof password === "string" && password.length > 0) {
      const configuredPassword = process.env.ADMIN_PASSWORD;
      if (!configuredPassword) {
        return NextResponse.json(
          { error: "ADMIN_PASSWORD is not configured on the server." },
          { status: 500 }
        );
      }

      if (password !== configuredPassword) {
        return NextResponse.json(
          { error: "Incorrect studio admin password." },
          { status: 401 }
        );
      }

      const token = createPasswordSessionToken("studio-admin");
      const response = NextResponse.json({
        ok: true,
        user: { uid: "admin-password", email: "studio-admin" },
      });

      response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_MAX_AGE_SECONDS,
      });
      return response;
    }

    // Option 2: Firebase Email/Password ID Token
    const auth = getAdminAuth();
    if (!auth) {
      return NextResponse.json(
        { error: "Firebase Admin is not configured on the server." },
        { status: 500 }
      );
    }

    if (!idToken || typeof idToken !== "string") {
      return NextResponse.json(
        { error: "Missing credentials." },
        { status: 400 }
      );
    }

    const decoded = await auth.verifyIdToken(idToken, true);
    if (!isAdminAllowed(decoded)) {
      return NextResponse.json(
        { error: "This account does not have studio admin access." },
        { status: 403 }
      );
    }

    const sessionCookie = await auth.createSessionCookie(idToken, {
      expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
    });

    const response = NextResponse.json({
      ok: true,
      user: { uid: decoded.uid, email: decoded.email || "" },
    });

    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Authentication failed. Please sign in again." },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
