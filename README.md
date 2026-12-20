# First Eat (online edition)

Multi-restaurant food ordering marketplace (Just Eat style).
- Customers: `/`   - Restaurant partner hub: `/partner`
- Node.js + Postgres. No online payment: customers pay the restaurant on delivery/collection.

## Run it yourself
1. Install Node.js 20+ and PostgreSQL.
2. Create a database and run `schema.sql` in it (creates all tables).
3. `npm install`
4. Set the environment variable `DATABASE_URL` to your Postgres connection string (format: postgres, then your user, password, host, port and database name), set `PORT` (for example 8080), then run `node server.js`.
5. Open http://localhost:8080

## Features
- Browse and search restaurants, menus, basket, checkout (delivery or collection), order tracking, reviews, customer accounts.
- Table bookings: restaurants switch them on in Settings; customers request a table and the restaurant confirms or declines in the Bookings tab.
- Promo codes: restaurants create percent-off or money-off codes (minimum order, max uses, expiry) in the Promo codes tab; customers apply them in the basket.
- Offers: automatic deals (percent off, money off, free delivery) that show on the restaurant card and apply in the basket.
- Partner hub (sidebar with hover menus, like the Just Eat Partner Hub): Home, Orders, Management (Menu/Items, Item availability, Orders, History, Refunds, Invoices, Opening hours, Order time, Area, Charges, Areas and charges, Delivery Method, Bag fees), Reviews, Analytics (Score, Partner status, Orders, Customers, Delivery and items, Order issues), Marketing (Offers, Promo codes), Bookings, Courier App (Manage Couriers, Delivery Dashboard, Delivery Statistics), Settings (Users and permissions, Account settings, Business, Tax, Bank, Log out), Support (Help centre, Support requests), How-to (Essentials, Account security, FAQs, Tips).
- Item variations (sizes with their own prices) and option groups (extras, toppings; required or optional, with a maximum number of choices). Customers pick them in a pop-up; the server re-prices every line from the menu and checks the rules. Orders store the chosen variation and options.
- Checkout page (like Just Eat): your details, delivery address or collection, time (as soon as possible, or pick a 15-minute slot today/tomorrow inside opening hours, also when the restaurant is closed), payment choice (cash or card machine, paid to the restaurant), order notes and a summary. Slots are made and checked by the server. The order page shows a confirmation, the time and the payment choice, and the Partner Hub shows them too.
- Fees, statements and payments: customers pay restaurants directly; each week (Mon-Sun) First Eat bills the restaurant commission (% of food value after offers, promo codes and refunds), an optional fee per order, campaigns, charges/credits and VAT. Restaurants see statements in Partner Hub > Payments and pay First Eat by bank transfer (with a reference); the admin marks them received. Credits become payouts to the restaurant. Featured listing campaigns (Marketing > Campaigns) put a restaurant first with a Sponsored label. Admin console at /admin (fees, First Eat bank details, per-restaurant commission, charges, payment status). Create the first admin by setting the environment variable ADMIN_SETUP_CODE and opening /admin.
- Reviews like Just Eat: customers pick tags (what was good / what went wrong) with their stars; the Partner Hub shows each review as a card with stars, date, order link, tags and a "You replied" box, with filters.
- Home like the Just Eat Partner Hub: welcome, performance score (out of 100, from accepted/completed orders, rating and review replies), a Taking orders switch, today's earnings and orders against the same day last week, overall rating, useful links, tips and a footer.
- Menu publishing like Just Eat: edits in Menu/Items are a draft; customers and orders use the last published menu until the partner presses Publish menu (or Discard changes). Item availability (sold out) applies at once. A new restaurant is hidden until its first publish; restaurants made before this feature are treated as already published.
- More from First Eat (grid button in the top bar): Partner Hub, First Eat Shop (supplies catalogue, basket, order requests; products flagged is_sample=1 are examples) and Knowledge Centre (searchable guides in public/knowledge.js).
- Year in Review: story-style highlights (Home banner, Analytics > Year in Review) built only from the restaurant's own completed orders, customers, refunds, best sellers and reviews (GET /api/year-review).

## Files
- `server.js`  API + static file server (only `public/` is served)
- `schema.sql` database tables
- `public/`    customer site (index.html, app.js), partner hub (partner.html, partner.js), shared code, CSS, logo

## Updating an existing deployment (for example on Vercel)
1. Replace the project files with the files in this folder (keep your own environment variable `DATABASE_URL`).
2. Redeploy. The first request after deploy updates the database by itself (`schema.sql` is safe to run again) and adds any new columns. Your restaurants, dishes and orders are kept.
