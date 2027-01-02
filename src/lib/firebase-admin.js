import { createRequire } from "node:module";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const require = createRequire(import.meta.url);
const globalForFirebase = globalThis;

export function isFirebaseAdminConfigured() {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
  );
}

function normalizePrivateKey(input) {
  if (!input || typeof input !== "string") return "";

  let key = input.trim();

  // Strip surrounding single or double quotes if pasted with quotes in Vercel UI
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1).trim();
  }

  // Handle single- and double-escaped newlines (e.g. \\n or \n)
  key = key.replace(/\\+n/g, "\n").replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  // Reconstruct standard PEM line breaks if the key was collapsed onto one line
  if (
    key.includes("-----BEGIN PRIVATE KEY-----") &&
    !key.includes("-----BEGIN PRIVATE KEY-----\n")
  ) {
    key = key
      .replace("-----BEGIN PRIVATE KEY-----", "-----BEGIN PRIVATE KEY-----\n")
      .replace("-----END PRIVATE KEY-----", "\n-----END PRIVATE KEY-----");
  }

  return key;
}

function initAdminApp() {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  try {
    if (globalForFirebase.__looporaAdminApp) {
      return globalForFirebase.__looporaAdminApp;
    }

    const existingApps = getApps();
    if (existingApps.length > 0) {
      globalForFirebase.__looporaAdminApp = existingApps[0];
      return existingApps[0];
    }

    const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);
    if (!privateKey.includes("BEGIN PRIVATE KEY")) {
      console.warn(
        "Firebase Admin disabled: FIREBASE_PRIVATE_KEY is missing a valid PEM header."
      );
      return null;
    }

    const adminApp = initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });

    globalForFirebase.__looporaAdminApp = adminApp;
    return adminApp;
  } catch (err) {
    console.error("Firebase Admin initialization error:", err?.message || err);
    return null;
  }
}

export function getAdminAuth() {
  try {
    const app = initAdminApp();
    if (!app) return null;
    const { getAuth } = require("firebase-admin/auth");
    return getAuth(app);
  } catch (err) {
    console.error("Firebase Admin Auth load error:", err?.message || err);
    return null;
  }
}

export function getAdminDb() {
  try {
    const app = initAdminApp();
    return app ? getFirestore(app) : null;
  } catch {
    return null;
  }
}

export function getAdminStorage() {
  try {
    const app = initAdminApp();
    return app ? getStorage(app) : null;
  } catch {
    return null;
  }
}
