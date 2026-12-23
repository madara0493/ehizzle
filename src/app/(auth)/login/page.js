"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import SupabaseSetupNote from "@/components/SupabaseSetupNote";
import PasswordField from "@/components/PasswordField";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    const form = new FormData(event.currentTarget);
    const { error: signInError } = await createClient().auth.signInWithPassword({
      email: form.get("email").trim(),
      password: form.get("password"),
    });

    setBusy(false);
    if (signInError) {
      // Same message for a wrong email or a wrong password, so nobody can use this form to find out who has an account.
      if (signInError.message === "Invalid login credentials") {
        setError("Incorrect email or password.");
      } else if (signInError.message === "Email not confirmed") {
        setError("Please confirm your email first. Open the link we sent you, then log in.");
      } else {
        setError(signInError.message);
      }
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="page auth-page">
      <h1 className="page-title">Log in</h1>

      {!isSupabaseConfigured ? (
        <SupabaseSetupNote />
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name="email" autoComplete="email" required />
          </div>
          <PasswordField id="password" name="password" label="Password" autoComplete="current-password" />

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="button button-red" disabled={busy}>
            {busy ? "Logging in..." : "Log in"}
          </button>
          <p className="auth-switch">New here? <Link href="/signup" className="text-link">Create an account</Link></p>
        </form>
      )}
    </main>
  );
}
