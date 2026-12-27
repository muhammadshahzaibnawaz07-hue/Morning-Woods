-- Public storage bucket for dashboard image uploads (product photos, customer
-- profile images, furniture photos, category thumbnails and reel posters).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'images',
  'images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read dashboard images" on storage.objects;
create policy "public read dashboard images" on storage.objects
  for select using (bucket_id = 'images');

drop policy if exists "authenticated upload dashboard images" on storage.objects;
create policy "authenticated upload dashboard images" on storage.objects
  for insert to authenticated with check (bucket_id = 'images');

drop policy if exists "authenticated update dashboard images" on storage.objects;
create policy "authenticated update dashboard images" on storage.objects
  for update to authenticated using (bucket_id = 'images');

drop policy if exists "authenticated delete dashboard images" on storage.objects;
create policy "authenticated delete dashboard images" on storage.objects
  for delete to authenticated using (bucket_id = 'images');
