-- ==========================================================
-- EHIZZLE database setup. Run this ONCE in Supabase:
-- Dashboard > SQL Editor > New query > paste everything > Run.
-- ==========================================================

-- 1. A "profiles" table: one row per customer, holding the public facts about them.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  email text not null,
  role text not null default 'customer' check (role in ('customer', 'staff', 'ceo', 'admin')),
  created_at timestamptz not null default now()
);

-- Usernames must be unique, ignoring capital letters ("Ehizzle" and "ehizzle" count as the same).
create unique index profiles_username_unique on public.profiles (lower(username));

-- 2. Row Level Security: by default NOBODY can read the table...
alter table public.profiles enable row level security;

-- ...except a logged-in customer reading their OWN row.
create policy "Customers can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- 3. When someone signs up, automatically create their profile.
--    The username comes from the sign-up form.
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

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. THE CEO LIST. This function can return ONLY username, email and sign-up date.
--    Phone numbers, addresses, passwords and orders are not in it, so they can never leak through it.
--    It only answers if the person asking has the role 'ceo' or 'admin'.
create or replace function public.get_new_users()
returns table (username text, email text, created_at timestamptz)
language sql
stable
security definer set search_path = ''
as $$
  select p.username, p.email, p.created_at
  from public.profiles p
  where exists (
    select 1 from public.profiles me
    where me.id = (select auth.uid()) and me.role in ('ceo', 'admin')
  )
  order by p.created_at desc;
$$;

revoke execute on function public.get_new_users() from public, anon;
grant execute on function public.get_new_users() to authenticated;

-- 5. Lets the sign-up page ask "is this username free?" before the customer submits.
--    It answers only true or false and reveals nothing else.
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

-- 6. AFTER you sign up on your site, make your own account the CEO by running this
--    (replace the email with the one you signed up with):
--
--    update public.profiles set role = 'ceo' where email = 'you@example.com';
