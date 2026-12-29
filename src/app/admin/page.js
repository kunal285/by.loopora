import Link from "next/link";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth-server";
import { getAdminDb } from "@/lib/firebase-admin";
import { formatPrice, serializeFirestoreDoc } from "@/lib/utils";
import { getSiteSettings } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const user = await verifyAdminSession();
  if (!user) {
    redirect("/admin/login");
  }

  const db = getAdminDb();
  const settings = await getSiteSettings();
  const currencySymbol = settings.currencySymbol || "₹";

  let productCount = 0;
  let orderCount = 0;
  let customCount = 0;
  let subscriberCount = 0;
  let recentOrders = [];

  if (db) {
    const [prodSnap, ordSnap, custSnap, newsSnap] = await Promise.all([
      db.collection("products").get(),
      db.collection("orders").orderBy("createdAt", "desc").limit(5).get(),
      db.collection("customOrders").get(),
      db.collection("newsletterSubscribers").get(),
    ]);

    productCount = prodSnap.size;
    orderCount = ordSnap.size;
    customCount = custSnap.size;
    subscriberCount = newsSnap.size;
    recentOrders = ordSnap.docs.map(serializeFirestoreDoc);
  }

  const stats = [
    { label: "Products", value: productCount, href: "/admin/products" },
    { label: "Recent Orders", value: orderCount, href: "/admin/orders" },
    { label: "Custom Requests", value: customCount, href: "/admin/orders" },
    { label: "Newsletter", value: subscriberCount, href: "/admin/settings" },
  ];

  return (
    <div className="max-w-5xl space-y-10">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
          Studio Overview
        </p>
        <h1 className="mt-1 font-serif text-[32px] font-medium text-espresso">
          Welcome back to loopora
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-2xl border border-line bg-surface p-5 transition-colors hover:bg-sand/50"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
              {stat.label}
            </p>
            <p className="mt-2 font-serif text-[32px] font-medium tabular-nums text-espresso">
              {stat.value}
            </p>
          </Link>
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-[24px] font-medium text-espresso">
            Latest Orders
          </h2>
          <Link
            href="/admin/orders"
            className="text-[13px] font-medium text-terracotta-dark underline underline-offset-4"
          >
            Manage all orders
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center text-[15px] text-muted">
            No orders yet. Orders placed via checkout will appear here.
          </div>
        ) : (
          <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6"
              >
                <div>
                  <p className="font-medium text-espresso">
                    {order.orderNumber} · {order.customer?.name}
                  </p>
                  <p className="text-[13px] text-muted">
                    {order.items?.length || 0} items ·{" "}
                    <span className="capitalize">{order.status}</span>
                  </p>
                </div>
                <span className="font-semibold tabular-nums text-espresso">
                  {formatPrice(order.total, currencySymbol)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
