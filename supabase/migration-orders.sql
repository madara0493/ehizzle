-- ==========================================================
-- ORDERS. Run this ONCE in a NEW query (Supabase > SQL Editor > New query > paste > Run).
-- Adds: orders and order_items tables, the rules about who can see them,
-- and the function the website uses to save an order.
-- ==========================================================

-- 1. One row per order.
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,                       -- e.g. EHZ-483920, shown to the customer
  user_id uuid references auth.users (id) on delete set null,  -- empty for guest orders
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  address text not null,
  area text not null,
  subtotal integer not null,                         -- naira
  delivery_fee integer not null,
  total integer not null,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 2. One row per item in an order. The name and price are COPIED in, so an old
--    order stays correct even if you later change a product's price.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null,
  name text not null,
  colour text not null,
  size text not null,
  unit_price integer not null,
  quantity integer not null check (quantity > 0)
);

-- 3. Row Level Security: locked by default.
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- A logged-in customer can read their OWN orders.
create policy "Customers read their own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Customers read their own order items"
  on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = (select auth.uid())
  ));

-- Staff and admins can read ALL orders. (The CEO role is deliberately NOT included:
-- the CEO sees only usernames and emails, never addresses, phone numbers or orders.)
create policy "Staff read all orders"
  on public.orders for select to authenticated
  using (exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('staff', 'admin')
  ));

create policy "Staff read all order items"
  on public.order_items for select to authenticated
  using (exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('staff', 'admin')
  ));

-- Staff and admins can change an order's STATUS, and nothing else about it.
create policy "Staff update order status"
  on public.orders for update to authenticated
  using (exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('staff', 'admin')
  ))
  with check (exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('staff', 'admin')
  ));

revoke update on public.orders from authenticated;
grant update (status) on public.orders to authenticated;

-- 4. Saving an order. It writes the order and its items together, all or nothing.
--    ONLY the website's server may call it (it uses the secret key). Customers' browsers cannot.
create or replace function public.create_order(p_order jsonb, p_items jsonb)
returns text
language plpgsql
security definer set search_path = ''
as $$
declare
  v_id uuid;
begin
  insert into public.orders
    (number, user_id, customer_name, customer_email, customer_phone, address, area, subtotal, delivery_fee, total)
  values (
    p_order ->> 'number',
    nullif(p_order ->> 'user_id', '')::uuid,
    p_order ->> 'customer_name',
    p_order ->> 'customer_email',
    p_order ->> 'customer_phone',
    p_order ->> 'address',
    p_order ->> 'area',
    (p_order ->> 'subtotal')::integer,
    (p_order ->> 'delivery_fee')::integer,
    (p_order ->> 'total')::integer
  )
  returning id into v_id;

  insert into public.order_items (order_id, product_id, name, colour, size, unit_price, quantity)
  select v_id, i ->> 'product_id', i ->> 'name', i ->> 'colour', i ->> 'size',
         (i ->> 'unit_price')::integer, (i ->> 'quantity')::integer
  from jsonb_array_elements(p_items) as i;

  return p_order ->> 'number';
end;
$$;

revoke execute on function public.create_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.create_order(jsonb, jsonb) to service_role;

-- 5. Make YOUR account an admin so you can see orders (replace the email, run it as its own query):
--    update public.profiles set role = 'admin' where email = 'you@example.com';
