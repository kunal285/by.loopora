import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth-server";
import { getAdminDb } from "@/lib/firebase-admin";
import { getLocalOrders } from "@/lib/local-orders";
import { serializeFirestoreDoc } from "@/lib/utils";
import { getSiteSettings } from "@/lib/storefront-data";
import OrderTable from "@/components/admin/OrderTable";

export const dynamic = "force-dynamic";

function normalizeOrder(raw) {
  return {
    ...raw,
    order_id: raw.order_id || raw.orderNumber || raw.id,
    customer_name: raw.customer_name || raw.customer?.name || "",
    phone: raw.phone || raw.customer?.phone || "",
    email: raw.email || raw.customer?.email || "",
    shipping_address:
      raw.shipping_address ||
      [
        raw.customer?.address,
        raw.customer?.city,
        raw.customer?.state,
        raw.customer?.postalCode,
      ]
        .filter(Boolean)
        .join(", "),
    total_amount: Number(raw.total_amount ?? raw.total ?? 0),
    payment_method: raw.payment_method || "RAZORPAY",
    payment_status: raw.payment_status || raw.status || "PENDING",
    fulfillment_status: raw.fulfillment_status || "UNFULFILLED",
    admin_notes: raw.admin_notes || "",
    created_at: raw.created_at || raw.createdAt || "",
  };
}

export default async function AdminOrdersPage() {
  const user = await verifyAdminSession();
  if (!user) {
    redirect("/admin/login");
  }

  const db = getAdminDb();
  const settings = await getSiteSettings();

  let orders = [];
  let customOrders = [];

  if (db) {
    const [ordSnap, custSnap] = await Promise.all([
      db.collection("orders").orderBy("createdAt", "desc").limit(200).get(),
      db
        .collection("customOrders")
        .orderBy("createdAt", "desc")
        .limit(100)
        .get(),
    ]);
    orders = ordSnap.docs.map((doc) =>
      normalizeOrder(serializeFirestoreDoc(doc))
    );
    customOrders = custSnap.docs.map(serializeFirestoreDoc);
  } else {
    orders = getLocalOrders().map(normalizeOrder);
  }

  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
          Order Management
        </p>
        <h1 className="mt-1 font-serif text-[32px] font-medium text-espresso">
          Orders & Custom Requests
        </h1>
      </div>

      <OrderTable
        initialOrders={orders}
        initialCustomOrders={customOrders}
        currencySymbol={settings.currencySymbol || "₹"}
      />
    </div>
  );
}
