// True only when both Supabase settings exist in .env.local.
// While they are missing, the shop still works and login pages explain what to do.
export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);
