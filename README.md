# Ehizzle

**A full-stack online store for a Lagos streetwear brand.** Customers browse tees and joggers, add them to a cart, sign up, and place orders for delivery in Lagos. The shop team manages orders from a role-based admin area, and the CEO is alerted to each new sign-up by email, with only the username and email.

**Live demo:** https://ehizzle.vercel.app

> This is a portfolio project. **No real payments are taken** and nothing is delivered. Prices and delivery fees are placeholders.

<!--
SCREENSHOTS: take them as described in docs/CASE_STUDY.md, save them in docs/screenshots/
with these exact names, then delete this line and the closing line below to show them.

![Home page](docs/screenshots/home.png)
![Product page](docs/screenshots/product.png)
![Cart](docs/screenshots/cart.png)
![Checkout](docs/screenshots/checkout.png)
![Admin orders](docs/screenshots/admin-orders.png)
-->

## Features

**Shop**
- Home page, product pages, and a dropdown category menu (items not yet stocked show a short, non-blocking notice)
- Cart with sizes and quantities, kept between visits
- Checkout with Lagos delivery areas, delivery fee by area, and an order summary
- Order confirmation page

**Accounts**
- Sign up and log in with email and password, with a show/hide password button
- Unique usernames (case-insensitive), checked as you type and enforced by the database
- Email confirmation, handled through a callback route

**Admin**
- Four roles: `customer`, `staff`, `ceo`, `admin`
- Orders list and order detail, with status updates (pending, processing, shipped, delivered, cancelled)
- "New customers" page for the CEO showing **only username and email**
- Email alert to the CEO for each new sign-up (Supabase webhook, then a Next.js API route, then Resend)

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, JavaScript |
| Styling | Plain CSS, mobile-first, with a red, black and white brand palette |
| Database and auth | Supabase (PostgreSQL, Auth, Row Level Security, database webhooks) |
| Email | Resend |
| Hosting | Vercel (deployed from GitHub) |

## How it's built

- **Server and client components.** Pages that only show data are built on the server. Only interactive parts (cart, header menus, forms) run in the browser.
- **Route groups.** `(shop)`, `(checkout)` and `(auth)` give each part of the site its own layout without changing the web addresses.
- **Context.** `CartContext` (cart, cart panel, notices) and `AuthContext` (who is logged in).
- **API routes.** `/api/orders` saves orders. `/api/notify-ceo` receives the sign-up webhook.
- **`src/proxy.js`** keeps customers logged in by refreshing their session on each request.
- **One source of truth.** Products live in `src/lib/products.js`, and delivery areas and fees in `src/lib/areas.js`.

## Security and privacy decisions

- **Prices are never trusted from the browser.** Checkout sends only product ids, sizes and quantities. The server looks up every price and calculates every total itself.
- **Orders can only be saved by the server.** The `create_order` database function is callable only with the secret key, which exists only on the server (never prefixed `NEXT_PUBLIC_`).
- **Row Level Security** on profiles and orders. Customers can read only their own rows. Staff can read all orders and change only the `status` column.
- **The CEO sees the minimum.** The CEO list comes from a database function that can return only `username`, `email` and the sign-up date, and only for the `ceo` and `admin` roles. The CEO role cannot read orders, addresses or phone numbers.
- **The webhook is authenticated.** Supabase does not sign webhooks, so the receiving route checks a shared secret using a constant-time comparison. It picks out the two allowed fields by name, and escapes everything it puts in the email.
- **Login errors are generic**, and the username check answers only yes or no, so the forms reveal nothing about who has an account.
- **Server-side validation** of every order field (phone, email, area, sizes, quantities).

## Known limitations

- No real payments. Checkout is a demo.
- Products are defined in code, not in the database yet.
- No rate limiting on the order endpoint.
- Confirmation emails to other people need a verified sending domain (the free email sender can only reach the account owner).
- No automated tests yet.

## Run it locally

1. Install [Node.js](https://nodejs.org) (LTS).
2. In the project folder:

```bash
npm install
npm run dev
```

3. Open http://localhost:3000. The shop works immediately. Accounts and orders need Supabase (below).

## Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run these files in order, each as a new query:
   1. `supabase/schema.sql` (profiles, roles, unique usernames, the CEO list)
   2. `supabase/migration-orders.sql` (orders and the order-saving function)
3. Copy `.env.local.example` to `.env.local` and fill it in:

| Variable | Where it comes from |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase, the **Connect** dialog |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase, the **Connect** dialog |
| `SUPABASE_SECRET_KEY` | Supabase, Project Settings, API Keys (**server only, never commit**) |
| `RESEND_API_KEY` | resend.com, API Keys |
| `CEO_EMAIL` | The email on your Resend account (until you verify a domain) |
| `WEBHOOK_SECRET` | Any long random text. It must match the webhook header below |

4. In Supabase, **Authentication, URL Configuration**: set the Site URL to your site, and add `http://localhost:3000/**` and your live address with `/**` as Redirect URLs.
5. **Make yourself an admin** (after signing up):

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

6. **CEO alert:** in Supabase, **Database, Webhooks**, create a webhook on `public.profiles` for **Insert**. Use method POST, the URL `https://YOUR-SITE/api/notify-ceo`, the headers `Content-Type: application/json` and `Authorization: Bearer YOUR_WEBHOOK_SECRET`, and a timeout of `5000`.

## Deploy

Push to GitHub and import the repository in Vercel. Add the same environment variables in **Settings, Environment Variables**, then redeploy.

## Project structure

```
src/app/(shop)/       home, product, about, contact, admin
src/app/(auth)/       login, signup
src/app/(checkout)/   checkout, confirmation
src/app/api/          orders, notify-ceo
src/components/       Header, Footer, CartDrawer, ProductCard, AddToCart, PasswordField ...
src/context/          CartContext, AuthContext
src/lib/              products, areas, supabase helpers
supabase/             SQL for the database
```

## Author

Built by **Ehiremhen Osezele**.

## License

MIT. See `LICENSE`.
