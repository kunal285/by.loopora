"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Navbar from "@/components/layout/Navbar";
import SmoothScrollProvider from "@/components/motion/SmoothScrollProvider";

const Footer = dynamic(() => import("@/components/layout/Footer"));
const CartDrawer = dynamic(() => import("@/components/layout/CartDrawer"), {
  ssr: false,
});
const FloatingWhatsApp = dynamic(
  () => import("@/components/layout/FloatingWhatsApp"),
  { ssr: false }
);

export default function StorefrontShell({ settings, children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <SmoothScrollProvider>
      <div className="flex min-h-screen flex-col bg-cream text-espresso">
        <AnnouncementBar
          text={settings?.announcementText}
          enabled={settings?.announcementEnabled}
          freeShippingThreshold={settings?.freeShippingThreshold}
          currencySymbol={settings?.currencySymbol}
        />
        <Navbar brandName={settings?.brandName || "loopora"} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
        <CartDrawer settings={settings} />
        <FloatingWhatsApp settings={settings} />
      </div>
    </SmoothScrollProvider>
  );
}
