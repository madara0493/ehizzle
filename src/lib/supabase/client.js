import { createBrowserClient } from "@supabase/ssr";

// Use this in components that say "use client" (code that runs in the browser).
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}
