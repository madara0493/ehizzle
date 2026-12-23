"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/products";

// The cart panel that slides in from the right.
export default function CartDrawer() {
  const { cart, subtotal, isOpen, closeCart, changeQuantity, removeItem, itemKey } = useCart();
  const router = useRouter();
  const closeRef = useRef(null);

  // When the panel opens: stop the page scrolling behind it, move focus into it,
  // and let Escape close it. When it closes: put focus back on the Cart button.
  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add("no-scroll");
    closeRef.current?.focus();
    function onKey(event) {
      if (event.key === "Escape") closeCart();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("no-scroll");
      document.removeEventListener("keydown", onKey);
      document.getElementById("cart-button")?.focus();
    };
  }, [isOpen, closeCart]);

  function goToCheckout() {
    closeCart();
    router.push("/checkout");
  }

  return (
    <>
      <div className={isOpen ? "cart-overlay open" : "cart-overlay"} onClick={closeCart} />
      <aside
        className={isOpen ? "cart-drawer open" : "cart-drawer"}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        aria-hidden={!isOpen}
      >
        <div className="cart-header">
          <h2 id="cart-title">Your cart</h2>
          <button type="button" ref={closeRef} className="close-button" onClick={closeCart}>Close</button>
        </div>

        {cart.length === 0 && (
          <p className="cart-empty">Your cart is empty. Add a shirt or joggers to get started.</p>
        )}

        <ul className="cart-items">
          {cart.map((item) => {
            const key = itemKey(item);
            return (
              <li className="cart-item" key={key}>
                <Image src={item.image} alt="" width={160} height={200} className="cart-item-image" />
                <div className="cart-item-details">
                  <h3>{item.name}</h3>
                  <p className="colour">{item.colour}, size {item.size}</p>
                  <p className="price">{formatPrice(item.price)}</p>
                  <div className="quantity">
                    <button type="button" aria-label="One less" onClick={() => changeQuantity(key, -1)}>−</button>
                    <span aria-label="Quantity">{item.quantity}</span>
                    <button type="button" aria-label="One more" onClick={() => changeQuantity(key, 1)}>+</button>
                    <button type="button" className="remove" onClick={() => removeItem(key)}>Remove</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {cart.length > 0 && (
          <div className="cart-footer">
            <p className="cart-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></p>
            <p className="cart-note">The delivery fee for your Lagos area is added at checkout.</p>
            <button type="button" className="button button-red" onClick={goToCheckout}>Checkout</button>
          </div>
        )}
      </aside>
    </>
  );
}
