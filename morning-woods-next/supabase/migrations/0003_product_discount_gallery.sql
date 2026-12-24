-- Optional promotional discount and alternate-angle gallery for products.
-- Run in the Supabase SQL editor or with `supabase db push`.

alter table public.products
  add column if not exists discount_percent integer check (discount_percent is null or (discount_percent between 1 and 90));

alter table public.products
  add column if not exists gallery_urls text[] not null default '{}'::text[];

-- Give seeded catalogue items their full-resolution companion photo as an
-- extra gallery view, without overwriting any angles an admin has uploaded.
update public.products
set gallery_urls = array['/photos/' || sub.photo_number || '.jpg']
from (
  select slug, substring(image_url from '/photos/embed/photos(\d+)\.') as photo_number
  from public.products
  where image_url like '/photos/embed/photos%'
) as sub
where public.products.slug = sub.slug
  and sub.photo_number is not null
  and coalesce(cardinality(public.products.gallery_urls), 0) = 0;

-- Sample offers so the discount badge is visible right away; editable in admin.
update public.products set discount_percent = 50 where slug = 'item0' and discount_percent is null;
update public.products set discount_percent = 30 where slug = 'item6' and discount_percent is null;
