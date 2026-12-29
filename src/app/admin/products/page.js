import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth-server";
import { getAdminDb } from "@/lib/firebase-admin";
import { serializeFirestoreDoc } from "@/lib/utils";
import { getSiteSettings } from "@/lib/storefront-data";
import { SectionBlockSkeleton } from "@/components/ui/Skeleton";

const ProductsManager = dynamic(
  () => import("@/components/admin/ProductsManager"),
  { loading: () => <SectionBlockSkeleton heightClass="h-96" /> }
);

export default async function AdminProductsPage() {
  const user = await verifyAdminSession();
  if (!user) {
    redirect("/admin/login");
  }

  const db = getAdminDb();
  const settings = await getSiteSettings();

  let products = [];
  let categories = [];

  if (db) {
    const [prodSnap, catSnap] = await Promise.all([
      db.collection("products").get(),
      db.collection("categories").get(),
    ]);

    products = prodSnap.docs
      .map(serializeFirestoreDoc)
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

    categories = catSnap.docs
      .map(serializeFirestoreDoc)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
          Inventory
        </p>
        <h1 className="mt-1 font-serif text-[32px] font-medium text-espresso">
          Products & Collections
        </h1>
      </div>

      <ProductsManager
        initialProducts={products}
        initialCategories={categories}
        currencySymbol={settings.currencySymbol || "₹"}
      />
    </div>
  );
}
