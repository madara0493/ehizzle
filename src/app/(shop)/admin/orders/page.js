import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getStaffContext } from "@/lib/supabase/roles";
import { formatPrice } from "@/lib/products";
import SupabaseSetupNote from "@/components/SupabaseSetupNote";
import NoAccess from "@/components/NoAccess";

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  if (!isSupabaseConfigured) {
    return (
      <main className="page">
        <h1 className="page-title">Orders</h1>
        <SupabaseSetupNote />
      </main>
    );
  }

  const { supabase, role } = await getStaffContext();
  if (!["staff", "admin"].includes(role)) return <NoAccess />;

  // The database's own rules decide what this person may read (see migration-orders.sql).
  const { data: orders, error } = await supabase
    .from("orders")
    .select("number, created_at, customer_name, area, total, status")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <main className="page">
      <Link href="/admin" className="back-link">&larr; Admin</Link>
      <h1 className="page-title">Orders</h1>

      {error ? (
        <p className="form-error" role="alert">Couldn&apos;t load orders: {error.message}</p>
      ) : orders.length === 0 ? (
        <p className="empty-note">No orders yet. Place a test order on the shop and it will appear here.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Order</th><th>Placed</th><th>Customer</th><th>Area</th><th>Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.number}>
                  <td><Link href={`/admin/orders/${order.number}`} className="text-link">{order.number}</Link></td>
                  <td>
                    {new Date(order.created_at).toLocaleString("en-NG", {
                      dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos",
                    })}
                  </td>
                  <td>{order.customer_name}</td>
                  <td>{order.area}</td>
                  <td>{formatPrice(order.total)}</td>
                  <td><span className={`status status-${order.status}`}>{order.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
