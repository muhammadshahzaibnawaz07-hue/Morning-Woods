-- Morning Woods Furniture - seed data matching the current website content.
-- Content moved from src/lib/data/*.ts into Supabase (project: Morning woods).

insert into public.categories (id, name, slug, description, image_url, status, sort_order) values
  (1, 'Sofas', 'sofas', 'Comfortable sofas and sectionals for living rooms.', '/photos/embed/photos9.jpg', 'published', 1),
  (2, 'Chairs', 'chairs', 'Accent chairs, lounge chairs, and seating.', '/photos/embed/photos2.webp', 'published', 2),
  (3, 'Beds', 'beds', 'King and queen size beds with premium finishes.', '/photos/embed/photos3.webp', 'published', 3),
  (4, 'Tables', 'tables', 'Dining tables, coffee tables, and side tables.', '/photos/embed/photos4.jpg', 'published', 4),
  (5, 'Wardrobes', 'wardrobes', 'Spacious wardrobes and storage units.', '/photos/embed/photos5.webp', 'published', 5),
  (6, 'Dining', 'dining', 'Complete dining room collections.', '/photos/embed/photos12.jpg', 'published', 6)
on conflict (id) do nothing;

select setval(pg_get_serial_sequence('public.categories', 'id'), (select max(id) from public.categories));

insert into public.products
  (id, slug, name, category_id, category_name, price, price_label, short_description, description, material, dimensions, colors, image_url, fallback_image_url, featured, status, sort_order)
values
  (1, 'item0', 'Ivory Corner Sofa', 1, 'Sofas', null, 'Price on request', 'Deep seats and a low chaise wrap around the corner of the room.', 'Deep seats and a low chaise wrap around the corner of the room.', 'Ivory upholstery', 'Please enquire', 'Ivory', '/photos/embed/photos9.jpg', '/photos/embed/photos9.jpg', true, 'published', 1),
  (2, 'item1', 'Pearl Accent Chair', 2, 'Chairs', null, 'Price on request', 'A gently shaped back supports a relaxed seat.', 'A gently shaped back supports a relaxed seat.', 'Ivory linen', '78 × 80 cm', 'Ivory', '/photos/embed/photos2.webp', '/photos/embed/photos2.webp', false, 'published', 2),
  (3, 'item2', 'Regent King Bed', 3, 'Beds', null, 'Price on request', 'A padded headboard gives quiet evenings a softer landing.', 'A padded headboard gives quiet evenings a softer landing.', 'Tufted velvet', '210 × 220 cm', 'Oatmeal', '/photos/embed/photos3.webp', '/photos/embed/photos3.webp', false, 'published', 3),
  (4, 'item3', 'Square Coffee Table', 4, 'Tables', null, 'Price on request', 'A broad square top rests on a recessed base.', 'A broad square top rests on a recessed base.', 'Dark wood finish', 'Please enquire', 'Walnut brown', '/photos/embed/photos4.jpg', '/photos/embed/photos4.jpg', false, 'published', 4),
  (5, 'item4', 'Oak Panel Wardrobe', 5, 'Wardrobes', null, 'Price on request', 'Sliding panels open to a mix of shelves and hanging space.', 'Sliding panels open to a mix of shelves and hanging space.', 'Natural oak', '180 × 60 cm', 'Natural', '/photos/embed/photos5.webp', '/photos/embed/photos5.webp', false, 'published', 5),
  (6, 'item5', 'Natural Dining Set', 6, 'Dining', null, 'Price on request', 'A long rectangular table pairs with curved wooden chairs and upholstered seats.', 'A long rectangular table pairs with curved wooden chairs and upholstered seats.', 'Light wood finish', 'Please enquire', 'Natural', '/photos/embed/photos12.jpg', '/photos/embed/photos12.jpg', false, 'published', 6),
  (7, 'item6', 'Forest Sofa', 1, 'Sofas', null, 'Price on request', 'Deep cushions and a low profile leave room to stretch out.', 'Deep cushions and a low profile leave room to stretch out.', 'Forest velvet', '206 × 90 cm', 'Forest green', '/photos/embed/photos1.webp', '/photos/embed/photos1.webp', false, 'published', 7),
  (8, 'item7', 'Loop Lounge Chair', 2, 'Chairs', null, 'Price on request', 'Curved wooden arms frame a rounded seat and padded back.', 'Curved wooden arms frame a rounded seat and padded back.', 'Ivory upholstery and wood', 'Please enquire', 'Ivory', '/photos/embed/photos7.jpg', '/photos/embed/photos7.jpg', true, 'published', 8),
  (9, 'item8', 'Channel Bed', 3, 'Beds', null, 'Price on request', 'Soft channels wrap around the headboard and padded bed frame.', 'Soft channels wrap around the headboard and padded bed frame.', 'Cream upholstery', 'Please enquire', 'Cream', '/photos/embed/photos10.jpg', '/photos/embed/photos10.jpg', true, 'published', 9),
  (10, 'item9', 'Haven Sectional', 1, 'Sofas', null, 'Price on request', 'Deep cushions and a low profile leave room to stretch out.', 'Deep cushions and a low profile leave room to stretch out.', 'Oatmeal linen', '295 × 170 cm', 'Oatmeal', '/photos/embed/photos6.webp', '/photos/embed/photos6.webp', false, 'published', 10),
  (11, 'item10', 'Ash Dining Chair', 2, 'Chairs', null, 'Price on request', 'A gently shaped back supports a relaxed seat.', 'A gently shaped back supports a relaxed seat.', 'Solid ash', '46 × 50 cm', 'Natural', '/photos/embed/photos15.webp', '/photos/embed/photos15.webp', false, 'published', 11),
  (12, 'item11', 'Curved Sofa', 1, 'Sofas', null, 'Price on request', 'A gently curved back follows the sweep of the seat.', 'A gently curved back follows the sweep of the seat.', 'Cream upholstery', 'Please enquire', 'Cream', '/photos/embed/photos11.jpg', '/photos/embed/photos11.jpg', false, 'published', 12),
  (13, 'item12', 'Dove Tufted Sofa', 1, 'Sofas', null, 'Price on request', 'Deep cushions and a low profile leave room to stretch out.', 'Deep cushions and a low profile leave room to stretch out.', 'Dove grey fabric', '215 × 92 cm', 'Dove grey', '/photos/embed/photos8.webp', '/photos/embed/photos8.webp', false, 'published', 13),
  (14, 'item13', 'Bayview Armchair', 2, 'Chairs', null, 'Price on request', 'A gently shaped back supports a relaxed seat.', 'A gently shaped back supports a relaxed seat.', 'Sand linen', '85 × 88 cm', 'Sand', '/photos/embed/photos13.webp', '/photos/embed/photos13.webp', false, 'published', 14),
  (15, 'item14', 'Mist Sectional Sofa', 1, 'Sofas', null, 'Price on request', 'Deep cushions and a low profile leave room to stretch out.', 'Deep cushions and a low profile leave room to stretch out.', 'Mist grey weave', '265 × 165 cm', 'Mist grey', '/photos/embed/photos14.webp', '/photos/embed/photos14.webp', false, 'published', 15)
on conflict (id) do nothing;

select setval(pg_get_serial_sequence('public.products', 'id'), (select max(id) from public.products));

insert into public.customer_reviews
  (id, customer_name, customer_city, review_text, rating, furniture_image_url, fallback_furniture_image_url, related_product_id, related_product_name, is_featured, status, created_at)
values
  (1, 'Sara Ahmed', 'Lahore', 'The deep seats are so comfortable. It’s where we end up every evening, long after the tea has gone cold.', 5, '/photos/embed/photos6.webp', '/photos/embed/photos6.webp', 1, 'Ivory Corner Sofa', true, 'published', '2026-01-10T09:00:00Z'),
  (2, 'Ali Khan', 'Islamabad', 'The chair fits perfectly in my reading corner. Even on a grey day, the light fabric makes the room feel brighter.', 5, '/photos/embed/photos7.jpg', '/photos/embed/photos7.jpg', 8, 'Loop Lounge Chair', true, 'published', '2026-01-12T09:00:00Z'),
  (3, 'Mina Raza', 'Karachi', 'We wanted a table with space for everyone. Sunday lunch is finally back at our house.', 5, '/photos/embed/photos12.jpg', '/photos/embed/photos12.jpg', 6, 'Natural Dining Set', true, 'published', '2026-01-14T09:00:00Z')
on conflict (id) do nothing;

select setval(pg_get_serial_sequence('public.customer_reviews', 'id'), (select max(id) from public.customer_reviews));

insert into public.reels (id, title, video_url, poster_url, sort_order) values
  (1, 'Living room', '/media/reels/reel-0.mp4', '/media/reels/reel-0.jpg', 1),
  (2, 'Bedroom', '/media/reels/reel-1.mp4', '/media/reels/reel-1.jpg', 2),
  (3, 'Dining room', '/media/reels/reel-3.mp4', '/media/reels/reel-3.jpg', 3),
  (4, 'Chair study', '/media/reels/reel-2.mp4', '/media/reels/reel-2.jpg', 4),
  (5, 'The lounge', '/media/reels/reel-4.mp4', '/media/reels/reel-4.jpg', 5)
on conflict (id) do nothing;

select setval(pg_get_serial_sequence('public.reels', 'id'), (select max(id) from public.reels));

insert into public.media (name, url, kind, source)
select 'photo-' || n || '.jpg', '/photos/' || n || '.jpg', 'image', 'local'
from generate_series(0, 15) as n;
insert into public.media (name, url, kind, source)
select 'reel-' || n || '.mp4', '/media/reels/reel-' || n || '.mp4', 'video', 'local'
from generate_series(0, 4) as n;

insert into public.site_settings (id, contact_image_url, instagram, facebook, tiktok, youtube, admin_display_name)
values (1, '/photos/embed/photos0.webp', '', '', '', '', 'Admin')
on conflict (id) do nothing;

insert into public.home_content (key, value) values
  ('tourIntro', '{"small":"Morning Woods • House Tour","title":"Live in the Details","description":"Walk through our spaces and discover furniture designed for everyday living."}'),
  ('stats', '[{"end":20,"label":"Years of experience"},{"end":1200,"label":"Homes furnished"},{"end":180,"label":"Furniture designs"}]'),
  ('reviewsTitle', '"What our customers say"'),
  ('reelsTitle', '"Inside Morning Woods"')
on conflict (key) do nothing;
