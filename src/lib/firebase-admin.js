import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const globalForFirebase = globalThis;

export function isFirebaseAdminConfigured() {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
  );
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

    const rawKey = process.env.FIREBASE_PRIVATE_KEY.replace(/^["']|["']$/g, "");
    const privateKey = rawKey.replace(/\\n/g, "\n");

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
    return app ? getAuth(app) : null;
  } catch {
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

export const adminAuth = getAdminAuth();
export const adminDb = getAdminDb();
export const adminStorage = getAdminStorage();
