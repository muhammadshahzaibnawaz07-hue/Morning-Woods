# Morning Woods Owner Dashboard

## Vercel deployment

Import this repository with the project root set to this directory. The included
`vercel.json` builds the public storefront into `public/` and routes remaining
requests to the Node backend. The storefront can load without a database.

For dashboard and review features, configure the application environment variables
listed in `.env.example` in Vercel, connect a hosted MySQL database, run the database
migrations, and create an owner account. Password recovery also needs SMTP settings.
Use the deployed HTTPS origin for `SITE_ORIGIN`. Connect a **public Vercel Blob
store** to the project for new review photo uploads. Existing local
`/review-media/` files must be copied into the store and their database URLs
updated separately. Files missing from the deployment cannot be recovered from
the repository. The storefront uses the original prototype stories and local
photos as a fallback when no published reviews are available.

The reel videos and their poster images live in `media/reels/` and are copied
into the static build. New review uploads on Vercel are subject to the
function request size limit.

Run `npm run build` locally to reproduce the public build. Vercel runtime logs can
help diagnose backend initialization failures.

The public website remains the existing HTML/CSS site. The owner dashboard and database-backed customer reviews are served by the Node.js application; do not deploy the site directory as a static-only website.

## Requirements

- Node.js 20 or newer
- MySQL 8 or MariaDB with InnoDB and `utf8mb4`
- SMTP credentials for password recovery
- A production host with HTTPS termination

## Local setup

To preview the public, static website without configuring the database, run `npm run preview` and open `http://127.0.0.1:8766/`. This preview serves only public website files; login, admin, and database-backed reviews require the application setup below.

1. Copy `.env.example` to `.env`; the application does not load `.env.example` directly. Set the database connection and canonical `SITE_ORIGIN`. For hosted MySQL, enable `DB_SSL=true` when required by the provider and set `DB_SSL_CA` if the provider supplies a CA file. Generate separate secrets for `SESSION_SECRET` and `OTP_PEPPER`, for example by running `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` twice. Never commit `.env` or send these values in chat.
2. Create the database and a MySQL account with access limited to that database. Set those values in `.env`.
3. Install dependencies with `npm install`.
4. Create the authentication and customer-review tables with `npm run db:migrate`.
5. Create the first owner account with `npm run owner:create -- owner@example.com`. The password is entered interactively and stored only as an Argon2id hash. There is no public registration.
6. Configure SMTP for password recovery. It may be omitted in development while testing sign-in; password recovery will return a clear unavailable error until configured. Production requires SMTP.
7. Start the website with `npm start`, then open `http://localhost:3000/login.html`.

The `owner:create` command creates a new account and intentionally fails if the email already exists. To provision a replacement owner, use a separate administrative database procedure rather than putting passwords into source code.

For a local demo only, set `DEMO_OWNER_BOOTSTRAP=true`, `DEMO_OWNER_EMAIL`, and `DEMO_OWNER_PASSWORD` in your ignored `.env` file, then run `npm run owner:create-demo`. This one-time command requires `NODE_ENV=development`, stores only an Argon2id hash, and refuses to overwrite an existing account. After it succeeds, remove the demo password and set `DEMO_OWNER_BOOTSTRAP=false`. Never enable this option in production or put real credentials in `.env.example`.

## Production deployment

- Set `NODE_ENV=production`, `SITE_ORIGIN` to the exact HTTPS origin, `TRUST_PROXY=true` only when a trusted reverse proxy sits in front of Node, and all database, session, OTP, and SMTP environment values.
- Terminate TLS at the host or trusted reverse proxy. The production session cookie is Secure, HttpOnly, SameSite=Strict, scoped to `/`, and uses the `__Host-` prefix.
- Forward all site requests through this Node server. Do not expose `dashboard.html` or the `/admin/` directory through a separate static server or CDN origin; those URLs are protected by this application.
- Back up the database securely and restrict its network access. Keep the application and dependencies updated.

Login sessions and password-reset challenges are stored in MySQL. Passwords use Argon2id. OTP values are HMAC-hashed with a separate server secret, expire after ten minutes, are attempt-limited, and cannot be reused. Resetting a password invalidates all existing sessions. Authentication and password-reset routes have database-backed IP rate limits and do not reveal whether an owner email is registered.

## Customer reviews

The protected dashboard's Reviews module creates and manages reviews in `mwf_customer_reviews`. It supports customer name and location, 1–5 star ratings, review text, optional profile and furniture images, an optional catalog-product association, featured status, publication status, search, and rating/status filters. Only published reviews are returned by the public homepage API; no sample customer reviews are seeded. Images are limited to JPEG, PNG, or WebP, capped at 5 MB each, and stored under the ignored `uploads/reviews/` directory with generated filenames.

The existing product, category, and other content-management pages still use their prior browser-storage behavior. This review module is database-backed and does not migrate those other content types.
