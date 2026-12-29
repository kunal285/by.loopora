"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Navbar from "@/components/layout/Navbar";

const Footer = dynamic(() => import("@/components/layout/Footer"));
const CartDrawer = dynamic(() => import("@/components/layout/CartDrawer"), {
  ssr: false,
});

export default function StorefrontShell({ settings, children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream text-espresso">
      <AnnouncementBar
        text={settings?.announcementText}
        enabled={settings?.announcementEnabled}
      />
      <Navbar brandName={settings?.brandName || "loopora"} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <CartDrawer settings={settings} />
    </div>
  );
}
