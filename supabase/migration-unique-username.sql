-- ==========================================================
-- UPDATE for a database you already set up. Run this ONCE in a NEW query
-- (Supabase > SQL Editor > New query > paste > Run).
-- It adds: unique usernames, and the "is this username free?" check.
-- ==========================================================

-- 1. Usernames must be unique, ignoring capital letters.
--    (If this line gives an error about duplicate values, two of your test accounts share a username.
--     Rename one first, e.g.:  update public.profiles set username = 'ehizzle2' where email = 'other@example.com';
--     then run this whole file again.)
create unique index if not exists profiles_username_unique on public.profiles (lower(username));

-- 2. The sign-up page asks this before submitting. It answers only true or false.
create or replace function public.username_available(name text)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select not exists (
    select 1 from public.profiles where lower(username) = lower(trim(name))
  );
$$;

revoke execute on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;

-- 3. Tidy the automatic profile creation so stray spaces in a username are ignored.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'username'), ''), split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$;
