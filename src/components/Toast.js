"use client";

import { useCart } from "@/context/CartContext";

// The short notice at the bottom of the screen. It never blocks clicks (see .toast in globals.css).
export default function Toast() {
  const { toast } = useCart();
  return (
    <div className={toast.visible ? "toast show" : "toast"} role="status" aria-live="polite">
      {toast.message}
    </div>
  );
}
