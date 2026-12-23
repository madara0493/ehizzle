"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart, ORDER_KEY } from "@/context/CartContext";
import { AREA_GROUPS, getDeliveryFee } from "@/lib/areas";
import { formatPrice } from "@/lib/products";

export default function CheckoutPage() {
  const { cart, loaded, subtotal, clearCart } = useCart();
  const router = useRouter();
  const [area, setArea] = useState("");      // the chosen Lagos area
  const [placing, setPlacing] = useState(false); // true while the demo order is "processing"

  const fee = getDeliveryFee(area); // null until an area is chosen

  function handleSubmit(event) {
    event.preventDefault(); // the browser has already checked the required fields
    const data = new FormData(event.currentTarget);

    const order = {
      number: "EHZ-" + Date.now().toString().slice(-6),
      placedAt: new Date().toISOString(),
      customer: { name: data.get("name").trim(), email: data.get("email").trim(), phone: data.get("phone").trim() },
      delivery: { address: data.get("address").trim(), area, fee },
      items: cart,
      subtotal,
      total: subtotal + fee,
    };

    // Pretend to process a payment for a moment, so the demo feels real.
    setPlacing(true);
    setTimeout(() => {
      try {
        localStorage.setItem(ORDER_KEY, JSON.stringify(order));
      } catch {
        /* the confirmation page will say it couldn't find the order */
      }
      clearCart();
      router.push("/confirmation");
    }, 1200);
  }

  // Wait until the saved cart has been read, so we don't flash "empty cart" by mistake.
  if (!loaded) return <main className="page" />;

  if (cart.length === 0 && !placing) {
    return (
      <main className="page">
        <h1 className="page-title">Checkout</h1>
        <p className="empty-note">
          Your cart is empty. <Link href="/" className="text-link">Go back to the shop</Link> and add something first.
        </p>
      </main>
    );
  }

  return (
    <main className="page">
      <h1 className="page-title">Checkout</h1>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <fieldset>
            <legend>Your details</legend>
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input type="text" id="name" name="name" autoComplete="name" required />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" autoComplete="email" required />
            </div>
            <div className="field">
              <label htmlFor="phone">Phone number</label>
              <input
                type="tel" id="phone" name="phone" autoComplete="tel" required
                pattern="(\+234|0)[789][01][0-9]{8}" title="Example: 08012345678" placeholder="08012345678"
              />
            </div>
          </fieldset>

          <fieldset>
            <legend>Delivery in Lagos</legend>
            <div className="field">
              <label htmlFor="address">Street address</label>
              <textarea id="address" name="address" rows={3} autoComplete="street-address" required />
            </div>
            <div className="field">
              <label htmlFor="area">Area</label>
              <select id="area" name="area" required value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="">Choose your area</option>
                {AREA_GROUPS.map((group) => (
                  <optgroup label={group.label} key={group.label}>
                    {group.areas.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </fieldset>

          <div className="demo-note">
            <strong>Demo checkout.</strong> No payment is taken and nothing is delivered. Your details stay in this browser only.
          </div>

          <button type="submit" className="button button-red" disabled={placing}>
            {placing ? "Placing your order..." : "Place demo order"}
          </button>
        </form>

        <aside className="order-summary" aria-labelledby="summary-title">
          <h2 id="summary-title">Order summary</h2>
          <ul className="summary-list">
            {cart.map((item) => (
              <li key={`${item.id}-${item.size}`}>
                <span>{item.name}, {item.colour}, size {item.size} × {item.quantity}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <ul className="summary-list summary-totals">
            <li><span>Subtotal</span><span>{formatPrice(subtotal)}</span></li>
            <li><span>Delivery</span><span>{fee === null ? "Choose an area" : formatPrice(fee)}</span></li>
            <li className="summary-total"><span>Total</span><span>{formatPrice(subtotal + (fee ?? 0))}</span></li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
