import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getStaffContext } from "@/lib/supabase/roles";
import SupabaseSetupNote from "@/components/SupabaseSetupNote";
import NoAccess from "@/components/NoAccess";

export const metadata = { title: "Admin" };

// The admin home page (address: /admin). Each person sees only the tools their role allows.
export default async function AdminHome() {
  if (!isSupabaseConfigured) {
    return (
      <main className="page">
        <h1 className="page-title">Admin</h1>
        <SupabaseSetupNote />
      </main>
    );
  }

  const { role } = await getStaffContext();
  const canSeeCustomers = ["ceo", "admin"].includes(role);
  const canSeeOrders = ["staff", "admin"].includes(role);
  if (!canSeeCustomers && !canSeeOrders) return <NoAccess />;

  return (
    <main className="page">
      <h1 className="page-title">Admin</h1>
      <div className="admin-cards">
        {canSeeOrders && (
          <Link href="/admin/orders" className="admin-card">
            <h2>Orders</h2>
            <p>See new orders and update their status.</p>
          </Link>
        )}
        {canSeeCustomers && (
          <Link href="/admin/customers" className="admin-card">
            <h2>New customers</h2>
            <p>Usernames and emails of people who signed up.</p>
          </Link>
        )}
      </div>
    </main>
  );
}
