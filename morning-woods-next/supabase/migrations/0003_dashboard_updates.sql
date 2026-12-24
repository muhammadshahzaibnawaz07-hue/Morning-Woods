-- Dashboard updates: product ratings, discount/gallery persistence, reel storage.

-- Persist discounts, gallery angles, and admin-set customer ratings on products.
alter table public.products
  add column if not exists discount_percent integer
    check (discount_percent is null or (discount_percent between 1 and 90)),
  add column if not exists gallery_urls text[] not null default '{}'::text[],
  add column if not exists rating numeric(2, 1)
    check (rating is null or (rating >= 1 and rating <= 5));

comment on column public.products.rating is 'Admin-set customer star rating (1.0 - 5.0) shown on product cards.';

-- Give seeded products the 5-star baseline so existing cards stay consistent.
update public.products set rating = 5.0 where rating is null;

-- Public storage bucket for reel videos uploaded from the dashboard.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'reels',
  'reels',
  true,
  104857600,
  array['video/mp4', 'video/webm', 'video/quicktime']::text[]
)
on conflict (id) do nothing;

drop policy if exists "public read reel videos" on storage.objects;
create policy "public read reel videos" on storage.objects
  for select using (bucket_id = 'reels');
