import Link from "next/link";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getStaffContext } from "@/lib/supabase/roles";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ORDER_STATUSES } from "@/lib/orderStatus";
import { formatPrice } from "@/lib/products";
import NoAccess from "@/components/NoAccess";

export const metadata = { title: "Order" };

// A "server action": this function runs on the server when the status form is submitted.
// It checks the person's role again, because anyone could try to call it.
async function updateStatus(formData) {
  "use server";
  const { supabase, role } = await getStaffContext();
  if (!["staff", "admin"].includes(role)) return;

  const number = String(formData.get("number"));
  const status = String(formData.get("status"));
  if (!ORDER_STATUSES.includes(status)) return;

  await supabase.from("orders").update({ status }).eq("number", number);
  revalidatePath(`/admin/orders/${number}`);
  revalidatePath("/admin/orders");
}

export default async function OrderDetailPage({ params }) {
  if (!isSupabaseConfigured) notFound();
  const { number } = await params;

  const { supabase, role } = await getStaffContext();
  if (!["staff", "admin"].includes(role)) return <NoAccess />;

  const { data: order } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("number", number)
    .maybeSingle();
  if (!order) notFound();

  return (
    <main className="page">
      <Link href="/admin/orders" className="back-link">&larr; Orders</Link>
      <h1 className="page-title">Order {order.number}</h1>
      <p className="order-number">
        Placed{" "}
        {new Date(order.created_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" })}
      </p>

      <form action={updateStatus} className="status-form">
        <input type="hidden" name="number" value={order.number} />
        <label htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={order.status} className="size-select">
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <button type="submit" className="button button-red">Update status</button>
      </form>

      <div className="confirmation-grid">
        <section className="order-summary">
          <h2>Items</h2>
          <ul className="summary-list">
            {order.order_items.map((item) => (
              <li key={item.id}>
                <span>{item.name}, {item.colour}, size {item.size} × {item.quantity}</span>
                <span>{formatPrice(item.unit_price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <ul className="summary-list summary-totals">
            <li><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></li>
            <li><span>Delivery</span><span>{formatPrice(order.delivery_fee)}</span></li>
            <li className="summary-total"><span>Total</span><span>{formatPrice(order.total)}</span></li>
          </ul>
        </section>

        <section className="order-summary">
          <h2>Deliver to</h2>
          <p>{order.address}</p>
          <p>{order.area}, Lagos</p>
          <h2 className="second-heading">Customer</h2>
          <p>{order.customer_name}</p>
          <p>{order.customer_email}</p>
          <p>{order.customer_phone}</p>
        </section>
      </div>
    </main>
  );
}
