# First Eat on Vercel: setup in 5 steps

What you need: a Vercel account and a free Postgres database (for example Neon: neon.tech).

1. **Database.** Create a Neon project. Copy its connection string (it starts with `postgres://` and ends with `?sslmode=require`).
2. **Code.** Upload ALL the files in this folder to your project (GitHub repository, or Vercel "Import"). Keep the folder structure: `server.js`, `schema.sql`, `package.json` and the `public` folder.
3. **Environment variables** (Vercel > Project > Settings > Environment Variables):
   - `DATABASE_URL` = your Neon connection string
   - `ADMIN_SETUP_CODE` = any long secret code you choose (only used once, see step 5)
4. **Deploy.** Press Deploy (or Redeploy). On the first visit the database tables are created automatically. Nothing else to run.
5. **Admin account.** Open `https://YOUR-SITE/admin`, enter your set-up code, an email and a password (10+ characters). Then set your commission, fees and First Eat bank details under "Fees and bank details".

Pages
- Customers: `/`
- Restaurant Partner Hub: `/partner` (restaurants register themselves with "Join First Eat")
- Admin: `/admin`

Updating later: replace the files with a newer version and redeploy. The database updates itself and keeps your data.

Good to know
- Customers pay the restaurant directly (cash or card machine). First Eat bills restaurants weekly fees, paid by bank transfer.
- Never share your `DATABASE_URL` or `ADMIN_SETUP_CODE` with anyone.
