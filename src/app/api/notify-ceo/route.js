import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

// ==========================================================
// /api/notify-ceo
// Supabase calls this address every time a new row is added to the "profiles" table
// (that is, every time someone signs up). We then email the CEO.
//
// PRIVACY RULE: the email contains ONLY the username and email. Those two fields are
// picked out by name below, so nothing else from the database can end up in the email.
// ==========================================================

// Compares two texts without leaking timing clues. Used to check the secret password.
function secretsMatch(received, expected) {
  const a = Buffer.from(received || "");
  const b = Buffer.from(expected || "");
  return a.length === b.length && timingSafeEqual(a, b);
}

// Turns characters like < and > into harmless text, so a username can never inject code into the email.
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request) {
  const { WEBHOOK_SECRET, RESEND_API_KEY, CEO_EMAIL } = process.env;

  // Not set up yet? Refuse, rather than accept requests from anyone.
  if (!WEBHOOK_SECRET || !RESEND_API_KEY || !CEO_EMAIL) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  // 1. Is this really Supabase? Only a caller who knows the secret may continue.
  const authorization = request.headers.get("authorization") || "";
  if (!secretsMatch(authorization, `Bearer ${WEBHOOK_SECRET}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Read what Supabase sent.
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // 3. Only act on a new row in the profiles table. Ignore anything else.
  if (payload?.type !== "INSERT" || payload?.table !== "profiles" || !payload?.record) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  // 4. Take ONLY username and email. Nothing else is used.
  const username = String(payload.record.username ?? "");
  const email = String(payload.record.email ?? "");

  // 5. Send the email through Resend.
  const response = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Ehizzle <onboarding@resend.dev>",
      to: [CEO_EMAIL],
      subject: `New Ehizzle customer: ${username}`,
      text: `A new customer signed up on Ehizzle.\n\nUsername: ${username}\nEmail: ${email}`,
      html: `<p>A new customer signed up on Ehizzle.</p><p><strong>Username:</strong> ${escapeHtml(username)}<br><strong>Email:</strong> ${escapeHtml(email)}</p>`,
    }),
  }).catch(() => null);

  if (!response || !response.ok) {
    // Log the status for debugging, but never the keys or the customer's details.
    console.error("CEO email failed. Resend status:", response ? response.status : "no response");
    return NextResponse.json({ error: "Email failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
