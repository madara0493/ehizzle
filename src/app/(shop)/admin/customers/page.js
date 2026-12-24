import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getStaffContext } from "@/lib/supabase/roles";
import SupabaseSetupNote from "@/components/SupabaseSetupNote";
import NoAccess from "@/components/NoAccess";

export const metadata = { title: "New customers" };

// The CEO page (address: /admin/customers). Runs on the server, so the checks below
// happen before any customer data is sent to the browser.
export default async function CustomersPage() {
  if (!isSupabaseConfigured) {
    return (
      <main className="page">
        <h1 className="page-title">New customers</h1>
        <SupabaseSetupNote />
      </main>
    );
  }

  const { supabase, role } = await getStaffContext();
  if (!["ceo", "admin"].includes(role)) return <NoAccess />;

  // The database function returns ONLY username, email and sign-up date.
  const { data: users, error } = await supabase.rpc("get_new_users");

  return (
    <main className="page">
      <Link href="/admin" className="back-link">&larr; Admin</Link>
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
