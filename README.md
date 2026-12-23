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

## CEO email alert (step 6c)
Every new sign-up sends the CEO an email with ONLY the username and email.
1. Make a free account at https://resend.com (use the email you want alerts sent to).
2. Resend > API Keys > Create API Key > "Sending access". Copy it (starts with re_).
3. Make a secret password. In PowerShell run:

       [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")

4. Add three lines to .env.local (and the same three in Vercel > Settings > Environment Variables):

       RESEND_API_KEY=re_...
       CEO_EMAIL=the email on your Resend account
       WEBHOOK_SECRET=the long text from step 3

5. In Supabase: Database > Webhooks > Create. Table: public.profiles. Event: Insert.
   Type: HTTP Request. Method: POST. URL: https://YOUR-LIVE-ADDRESS/api/notify-ceo
   Headers: Content-Type = application/json  and  Authorization = Bearer THE-SAME-SECRET
   Timeout: 5000.
6. Redeploy on Vercel (it only reads new settings on a fresh deploy), then sign up a test customer.

Until you verify your own domain in Resend, alerts can only go to your own Resend email.
