# Ehizzle (Next.js + Supabase)

## Run it
1. Install Node.js (LTS) from https://nodejs.org
2. In this folder's terminal:

       npm install
       npm run dev

3. Open http://localhost:3000

The shop works straight away. Login and sign-up work once you connect Supabase (below).

## Connect Supabase
1. Create a free project at https://supabase.com
2. Dashboard > SQL Editor > New query: paste ALL of supabase/schema.sql and click Run.
3. Copy .env.local.example to a new file called .env.local, then paste in your
   Project URL and Publishable key (click "Connect" in the dashboard to find them).
4. Stop the server (Ctrl + C) and run npm run dev again. Env changes need a restart.
5. Supabase > Authentication > URL Configuration: set Site URL to http://localhost:3000 and add
   http://localhost:3000/** to Redirect URLs.
6. Sign up on your site. Supabase emails you a confirmation link (open it in the SAME browser).
   Shortcut if the email doesn't arrive: in the SQL Editor run
       update auth.users set email_confirmed_at = now() where email = 'you@example.com';
   then log in at /login.
7. Make yourself the CEO. In the SQL Editor run:

       update public.profiles set role = 'ceo' where email = 'you@example.com';

8. Refresh the site. A "New customers" link appears in the header (address: /admin).

Never share the .env.local file or commit it to GitHub. (.gitignore already excludes it.)

## Where things are
- src/lib/products.js            product data
- src/lib/areas.js               Lagos delivery areas and fees
- src/lib/supabase/              the Supabase connection (browser, server, proxy)
- src/proxy.js                   keeps customers logged in
- src/context/                   CartContext (cart, notice) and AuthContext (who is logged in)
- src/components/                Header, Footer, CartDrawer, ProductCard, AddToCart ...
- src/app/(shop)/                home, product, about, contact, admin
- src/app/(auth)/                login and signup
- src/app/(checkout)/            checkout and confirmation
- supabase/schema.sql            the database setup (fresh projects)
- supabase/migration-unique-username.sql   update for a project you already set up
