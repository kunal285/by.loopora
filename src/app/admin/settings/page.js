import nextDynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth-server";
import { getSiteSettings } from "@/lib/storefront-data";
import { SectionBlockSkeleton } from "@/components/ui/Skeleton";

export const dynamic = "force-dynamic";

const SettingsForm = nextDynamic(
  () => import("@/components/admin/SettingsForm"),
  { loading: () => <SectionBlockSkeleton heightClass="h-96" /> }
);

export default async function AdminSettingsPage() {
  const user = await verifyAdminSession();
  if (!user) {
    redirect("/admin/login");
  }

  const settings = await getSiteSettings();

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
          Storefront Configuration
        </p>
        <h1 className="mt-1 font-serif text-[32px] font-medium text-espresso">
          Site Settings
        </h1>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  );
}
