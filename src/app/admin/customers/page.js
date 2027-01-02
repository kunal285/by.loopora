import Link from "next/link";
import { redirect } from "next/navigation";
import { MessageCircle, Users } from "lucide-react";
import { verifyAdminSession } from "@/lib/auth-server";
import { getAdminDb } from "@/lib/firebase-admin";
import { buildWhatsAppUrl, formatPrice, serializeFirestoreDoc } from "@/lib/utils";
import { getSiteSettings } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function AdminCustomersPage() {
  const user = await verifyAdminSession();
  if (!user) {
    redirect("/admin/login");
  }

  const db = getAdminDb();
  const settings = await getSiteSettings();
  const currencySymbol = settings.currencySymbol || "₹";

  let customers = [];
  let subscribers = [];
  if (db) {
    const [custSnap, newsSnap] = await Promise.all([
      db.collection("customers").orderBy("updatedAt", "desc").limit(200).get(),
      db
        .collection("newsletterSubscribers")
        .orderBy("subscribedAt", "desc")
        .limit(200)
        .get(),
    ]);
    customers = custSnap.docs.map(serializeFirestoreDoc);
    subscribers = newsSnap.docs.map(serializeFirestoreDoc);
  }

  return (
    <div className="max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
            CRM Directory
          </p>
          <h1 className="mt-1 font-serif text-[32px] font-medium text-espresso">
            Customers ({customers.length})
          </h1>
        </div>
        <Link
          href="/admin/orders"
          className="text-[13px] font-medium text-terracotta-dark underline underline-offset-4"
        >
          View all orders
        </Link>
      </div>

      {customers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface p-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sand text-espresso">
            <Users className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <p className="font-serif text-[22px] text-espresso">
            No customers yet
          </p>
          <p className="mt-1 max-w-sm text-[14px] text-muted">
            Customers are automatically synced here whenever an order or custom
            palette request is submitted.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-line bg-cream/60 text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Saved Shipping Address</th>
                <th className="px-4 py-3.5 text-right">Orders</th>
                <th className="px-4 py-3.5 text-right">Total Spent</th>
                <th className="px-4 py-3.5">Last Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((cust) => {
                const waUrl = cust.phone
                  ? buildWhatsAppUrl(
                      cust.phone,
                      `Hi ${cust.name || "there"}! Reaching out from @by.loopora.`
                    )
                  : "";
                return (
                  <tr
                    key={cust.id}
                    className="transition-colors hover:bg-cream/40"
                  >
                    <td className="px-4 py-3.5 font-medium text-espresso whitespace-nowrap">
                      {cust.name || "Unnamed"}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="space-y-0.5">
                        {cust.phone && (
                          <div className="flex items-center gap-2">
                            <span className="text-espresso">{cust.phone}</span>
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`WhatsApp ${cust.name || cust.phone}`}
                              className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2 py-0.5 text-[11px] font-medium text-sage-dark hover:opacity-85"
                            >
                              <MessageCircle
                                className="h-3 w-3"
                                strokeWidth={1.5}
                              />
                              Chat
                            </a>
                          </div>
                        )}
                        {cust.email && (
                          <p className="text-[12px] text-muted">{cust.email}</p>
                        )}
                      </div>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-[12px] text-muted">
                      {cust.shippingAddress || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium tabular-nums text-espresso">
                      {Number(cust.totalOrders) || 0}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-espresso">
                      {formatPrice(cust.totalSpent || 0, currencySymbol)}
                    </td>
                    <td className="px-4 py-3.5 text-muted whitespace-nowrap">
                      {formatDate(cust.lastOrderAt || cust.updatedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer Newsletter / Studio List Subscribers */}
      <section className="space-y-4 pt-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
            Footer Signups
          </p>
          <h2 className="mt-1 font-serif text-[26px] font-medium text-espresso">
            Newsletter Subscribers ({subscribers.length})
          </h2>
        </div>

        {subscribers.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center text-[14px] text-muted">
            No footer signups yet. Emails submitted in the storefront footer
            appear here automatically.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-line bg-cream/60 text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Subscribed On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {subscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-cream/40">
                    <td className="px-4 py-3 font-medium text-espresso">
                      <a
                        href={`mailto:${sub.email}`}
                        className="hover:text-terracotta-dark hover:underline"
                      >
                        {sub.email}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-muted whitespace-nowrap">
                      {formatDate(sub.subscribedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
