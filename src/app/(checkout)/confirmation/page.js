"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ORDER_KEY } from "@/context/CartContext";
import { formatPrice } from "@/lib/products";

export default function ConfirmationPage() {
  const [order, setOrder] = useState(null);
  const [checked, setChecked] = useState(false); // true once we've looked for the saved order

  useEffect(() => {
    try {
      setOrder(JSON.parse(localStorage.getItem(ORDER_KEY)));
    } catch {
      setOrder(null);
    }
    setChecked(true);
  }, []);

  if (!checked) return <main className="page" />;

  if (!order) {
    return (
      <main className="page">
        <h1 className="page-title">No recent order</h1>
        <p className="empty-note">
          We couldn&apos;t find an order in this browser. <Link href="/" className="text-link">Go back to the shop</Link>.
        </p>
      </main>
    );
  }

  // React shows text as plain text by default, so nothing a customer types can run as code.
  const firstName = order.customer.name.split(" ")[0];

  return (
    <main className="page">
      <h1 className="page-title">Thank you, {firstName}</h1>
      <p className="order-number">Order number: <strong>{order.number}</strong></p>

      <div className="demo-note">
        <strong>This was a demo order.</strong> No payment was taken and nothing will be delivered.
      </div>

      <div className="confirmation-grid">
        <section className="order-summary">
          <h2>Items</h2>
          <ul className="summary-list">
            {order.items.map((item) => (
              <li key={`${item.id}-${item.size}`}>
                <span>{item.name}, {item.colour}, size {item.size} × {item.quantity}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <ul className="summary-list summary-totals">
            <li><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></li>
            <li><span>Delivery</span><span>{formatPrice(order.delivery.fee)}</span></li>
            <li className="summary-total"><span>Total</span><span>{formatPrice(order.total)}</span></li>
          </ul>
        </section>

        <section className="order-summary">
          <h2>Delivering to</h2>
          <p>{order.delivery.address}</p>
          <p>{order.delivery.area}, Lagos</p>
          <h2 className="second-heading">Contact</h2>
          <p>{order.customer.name}</p>
          <p>{order.customer.email}</p>
          <p>{order.customer.phone}</p>
        </section>
      </div>

      <Link href="/" className="button button-red">Continue shopping</Link>
    </main>
  );
}
