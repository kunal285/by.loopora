"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Users,
} from "lucide-react";
import BrandLogo from "@/components/ui/BrandLogo";
import Badge from "@/components/ui/Badge";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products & Categories", icon: Package },
  { href: "/admin/orders", label: "Orders & Custom", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

export default function AdminSidebar({ userEmail }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <aside className="w-full border-b border-line bg-surface lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col justify-between p-5">
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-2 border-b border-line pb-4">
            <BrandLogo variant="lockup" size="sm" tone="dark" href="/admin" />
            <Badge tone="sand">Admin</Badge>
          </div>

          <nav className="flex flex-wrap gap-1.5 lg:flex-col">
            {LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-colors",
                    active
                      ? "bg-espresso text-cream"
                      : "text-espresso/80 hover:bg-sand hover:text-espresso",
                  ].join(" ")}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 space-y-3 border-t border-line pt-4">
          {userEmail && (
            <p className="truncate text-[12px] text-muted">{userEmail}</p>
          )}
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] text-terracotta-dark hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12px] font-medium text-espresso hover:bg-sand cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
