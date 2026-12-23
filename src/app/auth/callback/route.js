import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// The address the confirmation email link sends people to: /auth/callback?code=...
// It swaps that one-time code for a real login, then sends the customer to the shop.
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (isSupabaseConfigured && code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Missing code, or the link was already used or expired.
  return NextResponse.redirect(new URL("/login", request.url));
}
