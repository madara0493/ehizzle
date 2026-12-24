import { createClient } from "@supabase/supabase-js";

// A Supabase connection with FULL power, using the SECRET key.
// It may only be used in server code (like src/app/api/orders/route.js), never in a component.
// The key lives in .env.local / Vercel as SUPABASE_SECRET_KEY, with no NEXT_PUBLIC_ in front,
// which is what keeps it out of the browser.
// Returns null if the key isn't set up yet.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) return null;
  return createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
