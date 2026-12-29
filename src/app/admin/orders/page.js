import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth-server";
import { getAdminDb } from "@/lib/firebase-admin";
import { serializeFirestoreDoc } from "@/lib/utils";
import { getSiteSettings } from "@/lib/storefront-data";
import { SectionBlockSkeleton } from "@/components/ui/Skeleton";

const OrderTable = dynamic(() => import("@/components/admin/OrderTable"), {
  loading: () => <SectionBlockSkeleton heightClass="h-96" />,
});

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
      db.collection("orders").orderBy("createdAt", "desc").limit(100).get(),
      db
        .collection("customOrders")
        .orderBy("createdAt", "desc")
        .limit(100)
        .get(),
    ]);
    orders = ordSnap.docs.map(serializeFirestoreDoc);
    customOrders = custSnap.docs.map(serializeFirestoreDoc);
  }

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
          Fulfillment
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
