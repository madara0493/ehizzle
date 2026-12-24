import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Used by the admin pages. Finds out who is logged in and what their role is.
// Not logged in? Sends them to the login page.
// The role comes from the database, so it can't be faked from the browser.
export async function getStaffContext() {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, username")
    .eq("id", data.claims.sub)
    .maybeSingle();

  return { supabase, role: profile?.role ?? "customer", username: profile?.username ?? "" };
}
