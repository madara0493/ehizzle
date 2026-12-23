"use client";

import { useRef, useState } from "react";
import { SIZES } from "@/lib/products";
import { useCart } from "@/context/CartContext";

// The size picker and Add to cart button. Used on product cards AND on the product page.
export default function AddToCart({ product }) {
  const { addToCart, showToast } = useCart();
  const [size, setSize] = useState(""); // "state" is a value React remembers and re-draws on change
  const selectRef = useRef(null);

  function handleAdd() {
    if (size === "") {
      showToast("Please choose a size first.");
      selectRef.current.focus();
      return;
    }
    addToCart(product, size);
    showToast(`${product.name} (${product.colour}, size ${size}) added to your cart.`);
  }

  return (
    <>
      <label className="size-field">
        <span>Size</span>
        <select ref={selectRef} className="size-select" value={size} onChange={(e) => setSize(e.target.value)}>
          <option value="">Choose size</option>
          {SIZES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
      <button type="button" className="button button-red add-to-cart" onClick={handleAdd}>
        Add to cart
      </button>
    </>
  );
}
