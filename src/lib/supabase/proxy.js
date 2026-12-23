import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// Runs on every request. Its one job: keep the customer's login fresh.
// (Adapted from Supabase's Next.js guide. Unlike their example, it does NOT force
// everyone to log in, because anyone may browse the shop.)
export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({ request });

  // No Supabase settings yet? Let the request through untouched.
  if (!isSupabaseConfigured) return supabaseResponse;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
          Object.entries(headers).forEach(([key, value]) => supabaseResponse.headers.set(key, value));
        },
      },
    }
  );

  // Do not put code between createServerClient and getClaims. It checks and refreshes the login.
  await supabase.auth.getClaims();

  return supabaseResponse;
}
