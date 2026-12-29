-- Set the WhatsApp enquiry number when no number is configured yet.

update public.site_settings
set whatsapp = '03018553717'
where id = 1
  and coalesce(trim(whatsapp), '') = '';
