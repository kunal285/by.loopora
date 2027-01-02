# by.loopora (`@by.loopora`)

Small-batch handmade crochet blooms storefront and studio admin dashboard built with **Next.js 16 (App Router, Turbopack)**, **Pure JavaScript**, **Tailwind CSS v4**, **`motion/react`**, **Firebase (Auth, Firestore, Storage)**, and **Razorpay + WhatsApp Dual Checkout**.

## 1. Tech Stack
- **Framework:** Next.js 16 (`src/proxy.js`, Node.js 26 LTS Route Handlers with `export const runtime = "nodejs"`).
- **Language:** Pure JavaScript (`.js` / `.jsx` with `jsconfig.json` `@/*` alias).
- **Styling & Motion:** Tailwind CSS v4 (`@theme` in `src/app/globals.css`), `Playfair Display` & `DM Sans`, `motion/react`, and `lucide-react`.
- **Database, Auth & Storage:** Firebase JS SDK v13 + Firebase Admin SDK v14 (with automatic local catalog & in-memory order fallback in `src/lib/local-catalog.js` and `src/lib/local-orders.js` when Firestore isn't configured yet).
- **Payments:** Razorpay Checkout + HMAC-SHA256 verification + Webhooks, plus WhatsApp draft order checkout.

## 2. Local Setup & Development

```bash
npm install
cp .env.example .env.local
```

Start the development server:

```bash
npm run dev
# Or if Turbopack hits a Windows virtual memory limit:
npm run dev:webpack
```

> **Local Mode:** Even before enabling Firestore/Storage, the storefront serves the 6 real crochet flower products (`public/seed-images/*.png`) and 2 categories (`Crochet Pots`, `Single Stems`), and orders placed at `/checkout` appear in `/admin/orders`.

## 3. Environment Variables (`.env.local`)

- **Firebase Web SDK (`NEXT_PUBLIC_FIREBASE_*`):** From **Firebase Console → Project Settings → Your Apps (Web)**.
- **Firebase Admin SDK (server-only):** `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (keep `\n` escaped in quotes), and `FIREBASE_STORAGE_BUCKET`.
- **Admin Access:**
  - `ADMIN_PASSWORD`: Simple password login for `/admin/login` (works locally and in production).
  - `ADMIN_EMAILS`: Comma-separated allowlist for Firebase Email/Password admin login.
- **WhatsApp & Razorpay:**
  - `NEXT_PUBLIC_WHATSAPP_NUMBER`: Studio WhatsApp number with country code (e.g. `918329276568`).
  - `NEXT_PUBLIC_RAZORPAY_KEY_ID` & `RAZORPAY_KEY_ID`: Razorpay Test/Live Key ID.
  - `RAZORPAY_KEY_SECRET`: Razorpay Key Secret (server-only).
  - `RAZORPAY_WEBHOOK_SECRET`: Secret for `POST /api/webhooks/razorpay`.
- **Site URL:** `NEXT_PUBLIC_SITE_URL` (used for Open Graph metadata, `sitemap.xml`, and `robots.txt`).

## 4. Firebase Console Setup & Seeding

1. In **Firebase Console**, enable:
   - **Authentication → Sign-in method → Email/Password**
   - **Cloud Firestore → Create database**
   - **Cloud Storage → Get started**
2. Deploy Firestore & Storage security rules:
   ```bash
   firebase deploy --only firestore:rules,storage
   ```
3. Upload the 6 product images from `public/seed-images/` to Firebase Storage and seed Firestore (`categories`, `products`, `siteSettings/storefront`):
   ```bash
   npm run seed:products
   ```
   Optional flags: `--force-upload` (re-upload existing PNGs), `--reset` (overwrite existing Firestore docs).

### Optional: Grant `admin: true` Custom Claim

```bash
node --env-file=.env.local -e "
import('firebase-admin/app').then(async ({ initializeApp, cert }) => {
  const { getAuth } = await import('firebase-admin/auth');
  initializeApp({ credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\\\n/g, '\n'),
  })});
  const user = await getAuth().getUserByEmail('studio@byloopora.com');
  await getAuth().setCustomUserClaims(user.uid, { admin: true });
  console.log('Admin claim set for', user.email);
});
"
```

## 5. Testing Dual Checkout & Admin Dashboard

### Option A: Razorpay Test Mode & Webhooks (`ngrok`)
1. Add items to your bag and open `/checkout`.
2. Fill in delivery details and click **Pay Online with Razorpay** (`POST /api/orders/razorpay/create` recalculates INR totals server-side and saves a `PENDING` order).
3. Complete the Razorpay modal (`POST /api/orders/razorpay/verify` validates the HMAC-SHA256 signature, marks the order `PAID`, and deducts `ready-to-ship` inventory).
4. **Testing Webhooks Locally:**
   ```bash
   ngrok http 3000
   ```
   In **Razorpay Dashboard → Settings → Webhooks**, add `https://<your-ngrok-url>/api/webhooks/razorpay`, subscribe to `payment.captured` and `order.paid`, and copy the secret to `RAZORPAY_WEBHOOK_SECRET`.

### Option B: WhatsApp Checkout & Admin Order Management
1. On `/checkout`, fill in delivery details and click **Order via WhatsApp** (`POST /api/orders/whatsapp/create` saves a `WHATSAPP_PENDING` draft order `#ORD-XXXX` and opens `https://wa.me/<NEXT_PUBLIC_WHATSAPP_NUMBER>?text=...`).
2. Or click **Buy Now on WhatsApp** directly in the Bag Drawer or Product Detail page.
3. Visit `/admin/login` (sign in with `ADMIN_PASSWORD` or Firebase) and open `/admin/orders` to:
   - View summary metrics (**Total Orders**, **Pending WhatsApp**, **Paid / COD Confirmed**, **Total Revenue**).
   - Filter by payment method, payment status, fulfillment status, or search by Order ID / name / phone.
   - Use quick-actions on `WHATSAPP_PENDING` orders (**Mark Paid (UPI)**, **Confirm COD**, **Cancel**) — automatically deducting inventory on first confirmation.
   - Open **Details** to edit `admin_notes` (e.g., courier tracking numbers).

## 6. Customizing Animations & Content

- **Hero Slide Interval:** Edit `HERO_SLIDE_INTERVAL_MS` (`4500` ms) in `src/components/motion/AutoHeroSlider.jsx`.
- **Marquee Speeds:** Edit `speedSeconds` on `<InfiniteMarquee />` in `src/components/layout/AnnouncementBar.jsx` (`32`), `src/components/home/BrandTicker.jsx` (`36`), and `src/components/shop/ProductDetailClient.jsx` (`38`).
- **Store Content:** Manage products, categories, hero copy, and WhatsApp settings in `/admin` (or `src/lib/local-catalog.js`).

## 7. Production Build & Vercel Deployment

```bash
npm run lint
npm run build
npm run start
```

- Set all environment variables from `.env.example` in **Vercel Dashboard → Project → Settings → Environment Variables**.
- Never prefix `FIREBASE_PRIVATE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, or `ADMIN_PASSWORD` with `NEXT_PUBLIC_`.
