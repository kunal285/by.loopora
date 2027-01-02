import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import MotionProvider from "@/components/motion/MotionProvider";
import StorefrontShell from "@/components/layout/StorefrontShell";
import { getSiteSettings } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

function getMetadataBase() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    process.env.URL ||
    "http://localhost:3000";
  try {
    const normalized = raw.startsWith("http") ? raw : `https://${raw}`;
    return new URL(normalized);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "by.loopora — Small-Batch Handmade Craft",
    template: "%s · by.loopora",
  },
  description:
    "Tactile, slow-made crochet and fiber keepsakes crafted loop by loop in warm earth tones.",
  openGraph: {
    type: "website",
    siteName: "by.loopora",
    title: "by.loopora — Small-Batch Handmade Craft",
    description:
      "Tactile, slow-made crochet and fiber keepsakes crafted loop by loop in warm earth tones.",
    images: [{ url: "/brand/logo-social.jpg", alt: "by.loopora logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "by.loopora — Small-Batch Handmade Craft",
    description:
      "Tactile, slow-made crochet and fiber keepsakes crafted loop by loop in warm earth tones.",
    images: ["/brand/logo-social.jpg"],
  },
};

export default async function RootLayout({ children }) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-cream text-espresso font-sans"
      >
        <CartProvider>
          <MotionProvider>
            <StorefrontShell settings={settings}>{children}</StorefrontShell>
          </MotionProvider>
        </CartProvider>
      </body>
    </html>
  );
}
