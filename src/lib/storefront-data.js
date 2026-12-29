import { getAdminDb } from "@/lib/firebase-admin";
import { LOCAL_CATEGORIES, LOCAL_PRODUCTS } from "@/lib/local-catalog";
import { serializeFirestoreDoc } from "@/lib/utils";

export const DEFAULT_SITE_SETTINGS = {
  brandName: "loopora",
  logoUrl: "/brand/logo.png",
  announcementText:
    "Hand-crocheted forever blooms • Custom bouquets & colors open",
  announcementEnabled: true,
  heroEyebrow: "HANDMADE CROCHET BLOOMS",
  heroHeadline: "Forever blooms, loop by <em>loop</em>",
  heroSubtext:
    "Small-batch crochet flower pots and single stems crafted to stay soft, bright, and gift-ready long after fresh flowers fade.",
  heroImageUrl: "/seed-images/tulip-pot.png",
  storyTitle: "Slow stitches, warm textures, made to keep.",
  storyBody:
    "Every loopora piece begins with unhurried hands, soft cotton yarns, and a quiet palette made for gifting and warm corners. We craft in small batches so nothing feels rushed.",
  storyImageUrl: "/seed-images/sunflower-stem.png",
  whatsappNumber: "918329276568",
  instagramHandle: "by.loopora",
  currencyCode: "INR",
  currencySymbol: "₹",
  freeShippingThreshold: 1999,
  standardShippingFee: 120,
  instagramGallery: [],
};

export async function getSiteSettings() {
  try {
    const db = getAdminDb();
    if (!db) return DEFAULT_SITE_SETTINGS;

    const snap = await db.collection("siteSettings").doc("storefront").get();
    if (!snap.exists) return DEFAULT_SITE_SETTINGS;

    return {
      ...DEFAULT_SITE_SETTINGS,
      ...serializeFirestoreDoc(snap),
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getActiveCategories() {
  try {
    const db = getAdminDb();
    if (!db) return LOCAL_CATEGORIES;

    const snap = await db
      .collection("categories")
      .where("active", "==", true)
      .get();

    if (snap.empty) return LOCAL_CATEGORIES;

    return snap.docs
      .map(serializeFirestoreDoc)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch {
    return LOCAL_CATEGORIES;
  }
}

export async function getActiveProducts({ featuredOnly = false } = {}) {
  try {
    const db = getAdminDb();
    if (!db) {
      return featuredOnly
        ? LOCAL_PRODUCTS.filter((p) => p.featured)
        : LOCAL_PRODUCTS;
    }

    let query = db.collection("products").where("active", "==", true);
    if (featuredOnly) {
      query = query.where("featured", "==", true);
    }

    const snap = await query.get();
    if (snap.empty) {
      return featuredOnly
        ? LOCAL_PRODUCTS.filter((p) => p.featured)
        : LOCAL_PRODUCTS;
    }

    return snap.docs
      .map(serializeFirestoreDoc)
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  } catch {
    return featuredOnly
      ? LOCAL_PRODUCTS.filter((p) => p.featured)
      : LOCAL_PRODUCTS;
  }
}

export async function getProductBySlug(slug) {
  try {
    const db = getAdminDb();
    if (!db || !slug) {
      return LOCAL_PRODUCTS.find((p) => p.slug === slug) || null;
    }

    const snap = await db
      .collection("products")
      .where("slug", "==", slug)
      .where("active", "==", true)
      .limit(1)
      .get();

    if (snap.empty) {
      return LOCAL_PRODUCTS.find((p) => p.slug === slug) || null;
    }
    return serializeFirestoreDoc(snap.docs[0]);
  } catch {
    return LOCAL_PRODUCTS.find((p) => p.slug === slug) || null;
  }
}
