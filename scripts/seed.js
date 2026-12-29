/**
 * Standalone CLI seed script for by.loopora storefront defaults.
 * To seed the 6 real crochet flower products and upload images, use:
 *   npm run seed:products
 */

import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey) {
  console.error(
    "Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY in environment."
  );
  process.exit(1);
}

if (getApps().length === 0) {
  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

const db = getFirestore();

const defaultSiteSettings = {
  brandName: "loopora",
  announcementText:
    "Hand-crocheted forever blooms • Custom bouquets & colors open",
  announcementEnabled: true,
  heroEyebrow: "HANDMADE CROCHET BLOOMS",
  heroHeadline: "Forever blooms, loop by <em>loop</em>",
  heroSubtext:
    "Small-batch crochet flower pots and single stems crafted to stay soft, bright, and gift-ready long after fresh flowers fade.",
  storyTitle: "Slow stitches, warm textures, made to keep.",
  storyBody:
    "Every loopora piece begins with unhurried hands, soft cotton yarns, and a quiet palette made for gifting and warm corners. We craft in small batches so nothing feels rushed.",
  whatsappNumber: "918329276568",
  instagramHandle: "by.loopora",
  currencyCode: "INR",
  currencySymbol: "₹",
  freeShippingThreshold: 1999,
  standardShippingFee: 120,
  instagramGallery: [],
};

async function runSeed() {
  console.log("Seeding default siteSettings/storefront...");
  await db
    .collection("siteSettings")
    .doc("storefront")
    .set(
      {
        ...defaultSiteSettings,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  console.log("Done. Run `npm run seed:products` to upload & seed the 6 real products.");
}

runSeed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
