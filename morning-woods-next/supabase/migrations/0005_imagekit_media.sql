-- Switch media records from ImgBB to ImageKit.
-- Safe to run on a fresh database (creates columns) and on an older database
-- that still has the ImgBB columns.

alter table public.media add column if not exists imagekit_file_id text;
alter table public.media add column if not exists imagekit_file_path text;

-- Replace the old source check ('local', 'imgbb') with ('local', 'imagekit').
alter table public.media drop constraint if exists media_source_check;
update public.media set source = 'local' where source not in ('local', 'imagekit');
alter table public.media
  add constraint media_source_check check (source in ('local', 'imagekit'));

-- Keep the legacy ImgBB id available in the new column before dropping the old one.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'media' and column_name = 'imgbb_id'
  ) then
    execute 'update public.media set imagekit_file_id = imgbb_id where imagekit_file_id is null';
  end if;
end $$;

alter table public.media drop column if exists imgbb_id;
alter table public.media drop column if exists imgbb_delete_url;
