# Ehizzle: building an online store for a streetwear brand

Fill in the **[brackets]** with your own details. Everything else describes what was actually built.

**Live:** https://ehizzle.vercel.app  |  **Code:** https://github.com/[YOUR-GITHUB-USERNAME]/ehizzle

---

## Overview

Ehizzle is a streetwear brand from Lagos. I built its online store as a full-stack project: customers can browse, sign up, order for delivery in Lagos, and the team manages orders from an admin area. It runs in demo mode with no real payments.

**My role:** designer and developer, working alone, over [X weeks].
**Brand assets:** the Ehizzle logo and product mockups are mine.
**Stack:** Next.js, React, Supabase (PostgreSQL and Auth), Resend, Vercel.

## The goal

Start with a written plan, not code. I wrote a product requirements document with a clear MVP, then built toward it:

- Customers browse and order quickly on a phone.
- Login is fast, and the category menu makes any product easy to reach.
- The head of the company (CEO) is told about new customers, but gets **only the username and email**, to limit the personal data that is shared.
- The shop team can manage orders without touching code.

## How I built it, in stages

1. **Plain HTML, CSS and JavaScript.** I built the pages first, so I understood the basics before using a framework: a home page, a dropdown menu, product cards, and a cart that remembers items between visits.
2. **Next.js.** I rebuilt the site with reusable components, a shared cart, and a page per product.
3. **Accounts and a database.** I added Supabase for sign-up, login and roles, with database rules deciding who can read what.
4. **Orders and an admin area.** Orders are saved through a server route, and staff can view them and update their status.
5. **Deployment.** I deployed from GitHub to Vercel and added the CEO alert with a webhook and email.

## Decisions I'm proud of

- **The server decides prices.** The browser never sends a price. It sends product ids, sizes and quantities, and the server works out the total. I tested this by sending a fake order claiming everything cost ₦1, and the server saved the real prices.
- **The CEO sees the minimum.** The CEO page is fed by a database function that can only return username, email and sign-up date. Addresses, phone numbers and orders can't leak through it, even by mistake.
- **Rules live in the database.** Row Level Security means even a bug in the website can't show one customer another customer's order.
- **Prices and products are defined once**, so the card, cart and checkout can never disagree.

## Problems I hit and how I solved them

| Problem | What I learned |
|---|---|
| Product photos looked stretched after moving to Next.js | Next.js adds `width` and `height` attributes to images. Browsers treat them as a fixed size, so I set `height: auto` in the CSS. |
| Changing a price on a product card didn't change the price in the cart | The price was stored in two places. I moved to a single source of truth. |
| Sign-up confirmation emails wouldn't send to other people | The free email sender only delivers to the account owner. Sending to anyone needs a verified domain, so I documented it as a known limitation. |
| The CEO alert worked in a test but not from the database | A stray double slash (`//api`) in the URL caused a redirect that the database webhook doesn't follow. |
| Two test accounts shared a username, which blocked the "unique" rule | I looked the duplicates up in the database, renamed one, then re-ran the update. |
| Setting up the tools on Windows (Node not found, PowerShell blocking scripts) | I learned how the PATH setting and execution policies work, and how to check each. |

## What I learned

- How a modern web app fits together: browser, server, database, and email service.
- Why security decisions belong on the server and in the database, not in the page.
- How to read an error message and work out which of several links is broken, one test at a time.
- How to plan with a PRD, then cut scope to an MVP.

[Optional but recommended, and keep it honest: "I built this as a learning project, working with Claude (an AI assistant) to plan the requirements and to explain and review code as I went. I tested each stage myself and fixed the problems above."]

## What I'd do next

- Move products into the database, with an admin page to add products and upload photos.
- Add a "My orders" page for customers.
- Real payments with Paystack.
- A verified domain, so confirmation emails reach everyone.
- Automated tests and rate limiting on the order endpoint.

---

## Screenshots to take

Use your live site, in a browser window about 1400px wide, plus one phone shot. **Hide or blur any real emails, names or phone numbers** in the admin screenshots, or use test data only.

Save them in `docs/screenshots/` with these names:

| File | What to capture |
|---|---|
| `home.png` | The home page with the hero and a product row |
| `product.png` | A product page (try red joggers) |
| `cart.png` | The cart panel open with two items |
| `checkout.png` | The checkout page with a delivery area chosen |
| `admin-orders.png` | The admin orders list |
| `mobile.png` | The home page on your phone |

On Windows, press **Windows + Shift + S** to capture an area of the screen.

---

## Short versions

**GitHub "About" box (one line):**
Full-stack streetwear store with Next.js and Supabase: accounts, roles, server-verified checkout, admin orders, and a privacy-minimal CEO alert.

**GitHub topics:** `nextjs` `react` `supabase` `ecommerce` `postgresql` `row-level-security` `vercel` `portfolio`

**Portfolio card (2 sentences):**
Ehizzle is an online store for a Lagos streetwear brand, built end to end with Next.js and Supabase. It has accounts, a role-based admin area, server-checked orders, and a CEO alert that shares only a new customer's username and email.

**LinkedIn project description:**
I designed and built Ehizzle, an online store for a streetwear brand, from a written product plan to a live deployment. Customers can browse, sign up and place orders for delivery in Lagos, and staff manage orders in an admin area with role-based access. I focused on security and privacy: the server calculates every price, database rules control who can read what, and the CEO's new-customer alerts include only a username and email. Built with Next.js, React, Supabase (PostgreSQL), Resend and Vercel.

**CV bullets (edit to match what you're comfortable explaining in an interview):**
- Built and deployed a full-stack e-commerce site (Next.js, React, Supabase/PostgreSQL, Vercel) with authentication, a cart, checkout and an order-management admin area.
- Implemented role-based access using PostgreSQL Row Level Security and server-side checks, with a data-minimised CEO view limited to username and email.
- Prevented price tampering by recalculating all order totals on the server; verified by sending forged requests.
- Integrated a Supabase database webhook with a Next.js API route and Resend to email the CEO on each new sign-up, secured with a shared secret.
