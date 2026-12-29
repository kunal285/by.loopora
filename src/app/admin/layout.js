import { verifyAdminSession } from "@/lib/auth-server";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  const user = await verifyAdminSession();

  // /admin/login renders without the admin sidebar; protected pages
  // independently verify `verifyAdminSession()` and redirect if needed.
  if (!user) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream text-espresso lg:flex-row">
      <AdminSidebar userEmail={user.email} />
      <main className="flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}
