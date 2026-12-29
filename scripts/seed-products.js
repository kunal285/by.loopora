/**
 * Idempotent upload & seed script for by.loopora's 6 real crochet flower products.
 *
 * Usage:
 *   npm run seed:products
 *   node --env-file=.env.local scripts/seed-products.js [--force-upload] [--reset]
 */

import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const args = new Set(process.argv.slice(2));
const FORCE_UPLOAD = args.has("--force-upload");
const RESET_DOCS = args.has("--reset");

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
const storageBucket =
  process.env.FIREBASE_STORAGE_BUCKET ||
  process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

if (!projectId || !clientEmail || !privateKey || !storageBucket) {
  console.error(
    "Missing required env vars: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, and FIREBASE_STORAGE_BUCKET."
  );
  process.exit(1);
}

const PRODUCTS_DATA = [
  {
    title: "Sunflower Pot",
    slug: "sunflower-pot",
    price: 299,
    categorySlug: "crochet-pots",
    localImage: "public/seed-images/sunflower-pot.png",
    featured: true,
    status: "made-to-order",
    material: "Hand-crocheted yarn, wire-supported stem",
    dimensions: "",
    colorOptions: ["Classic Yellow & Mustard Pot"],
    description:
      "Hand-crocheted golden sunflower with textured dark brown center, green leaves, and a cozy knitted mustard-brown pot — a cheerful, zero-maintenance desk or gift bloom.",
  },
  {
    title: "Rose Pot",
    slug: "rose-pot",
    price: 199,
    categorySlug: "crochet-pots",
    localImage: "public/seed-images/rose-pot.png",
    featured: true,
    status: "made-to-order",
    material: "Hand-crocheted yarn, wire-supported stem",
    dimensions: "",
    colorOptions: ["Classic Red & Beige Pot"],
    description:
      "A lasting hand-crocheted red rose nestled in a woven beige pot with green leaves — made for gifting, bookshelves, and bedside tables.",
  },
  {
    title: "Tulip Pot",
    slug: "tulip-pot",
    price: 499,
    categorySlug: "crochet-pots",
    localImage: "public/seed-images/tulip-pot.png",
    featured: true,
    status: "made-to-order",
    material: "Hand-crocheted yarn, lace-trimmed pot",
    dimensions: "",
    colorOptions: ["Pink & Peach Hearts"],
    description:
      "Six hand-crocheted pink and peach tulips arranged in a warm yellow pot finished with cream lace trim and three heart appliqués.",
  },
  {
    title: "Rose",
    slug: "rose-stem",
    price: 99,
    categorySlug: "single-stems",
    localImage: "public/seed-images/rose-stem.png",
    featured: true,
    status: "made-to-order",
    material: "Hand-crocheted yarn, flexible green stem",
    dimensions: "",
    colorOptions: ["Classic Red"],
    description:
      "Single layered red crochet rose on a slender green stem with two detailed leaves — ideal on its own, tucked into a vase, or bundled into a custom bouquet.",
  },
  {
    title: "Sunflower",
    slug: "sunflower-stem",
    price: 99,
    categorySlug: "single-stems",
    localImage: "public/seed-images/sunflower-stem.png",
    featured: true,
    status: "made-to-order",
    material: "Hand-crocheted yarn, flexible green stem",
    dimensions: "",
    colorOptions: ["Sunny Yellow"],
    description:
      "Single hand-crocheted sunflower stem with bright yellow petals, a rich dark center, and a curved green leaf that never wilts.",
  },
  {
    title: "Tulip",
    slug: "tulip-stem",
    price: 99,
    categorySlug: "single-stems",
    localImage: "public/seed-images/tulip-stem.png",
    featured: true,
    status: "made-to-order",
    material: "Hand-crocheted yarn, flexible green stem",
    dimensions: "",
    colorOptions: ["Blush Pink"],
    description:
      "Single blush-pink crochet tulip stem with tall ribbed leaves — sweet as a standalone keepsake or mixed into a custom bouquet.",
  },
];

// 1. Fail fast if any local seed image is missing
const missingFiles = PRODUCTS_DATA.map((p) => p.localImage).filter(
  (relPath) => !fs.existsSync(path.resolve(process.cwd(), relPath))
);

if (missingFiles.length > 0) {
  console.error("Missing required local seed images:");
  for (const file of missingFiles) {
    console.error(`  - ${file}`);
  }
  console.error(
    "Place all 6 PNG files in public/seed-images/ before running this script."
  );
  process.exit(1);
}

if (getApps().length === 0) {
  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
    storageBucket,
  });
}

const db = getFirestore();
const bucket = getStorage().bucket();

function buildDownloadUrl(bucketName, objectPath, token) {
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(
    objectPath
  )}?alt=media&token=${token}`;
}

async function ensureStoragePng(localRelativePath, storagePath) {
  const fileRef = bucket.file(storagePath);
  const [exists] = await fileRef.exists();

  if (exists && !FORCE_UPLOAD) {
    const [meta] = await fileRef.getMetadata();
    let token = meta?.metadata?.firebaseStorageDownloadTokens;
    if (!token) {
      token = randomUUID();
      await fileRef.setMetadata({
        metadata: { firebaseStorageDownloadTokens: token },
      });
    } else {
      token = String(token).split(",")[0].trim();
    }
    console.log(`  = Reusing existing Storage object: ${storagePath}`);
    return {
      url: buildDownloadUrl(bucket.name, storagePath, token),
      path: storagePath,
    };
  }

  const buffer = fs.readFileSync(path.resolve(process.cwd(), localRelativePath));
  const token = randomUUID();

  await fileRef.save(buffer, {
    metadata: {
      contentType: "image/png",
      cacheControl: "public, max-age=31536000",
      metadata: {
        firebaseStorageDownloadTokens: token,
      },
    },
  });

  console.log(`  + Uploaded: ${storagePath}`);
  return {
    url: buildDownloadUrl(bucket.name, storagePath, token),
    path: storagePath,
  };
}

async function run() {
  console.log("Uploading product images to Firebase Storage...");
  const uploadedProductImages = {};
  for (const prod of PRODUCTS_DATA) {
    const storagePath = `products/${prod.slug}/main.png`;
    uploadedProductImages[prod.slug] = await ensureStoragePng(
      prod.localImage,
      storagePath
    );
  }

  console.log("Uploading category cover images to Firebase Storage...");
  const potsCover = await ensureStoragePng(
    "public/seed-images/tulip-pot.png",
    "categories/crochet-pots/cover.png"
  );
  const stemsCover = await ensureStoragePng(
    "public/seed-images/rose-stem.png",
    "categories/single-stems/cover.png"
  );

  console.log("Upserting 2 categories...");
  const categories = [
    {
      name: "Crochet Pots",
      slug: "crochet-pots",
      imageUrl: potsCover.url,
      imagePath: potsCover.path,
      sortOrder: 1,
      active: true,
    },
    {
      name: "Single Stems",
      slug: "single-stems",
      imageUrl: stemsCover.url,
      imagePath: stemsCover.path,
      sortOrder: 2,
      active: true,
    },
  ];

  for (const cat of categories) {
    const ref = db.collection("categories").doc(cat.slug);
    const payload = {
      ...cat,
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (RESET_DOCS) {
      await ref.set({ ...payload, createdAt: FieldValue.serverTimestamp() });
    } else {
      await ref.set(payload, { merge: true });
    }
    console.log(`  ✓ Category: ${cat.name} (${cat.slug})`);
  }

  console.log("Upserting 6 real crochet flower products...");
  for (const prod of PRODUCTS_DATA) {
    const img = uploadedProductImages[prod.slug];
    const ref = db.collection("products").doc(prod.slug);
    const { localImage: _ignored, ...rest } = prod;

    const payload = {
      ...rest,
      careNotes: "Keep away from moisture; dust gently with a soft dry brush.",
      leadTimeDays: 5,
      stock: 0,
      active: true,
      source: "manual",
      instagramPostId: null,
      images: [
        {
          url: img.url,
          path: img.path,
          alt: prod.title,
        },
      ],
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (RESET_DOCS) {
      await ref.set({ ...payload, createdAt: FieldValue.serverTimestamp() });
    } else {
      await ref.set(payload, { merge: true });
    }
    console.log(`  ✓ Product: ${prod.title} (₹${prod.price})`);
  }

  console.log("Upserting siteSettings/storefront...");
  const settingsRef = db.collection("siteSettings").doc("storefront");
  const settingsPayload = {
    brandName: "loopora",
    currencyCode: "INR",
    currencySymbol: "₹",
    announcementText:
      "Hand-crocheted forever blooms • Custom bouquets & colors open",
    announcementEnabled: true,
    heroEyebrow: "HANDMADE CROCHET BLOOMS",
    heroHeadline: "Forever blooms, loop by <em>loop</em>",
    heroSubtext:
      "Small-batch crochet flower pots and single stems crafted to stay soft, bright, and gift-ready long after fresh flowers fade.",
    heroImageUrl: uploadedProductImages["tulip-pot"].url,
    storyImageUrl: uploadedProductImages["sunflower-stem"].url,
    whatsappNumber: "918329276568",
    updatedAt: FieldValue.serverTimestamp(),
  };

  if (RESET_DOCS) {
    await settingsRef.set({
      ...settingsPayload,
      instagramGallery: [],
    });
  } else {
    await settingsRef.set(settingsPayload, { merge: true });
  }

  console.log("Seed complete! 2 categories and 6 products are ready.");
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed products failed:", err);
    process.exit(1);
  });
