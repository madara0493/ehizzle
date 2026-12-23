// Shown instead of login forms until the two Supabase settings are added to .env.local.
export default function SupabaseSetupNote() {
  return (
    <div className="demo-note">
      <strong>Supabase isn&apos;t connected yet.</strong> Copy <code>.env.local.example</code> to a new file called{" "}
      <code>.env.local</code>, paste in your project URL and publishable key, then stop and restart{" "}
      <code>npm run dev</code>.
    </div>
  );
}
