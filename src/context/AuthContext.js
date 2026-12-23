"use client";

// ==========================================================
// AuthContext.js: who is logged in, available to every component.
// Same idea as CartContext: wrap the app once, then call useAuth() anywhere.
// ==========================================================

import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // the logged-in person, or null
  const [profile, setProfile] = useState(null); // their username and role from the database
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();

    async function loadProfile(currentUser) {
      if (!currentUser) {
        setProfile(null);
        return;
      }
      const { data } = await supabase.from("profiles").select("username, role").eq("id", currentUser.id).maybeSingle();
      setProfile(data);
    }

    // Who is logged in right now?
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      loadProfile(data.user);
      setLoading(false);
    });

    // Update whenever someone logs in or out.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      // setTimeout avoids a known Supabase freeze: don't make other Supabase calls directly inside this callback.
      setTimeout(() => loadProfile(nextUser), 0);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function signOut() {
    await createClient().auth.signOut();
    setUser(null);
    setProfile(null);
  }

  return <AuthContext.Provider value={{ user, profile, loading, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
