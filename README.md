# by.loopora (`@by.loopora`)

Small-batch handmade craft storefront and studio admin dashboard built with **Next.js 16 (App Router, Turbopack)**, **Pure JavaScript**, **Tailwind CSS v4**, and **Firebase (Auth, Firestore, Storage)**.

## 1. Local Setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local` with your Firebase project values:
- `NEXT_PUBLIC_FIREBASE_*`: From **Firebase Console → Project Settings → Your Apps (Web)**.
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`: From **Project Settings → Service Accounts → Generate new private key**. Keep `\n` escaped inside quotes for `FIREBASE_PRIVATE_KEY`.
- `FIREBASE_STORAGE_BUCKET`: Your Firebase Storage bucket (e.g. `your-project.firebasestorage.app`).
- `ADMIN_EMAILS`: Comma-separated fallback allowlist of admin emails.

## 2. Firebase Console Setup & Security Rules

1. Enable **Authentication → Sign-in method → Email/Password** and create your studio admin user.
2. Enable **Cloud Firestore** and **Cloud Storage**.
3. Deploy the security rules included in the repo:
   ```bash
   firebase deploy --only firestore:rules,storage
   ```

### Granting the `admin: true` Custom Claim

In addition to `ADMIN_EMAILS`, you can set the recommended `admin: true` custom claim on your admin user via a one-off Node.js command:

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

## 3. Optional Database Seed

To initialize `siteSettings/storefront`, sample categories, and sample products in an empty Firestore database:

```bash
node --env-file=.env.local scripts/seed.js
```

## 4. Development & Production Build

```bash
npm run dev
npm run build
npm run start
```

## 5. Deployment Notes

- Set all environment variables from `.env.example` in your hosting provider (Vercel, Cloud Run, etc.). Never prefix `FIREBASE_PRIVATE_KEY` or `FIREBASE_CLIENT_EMAIL` with `NEXT_PUBLIC_`.
- Update `NEXT_PUBLIC_SITE_URL` to your production domain for Open Graph metadata, `sitemap.xml`, and `robots.txt`.
- To enable online payments later (e.g. Razorpay or Stripe), implement `src/lib/payments.js` and wire it into `POST /api/orders` and `src/components/shop/CheckoutClient.jsx`.
