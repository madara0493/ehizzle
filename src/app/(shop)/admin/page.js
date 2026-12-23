import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import SupabaseSetupNote from "@/components/SupabaseSetupNote";

export const metadata = { title: "New customers" };

// The CEO page (address: /admin). It runs on the server, so the checks below
// happen before any customer data is sent to the browser.
export default async function AdminPage() {
  if (!isSupabaseConfigured) {
    return (
      <main className="page">
        <h1 className="page-title">New customers</h1>
        <SupabaseSetupNote />
      </main>
    );
  }

  const supabase = await createClient();

  // 1. Is anyone logged in? (getClaims checks the login is genuine.)
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  // 2. Is this person the CEO or an admin? The database answers, not the browser.
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.claims.sub).maybeSingle();
  if (!profile || !["ceo", "admin"].includes(profile.role)) {
    return (
      <main className="page">
        <h1 className="page-title">No access</h1>
        <p className="empty-note">This page is for Ehizzle&apos;s head personnel only. <Link href="/" className="text-link">Back to the shop</Link>.</p>
      </main>
    );
  }

  // 3. Ask the database for the new-customer list. It returns ONLY username, email and sign-up date.
  const { data: users, error } = await supabase.rpc("get_new_users");

  return (
    <main className="page">
      <h1 className="page-title">New customers</h1>
      <p className="empty-note">Only each customer&apos;s username and email are shown here, by design.</p>

      {error ? (
        <p className="form-error" role="alert">Couldn&apos;t load the list: {error.message}</p>
      ) : users.length === 0 ? (
        <p className="empty-note">No customers have signed up yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Username</th><th>Email</th><th>Signed up</th></tr>
            </thead>
            <tbody>
              {users.map((person) => (
                <tr key={person.email}>
                  <td>{person.username}</td>
                  <td>{person.email}</td>
                  <td>
                    {new Date(person.created_at).toLocaleString("en-NG", {
                      dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
