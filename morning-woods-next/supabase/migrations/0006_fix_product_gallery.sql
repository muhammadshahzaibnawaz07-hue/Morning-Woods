-- Remove seeded gallery images that showed a different product.
-- These /photos/N.jpg companion photos do not match their products' main image,
-- so the detail page must not use them as alternate angles.

update public.products
set gallery_urls = array_remove(gallery_urls, '/photos/9.jpg')
where slug = 'item0';

update public.products
set gallery_urls = array_remove(gallery_urls, '/photos/4.jpg')
where slug = 'item3';

update public.products
set gallery_urls = array_remove(gallery_urls, '/photos/12.jpg')
where slug = 'item5';

update public.products
set gallery_urls = array_remove(gallery_urls, '/photos/7.jpg')
where slug = 'item7';

update public.products
set gallery_urls = array_remove(gallery_urls, '/photos/10.jpg')
where slug = 'item8';

update public.products
set gallery_urls = array_remove(gallery_urls, '/photos/11.jpg')
where slug = 'item11';
