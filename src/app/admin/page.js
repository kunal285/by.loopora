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

  let paidRevenue = 0;
  let pendingOrders = 0;
  let newCustomCount = 0;
  let customerCount = 0;
  let recentOrders = [];

  if (db) {
    const [ordSnap, custReqSnap, customerSnap] = await Promise.all([
      db.collection("orders").orderBy("createdAt", "desc").limit(200).get(),
      db.collection("customOrders").get(),
      db.collection("customers").get(),
    ]);

    const allOrders = ordSnap.docs.map(serializeFirestoreDoc);
    recentOrders = allOrders.slice(0, 6);

    for (const o of allOrders) {
      const pStatus = o.payment_status || o.status || "";
      if (pStatus === "PAID" || pStatus === "COD_CONFIRMED") {
        paidRevenue += Number(o.total_amount ?? o.total ?? 0);
      } else if (pStatus === "PENDING" || pStatus === "WHATSAPP_PENDING" || pStatus === "pending") {
        pendingOrders += 1;
      }
    }

    newCustomCount = custReqSnap.docs.filter(
      (doc) => (doc.data()?.status || "new") === "new"
    ).length;
    customerCount = customerSnap.size;
  }

  const stats = [
    {
      label: "Paid Revenue",
      value: formatPrice(paidRevenue, currencySymbol),
      href: "/admin/orders",
    },
    { label: "Pending Orders", value: pendingOrders, href: "/admin/orders" },
    {
      label: "New Custom Requests",
      value: newCustomCount,
      href: "/admin/orders",
    },
    { label: "Total Customers", value: customerCount, href: "/admin/customers" },
  ];

  return (
    <div className="max-w-5xl space-y-10">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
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
            <p className="mt-2 font-serif text-[30px] font-medium tabular-nums text-espresso">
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
            No orders yet. Orders placed via Razorpay or WhatsApp checkout will
            appear here in real time.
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
                    #{order.order_id || order.orderNumber} ·{" "}
                    {order.customer_name || order.customer?.name}
                  </p>
                  <p className="text-[13px] text-muted">
                    {order.items?.length || 0} items ·{" "}
                    <span className="uppercase">
                      {order.payment_status || order.status}
                    </span>
                  </p>
                </div>
                <span className="font-semibold tabular-nums text-espresso">
                  {formatPrice(order.total_amount ?? order.total, currencySymbol)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
