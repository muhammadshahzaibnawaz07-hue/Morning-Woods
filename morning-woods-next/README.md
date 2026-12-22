# Morning Woods Furniture — Next.js

Next.js (App Router + TypeScript + React) version of the Morning Woods Furniture website prototype.
The design, photos, videos, animations, reviews carousel and reels section are ported from the
prototype in the parent folder. That prototype is untouched.

> Current status: **code migration complete; Supabase and ImgBB are not connected yet.**
> All pages read local seed data (`src/lib/data`) that matches the prototype content.
> The dashboard stores edits in the browser. Supabase and ImgBB hook-in points are ready
> (see "What remains" at the end).

## Project structure

```
morning-woods-next/
  src/
    app/
      layout.tsx            root HTML + base styles (style.css, site-common.css)
      not-found.tsx
      (site)/
        layout.tsx          public header, footer, WhatsApp bubble
        page.tsx            home: house tour, categories rail, featured, stats, reviews, reels
        products/page.tsx   product catalogue with category filters + quick view
        products/[slug]/    product detail (item0 .. item14)
        categories/page.tsx
        about/page.tsx
        contact/page.tsx
      dashboard/page.tsx    admin dashboard
    components/
      layout/               Header, SiteFooter, WhatsAppBubble, BodyClass
      home/                 HouseTour, CollectionsRail, FeaturedPieces, Stats
      products/             ProductCatalogue, CatalogueScrollToTop
      reviews/              ReviewsCarousel
      reels/                ReelsSection
      dashboard/            DashboardShell, AdminModal and one component per module
    lib/
      data/                 products, categories, reviews, reels, media, site, tour (+ repository.ts)
      supabase/             client.ts, server.ts (lazy clients; null until env vars are set)
      images/               imgbb.ts (upload helper), compress.ts (local dashboard previews)
    styles/                 home.css, style.css, site-common.css, reviews.css, reels.css,
                            admin-dashboard.css, reviews-admin.css (from the prototype)
    types/index.ts          shared TypeScript types
  public/
    photos/                 original prototype photos (0.jpg - 15.jpg, favicon)
    photos/tour/            tour frames extracted from the prototype's embedded data URIs
    media/reels/            original reel videos and posters
    logo.svg
  supabase/migrations/
    0001_init.sql           tables, indexes, updated_at triggers, RLS policies
    0002_seed.sql           prototype content as seed data
```

## Local setup

Requirements: Node.js 20 or newer, npm.

```bash
cd morning-woods-next
npm install
cp .env.example .env.local   # optional until Supabase / ImgBB are connected
npm run dev
```

Open http://localhost:3000. The site runs with local seed data and no services.

## Environment variables

| Name | Used by | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser | Public read-only key |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | Admin writes (never expose to the browser) |
| `NEXT_PUBLIC_IMGBB_API_KEY` | browser | ImgBB uploads (optional) |
| `IMGBB_API_KEY` | server only | ImgBB uploads (preferred) |

Without these values the site keeps using local data and images. Nothing breaks.

## Supabase database setup (next step)

1. Create a Supabase project.
2. Run `supabase/migrations/0001_init.sql` and then `0002_seed.sql` in the Supabase SQL editor
   (or with the Supabase CLI: `supabase db push`).
3. Copy the project URL and keys into `.env.local` (and into Vercel later).
4. Switch the functions in `src/lib/data/repository.ts` from local seed data to Supabase queries
   using `src/lib/supabase/server.ts` (pages) or `client.ts` (dashboard). Table names and columns
   match the TypeScript types in `src/types/index.ts`.
5. Point the dashboard modules in `src/components/dashboard/useDashboardData.ts` at the same tables.
   The function names (`saveProduct`, `saveCategory`, `saveReview`, `saveMedia`, `saveSocials`, ...)
   are already the right seams.

Tables: `categories`, `products`, `customer_reviews`, `media`, `reels`, `site_settings`,
`home_content`, `owner_profiles`. Published rows are readable by the public (RLS policies);
admin writes go through the service role key or Supabase Auth.

## ImgBB integration setup (next step)

1. Create an ImgBB account and copy the API key into `IMGBB_API_KEY` (server) or
   `NEXT_PUBLIC_IMGBB_API_KEY`.
2. Call `uploadImageToImgBB(file)` from `src/lib/images/imgbb.ts` when a dashboard image is
   uploaded. It is already validated (JPG/PNG/WebP, max 5 MB) and returns `url`, `displayUrl`,
   `deleteUrl` and `id`.
3. Store the returned URL in the Supabase column (`image_url`, `customer_image_url`,
   `furniture_image_url`, `media.url`) and keep the original local path in the `fallback_*` column
   or `media.url` so the site never shows a broken image.
4. `next.config.ts` already allows `i.ibb.co` images.

Note: local prototype photos stay in `public/photos` and are never replaced.

## Dashboard

`/dashboard` contains the prototype modules: Overview, Categories, Products, Reviews, Media,
Social Links and Profile. Layout and CSS come from the original dashboard.

Until Supabase Auth is connected, the dashboard is open (no sign-in). Do not deploy it publicly
before adding auth — `/login` is intentionally not part of this code step.

## Running the development server

```bash
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript check
```

## Building for production

```bash
npm run build
npm run start      # serves the production build on http://localhost:3000
```

## Deploying to Vercel

1. Push the repository (the existing prototype folder stays where it is).
2. In Vercel: **New Project → Import**. Set **Root Directory** to `morning-woods-next`.
   Framework preset: Next.js. Build command `npm run build`. Output is detected automatically.
3. Add the environment variables from `.env.example` (only the ones you have configured).
4. Deploy. No `vercel.json` is needed.

## Routes

| Route | Description |
| --- | --- |
| `/` | Homepage: house tour, category rail, featured pieces, stats, customer reviews, reels |
| `/products` | All products + `#Sofas`, `#Chairs`, `#Beds`, `#Tables`, `#Wardrobes`, `#Dining` filters, quick view |
| `/products/item0` … `/products/item14` | Product detail pages |
| `/categories` | Category grid |
| `/about` | About page |
| `/contact` | Contact page (uses site settings; empty settings show "not configured") |
| `/dashboard` | Admin dashboard (see note above) |

## Prototype behaviours preserved

- **House tour**: "Live in the Details" pinned scroll animation with 10 HD frames, the original
  35-frame GIF mode, product captions, detail dialog and progress bar.
- **Customer reviews**: `.mw-reviews` layout, image panel, star rating, initials avatar, fallback
  image, 01/03 counter and prev/next buttons, with the same `is-changing` animation.
- **Reels**: "Inside Morning Woods" horizontal snap strip with muted autoplay previews, click to
  open the viewer dialog with sound, swipe/wheel/arrow stepping, step throttle, mute toggle and
  end-to-end playback (`reel-0.mp4` … `reel-4.mp4` from `/public/media/reels`).
- **Catalogue**: quick view popovers (`[popover]`), category anchor filters, WhatsApp inquiry links.
- **Responsive** rules come straight from the original CSS (680px / 950px breakpoints).

## What remains (external services)

- Connect Supabase: run migrations, set env vars, replace the local repository functions with
  queries, add Supabase Auth for the dashboard.
- Connect ImgBB: set the API key, call `uploadImageToImgBB` on uploads, save URLs in Supabase.
- Optional: re-enable the `/items/itemN.html` → `/products/itemN` redirects if old links exist.
