import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getProduct, SIZES } from "@/lib/products";
import { getDeliveryFee } from "@/lib/areas";

// ==========================================================
// POST /api/orders: saves an order.
// The browser sends WHAT was ordered (product ids, sizes, quantities) and the customer's details.
// It never sends prices. This code looks every price up itself and does the sums,
// so nobody can pay less by editing the page in their browser.
// ==========================================================

const PHONE = /^(\+234|0)[789][01][0-9]{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const bad = (message) => NextResponse.json({ error: message }, { status: 400 });

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid request.");
  }

  // --- 1. Check the customer's details ---
  const name = clean(body?.customer?.name, 100);
  const email = clean(body?.customer?.email, 150);
  const phone = clean(body?.customer?.phone, 20);
  const address = clean(body?.delivery?.address, 300);
  const area = clean(body?.delivery?.area, 60);

  if (name.length < 2) return bad("Please enter your full name.");
  if (!EMAIL.test(email)) return bad("Please enter a valid email.");
  if (!PHONE.test(phone)) return bad("Please enter a valid Nigerian phone number.");
  if (address.length < 5) return bad("Please enter your street address.");

  const fee = getDeliveryFee(area);
  if (fee === null) return bad("Please choose a delivery area in Lagos.");

  // --- 2. Check the items, and price them from OUR list, not the browser's ---
  const rawItems = Array.isArray(body?.items) ? body.items : [];
  if (rawItems.length === 0 || rawItems.length > 20) return bad("Your cart is empty or too large.");

  const items = [];
  for (const raw of rawItems) {
    const product = getProduct(raw?.id);
    const quantity = raw?.quantity;
    if (!product) return bad("One of the items is no longer available.");
    if (!SIZES.includes(raw?.size)) return bad("Please choose a valid size.");
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return bad("Invalid quantity.");

    items.push({
      product_id: product.id,
      name: product.name,
      colour: product.colour,
      size: raw.size,
      unit_price: product.price,
      quantity,
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  const total = subtotal + fee;

  // --- 3. Is the database connected for orders? If not, tell the page so it can run as a plain demo. ---
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "Orders are not connected yet." }, { status: 503 });

  // --- 4. If the customer is logged in, link the order to their account ---
  let userId = null;
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getClaims();
      userId = data?.claims?.sub ?? null;
    } catch {
      userId = null; // treat as a guest order
    }
  }

  // --- 5. Save it. Order numbers are random; if one is already taken, try a new one. ---
  let number = null;
  for (let attempt = 0; attempt < 3 && !number; attempt++) {
    const candidate = "EHZ-" + randomInt(100000, 1000000);
    const { error } = await admin.rpc("create_order", {
      p_order: {
        number: candidate,
        user_id: userId,
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        address,
        area,
        subtotal,
        delivery_fee: fee,
        total,
      },
      p_items: items,
    });

    if (!error) {
      number = candidate;
    } else if (error.code !== "23505") {
      console.error("Saving order failed:", error.code, error.message); // never log customer details
      return NextResponse.json({ error: "We couldn't save your order. Please try again." }, { status: 500 });
    }
  }
  if (!number) return NextResponse.json({ error: "Please try again." }, { status: 500 });

  // --- 6. Send back the finished order, with the server's numbers, for the confirmation page ---
  return NextResponse.json({
    order: {
      number,
      placedAt: new Date().toISOString(),
      customer: { name, email, phone },
      delivery: { address, area, fee },
      items: items.map((i) => ({
        id: i.product_id, name: i.name, colour: i.colour, size: i.size, price: i.unit_price, quantity: i.quantity,
      })),
      subtotal,
      total,
    },
  });
}
