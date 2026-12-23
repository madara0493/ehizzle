"use client";

// ==========================================================
// CartContext.js: the cart, the cart panel and the notice, shared by every page.
// "Context" is React's way of making data available to any component
// without passing it down by hand.
// "use client" at the top means this runs in the browser (it needs localStorage).
// ==========================================================

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getProduct } from "@/lib/products";

const CART_KEY = "ehizzle-cart";
export const ORDER_KEY = "ehizzle-last-order";

const CartContext = createContext(null);

// The same product in a different size is a separate line, so the key has both.
const itemKey = (item) => `${item.id}-${item.size}`;

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [loaded, setLoaded] = useState(false); // true once the saved cart has been read
  const [isOpen, setIsOpen] = useState(false); // is the cart panel open?
  const [toast, setToast] = useState({ message: "", visible: false });
  const toastTimer = useRef(null);

  // Load the saved cart once, when the page first opens in the browser.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      const fresh = saved
        .map((item) => {
          const product = getProduct(item.id);
          return product ? { ...item, price: product.price } : null; // use today's price
        })
        .filter(Boolean); // drop items whose product no longer exists
      setCart(fresh);
    } catch {
      /* a broken saved cart is ignored */
    }
    setLoaded(true);
  }, []);

  // Save the cart whenever it changes (but only after the first load).
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* nothing to do */
    }
  }, [cart, loaded]);

  function addToCart(product, size) {
    setCart((current) => {
      const key = `${product.id}-${size}`;
      const existing = current.find((item) => itemKey(item) === key);
      if (existing) {
        return current.map((item) =>
          itemKey(item) === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...current,
        { id: product.id, name: product.name, colour: product.colour, price: product.price, image: product.image, size, quantity: 1 },
      ];
    });
  }

  function changeQuantity(key, change) {
    setCart((current) =>
      current
        .map((item) => (itemKey(item) === key ? { ...item, quantity: item.quantity + change } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(key) {
    setCart((current) => current.filter((item) => itemKey(item) !== key));
  }

  function clearCart() {
    setCart([]);
  }

  // The notice: show a message, then hide it after 3 seconds.
  function showToast(message) {
    setToast({ message, visible: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3000);
  }

  // useCallback keeps these two functions the same between renders, so components
  // that depend on them don't think something changed every time.
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const value = {
    cart, loaded, itemCount, subtotal, itemKey,
    addToCart, changeQuantity, removeItem, clearCart,
    isOpen, openCart, closeCart,
    toast, showToast,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// A shortcut so any component can write: const { cart } = useCart();
export function useCart() {
  return useContext(CartContext);
}
