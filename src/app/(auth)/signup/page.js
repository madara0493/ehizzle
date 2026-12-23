"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import SupabaseSetupNote from "@/components/SupabaseSetupNote";
import PasswordField from "@/components/PasswordField";

const USERNAME_TAKEN = "That username is already taken. Please choose another.";
const USERNAME_SHAPE = /^[A-Za-z0-9_]{3,20}$/;

// Asks the database whether a username is free.
// Returns true (free), false (taken), or null (couldn't check, e.g. the SQL update hasn't been run yet).
async function checkUsername(username) {
  const { data, error } = await createClient().rpc("username_available", { name: username });
  return error ? null : data;
}

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // When the customer leaves the username box, check it straight away.
  async function handleUsernameBlur(event) {
    const username = event.target.value.trim();
    if (!USERNAME_SHAPE.test(username)) return; // the browser's own rules handle bad shapes
    if ((await checkUsername(username)) === false) setUsernameError(USERNAME_TAKEN);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    const form = new FormData(event.currentTarget);
    const username = form.get("username").trim();

    // Check again at submit time, in case someone took the name since the last check.
    if ((await checkUsername(username)) === false) {
      setUsernameError(USERNAME_TAKEN);
      setBusy(false);
      document.getElementById("username").focus();
      return;
    }

    // The username travels with the sign-up. A database trigger saves it into the profiles table.
    const { data, error: signUpError } = await createClient().auth.signUp({
      email: form.get("email").trim(),
      password: form.get("password"),
      options: {
        data: { username },
        // Where the link in the confirmation email should land (only used when email confirmation is on).
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setBusy(false);
    if (signUpError) {
      // The database refuses duplicate usernames. If two people grab the same name at the same moment,
      // the loser lands here, and Supabase reports it as a database error.
      if (signUpError.message.includes("Database error")) {
        setUsernameError(USERNAME_TAKEN);
        document.getElementById("username").focus();
      } else {
        setError(signUpError.message);
      }
      return;
    }

    if (data.session) {
      router.push("/");
      router.refresh(); // re-reads the login so the page knows who you are
    } else {
      // This happens when email confirmation is switched on in Supabase.
      setMessage("Account created. We sent a confirmation link to your email. Open it in this same browser to finish. Check your spam folder if it takes a few minutes.");
    }
  }

  return (
    <main className="page auth-page">
      <h1 className="page-title">Create account</h1>

      {!isSupabaseConfigured ? (
        <SupabaseSetupNote />
      ) : message ? (
        <p className="empty-note">{message} <Link href="/login" className="text-link">Already confirmed? Log in</Link></p>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="username">Username</label>
            <input
              type="text" id="username" name="username" autoComplete="username" required
              pattern="[A-Za-z0-9_]{3,20}" title="3 to 20 letters, numbers or underscores"
              onBlur={handleUsernameBlur}
              onChange={() => setUsernameError("")}
              aria-invalid={usernameError ? "true" : undefined}
              aria-describedby={usernameError ? "username-error" : undefined}
            />
            {usernameError && <p className="field-error" id="username-error" role="alert">{usernameError}</p>}
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name="email" autoComplete="email" required />
          </div>
          <PasswordField id="password" name="password" label="Password (at least 8 characters)" autoComplete="new-password" minLength={8} />

          <div className="demo-note">
            <strong>What we share.</strong> When you sign up, only your username and email are passed to
            Ehizzle&apos;s head personnel (the CEO). Nothing else is.
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="button button-red" disabled={busy}>
            {busy ? "Creating account..." : "Create account"}
          </button>
          <p className="auth-switch">Already have an account? <Link href="/login" className="text-link">Log in</Link></p>
        </form>
      )}
    </main>
  );
}
